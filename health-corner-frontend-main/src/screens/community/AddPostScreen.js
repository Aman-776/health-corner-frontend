import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView, Alert, ActivityIndicator, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import API from '../../services/api';
import { useTheme } from '../../context/ThemeContext';
import Icon from '../../components/Icon';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';

export default function AddPostScreen({ navigation }) {
  const { colors } = useTheme();
  const [step, setStep] = useState(1);
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [visibility, setVisibility] = useState('Everyone can view this post');
  const [media, setMedia] = useState(null);

  const handleMediaPick = async (type) => {
    const options = {
      mediaType: type === 'video' ? 'video' : 'photo',
      saveToPhotos: true,
    };
    
    const result = type === 'camera' 
      ? await launchCamera(options)
      : await launchImageLibrary(options);

    if (result.assets && result.assets.length > 0) {
      setMedia(result.assets[0]);
    }
  };

  const submit = async (draft = false) => {
    setLoading(true);
    try {
      await API.post('/posts', { content, title, isDraft: draft });
      Alert.alert('Success', draft ? 'Draft saved' : 'Post created', [{ text: 'OK', onPress: () => navigation.navigate('Home') }]);
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {step === 1 ? (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}><Icon name="back" size={28} color={colors.text} /></TouchableOpacity>
            <Text style={styles.headerText}>New Post</Text>
          </View>

          <View style={styles.composeCard}>
            <TextInput
              style={styles.composeInput}
              placeholder="Share your health journey..."
              placeholderTextColor="#AEB8C1"
              multiline
              value={content}
              onChangeText={setContent}
            />
            {media && (
              <Image source={{ uri: media.uri }} style={styles.previewImage} />
            )}
          </View>

          <View style={styles.actionRow}>
            {[
              { label: 'Photo', icon: 'camera' },
              { label: 'Video', icon: 'video-outline' },
              { label: 'Poll', icon: 'chart-bar' },
              { label: 'Audio', icon: 'microphone-outline' },
            ].map(action => (
              <ActionCircle 
                key={action.label} 
                label={action.label} 
                icon={action.icon} 
                onPress={() => {
                  if (action.label === 'Photo') handleMediaPick('camera');
                  if (action.label === 'Video') handleMediaPick('video');
                }} 
              />
            ))}
          </View>

          <TouchableOpacity style={styles.nextButton} onPress={() => setStep(2)}>
            <Text style={styles.nextText}>next</Text>
          </TouchableOpacity>
        </ScrollView>
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.previewHeader}>
            <TouchableOpacity onPress={() => setStep(1)}><Icon name="back" size={28} color={colors.text} /></TouchableOpacity>
            <Text style={styles.headerText}>Preview</Text>
            <View style={{ width: 28 }} />
          </View>

          <View style={styles.previewTop}>
            <View style={styles.coverCircle}>
              <Text style={styles.coverText}>Cover</Text>
            </View>
            <View style={styles.plusCircle}><Icon name="plus" size={28} color="#A8B2BC" /></View>
          </View>

          <View style={styles.previewCard}>
            <TextInput
              style={styles.titleInput}
              placeholder="Add a catchy title"
              placeholderTextColor="#A6B2BC"
              value={title}
              onChangeText={setTitle}
            />
            <Text style={styles.previewHint}>Writing a long description can help get 3x more views on average.</Text>
            <View style={styles.previewMetaRow}>
              <MetaIcon label="#" />
              <MetaIcon label="@" />
              <MetaIcon label="✎" active />
              <View style={{ flex: 1 }} />
              <MetaIcon label="▢" />
            </View>
          </View>

          <SoftOption title={visibility} icon="globe" />
          <SoftOption title="More options" icon="settings" />
          <SoftOption title="Share to" icon="share-outline" />

          <View style={styles.bottomActions}>
            <TouchableOpacity style={styles.draftButton} onPress={() => submit(true)} disabled={loading}>
              <Icon name="bookmark" size={18} color={colors.text} />
              <Text style={styles.draftText}>Drafts</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.postButton} onPress={() => submit(false)} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.postText}>Post</Text>}
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function ActionCircle({ icon, label, onPress }) {
  return (
    <TouchableOpacity style={styles.actionItem} onPress={onPress}>
      <View style={styles.actionCircle}>
        <Icon name={icon} size={22} color="#1BAEE0" />
      </View>
      <Text style={styles.actionLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

function MetaIcon({ label, active }) {
  return <View style={[styles.metaIcon, active && styles.metaIconActive]}><Text style={[styles.metaText, active && styles.metaTextActive]}>{label}</Text></View>;
}

function SoftOption({ title, icon }) {
  return (
    <View style={styles.optionRow}>
      <Icon name={icon} size={18} color="#56616A" />
      <Text style={styles.optionText}>{title}</Text>
      <Icon name="chevron-right" size={18} color="#A6B2BC" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 18, paddingBottom: 28 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 6, marginBottom: 24 },
  previewHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 58, paddingHorizontal: 16, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.9)', marginBottom: 18 },
  headerText: { fontSize: 20, fontWeight: '900', color: '#1D2733' },
  composeCard: { minHeight: 286, borderRadius: 38, backgroundColor: 'rgba(255,255,255,0.92)', padding: 18, justifyContent: 'flex-start', marginTop: 180, marginBottom: 22 },
  composeInput: { fontSize: 18, color: '#96A1A9' },
  previewImage: { width: '100%', height: 180, borderRadius: 12, marginTop: 12 },
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 6, marginBottom: 26 },
  actionItem: { alignItems: 'center', width: 72 },
  actionCircle: { width: 62, height: 62, borderRadius: 31, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  actionLabel: { color: '#5C676F', fontSize: 14 },
  nextButton: { height: 54, borderRadius: 27, backgroundColor: '#10ACE4', alignItems: 'center', justifyContent: 'center', marginHorizontal: 46 },
  nextText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  previewTop: { flexDirection: 'row', alignItems: 'center', gap: 18, marginBottom: 18 },
  coverCircle: { width: 82, height: 82, borderRadius: 41, backgroundColor: '#D4D9DD', alignItems: 'center', justifyContent: 'center' },
  coverText: { color: '#fff', fontWeight: '900' },
  plusCircle: { width: 82, height: 82, borderRadius: 41, borderWidth: 2, borderColor: '#D7DDE1', borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  previewCard: { backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 24, padding: 16, marginBottom: 18 },
  titleInput: { fontSize: 20, fontWeight: '700', color: '#8A97A1', borderBottomWidth: 1, borderBottomColor: '#E8EDF0', paddingBottom: 12 },
  previewHint: { color: '#98A4AD', fontSize: 14, lineHeight: 20, marginTop: 18, marginBottom: 14 },
  previewMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  metaIcon: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, borderColor: '#E5EBEE', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  metaIconActive: { backgroundColor: '#E5F7F4', borderColor: '#D0F0EB' },
  metaText: { color: '#637079', fontWeight: '900' },
  metaTextActive: { color: '#0B7D73' },
  optionRow: { height: 58, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.92)', paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  optionText: { flex: 1, color: '#1F2A37', fontSize: 16, fontWeight: '700' },
  bottomActions: { flexDirection: 'row', gap: 12, marginTop: 34 },
  draftButton: { flex: 1, height: 54, borderRadius: 27, backgroundColor: 'rgba(255,255,255,0.92)', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  draftText: { fontSize: 16, fontWeight: '800', color: '#29313A' },
  postButton: { flex: 1.7, height: 54, borderRadius: 27, backgroundColor: '#0B7D73', alignItems: 'center', justifyContent: 'center' },
  postText: { color: '#fff', fontSize: 18, fontWeight: '800' },
});
