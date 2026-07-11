import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, ScrollView, TextInput } from 'react-native';
import { COLORS } from '../../utils/colors';
import Icon from '../../components/Icon';
import { saveHealthConditions, saveFocusAreas } from '../../utils/onboardingStorage';

const focusAreasOptions = [
  { label: 'Exercise / Activity', icon: 'activity' },
  { label: 'Healthy eating', icon: 'apple' },
  { label: 'Better sleep', icon: 'sleep' },
  { label: 'Stress management', icon: 'head-lightbulb-outline' },
  { label: 'Weight management', icon: 'scale' },
  { label: 'General wellness', icon: 'heart-outline' },
];

export default function Welcome4Screen({ navigation }) {
  const [healthConditions, setHealthConditions] = useState('');
  const [selectedFocusAreas, setSelectedFocusAreas] = useState(['Exercise / Activity']);
  const [loading, setLoading] = useState(false);

  const toggleFocusArea = (area) => {
    setSelectedFocusAreas(prev => prev.includes(area) ? prev.filter(a => a !== area) : [...prev, area]);
  };

  const handleFinish = async () => {
    setLoading(true);
    try {
      await saveHealthConditions(healthConditions);
      await saveFocusAreas(selectedFocusAreas);
      navigation.navigate('Login');
    } catch {
      Alert.alert('Error', 'Failed to save wellness context');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.brandWrap}>
        <Text style={styles.brand}>Health Corner</Text>
      </View>
      <View style={styles.progressWrap}>
        <View style={styles.progressDot} />
        <View style={[styles.progressDot, styles.progressActive]} />
        <View style={styles.progressDot} />
        <View style={styles.progressDot} />
      </View>

      <Text style={styles.title}>Wellness Context</Text>
      <Text style={styles.description}>Help us understand your health better.</Text>

      <View style={styles.card}>
        <View style={styles.sectionBlock}>
          <View style={styles.sectionLabelRow}>
            <Icon name="pluscircle" size={22} color="#046F67" />
            <Text style={styles.sectionLabel}>HEALTH PROFILE</Text>
          </View>
          <Text style={styles.sectionTitle}>Do you have any ongoing health conditions or treatments?</Text>
          <TextInput
            style={styles.textArea}
            placeholder="E.g., Type 2 diabetes, Hypertension, taking daily vitamins..."
            placeholderTextColor="#B1BCC0"
            value={healthConditions}
            onChangeText={setHealthConditions}
            multiline
          />
        </View>

        <View style={styles.sectionBlock}>
          <View style={styles.sectionLabelRow}>
            <Icon name="heart-outline" size={22} color="#046F67" />
            <Text style={styles.sectionLabel}>FOCUS AREAS</Text>
          </View>
          <Text style={styles.sectionTitle}>Any wellness areas you want to focus on?</Text>
          <View style={styles.pills}>
            {focusAreasOptions.map(option => (
              <TouchableOpacity
                key={option.label}
                style={[styles.pill, selectedFocusAreas.includes(option.label) && styles.pillActive]}
                onPress={() => toggleFocusArea(option.label)}
              >
                <Icon name={option.icon} size={16} color={selectedFocusAreas.includes(option.label) ? '#0B7D73' : '#505A61'} />
                <Text style={[styles.pillText, selectedFocusAreas.includes(option.label) && styles.pillTextActive]}>{option.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      <TouchableOpacity style={styles.primaryButton} onPress={handleFinish} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>NEXT  →</Text>}
      </TouchableOpacity>
      <TouchableOpacity style={styles.skipButton} onPress={() => navigation.navigate('Login')}>
        <Text style={styles.skipText}>SKIP FOR NOW</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEF9F6' },
  content: { paddingHorizontal: 28, paddingTop: 24, paddingBottom: 30 },
  brandWrap: { alignItems: 'center', marginBottom: 18 },
  brand: { color: '#086D66', fontSize: 28, fontWeight: '900' },
  progressWrap: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 28 },
  progressDot: { width: 48, height: 6, borderRadius: 3, backgroundColor: '#D7E6E3' },
  progressActive: { backgroundColor: '#0B7D73' },
  title: { fontSize: 34, fontWeight: '900', color: COLORS.text, textAlign: 'center', marginBottom: 12 },
  description: { fontSize: 17, color: '#5A6670', textAlign: 'center', marginBottom: 28 },
  card: { backgroundColor: '#fff', borderRadius: 28, paddingHorizontal: 18, paddingVertical: 20, shadowColor: '#7FAFA9', shadowOpacity: 0.12, shadowRadius: 20, shadowOffset: { width: 0, height: 12 }, elevation: 4 },
  sectionBlock: { marginBottom: 22 },
  sectionLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  sectionLabel: { color: '#046F67', fontSize: 14, fontWeight: '900', letterSpacing: 1 },
  sectionTitle: { fontSize: 28, lineHeight: 35, fontWeight: '800', color: COLORS.text, marginBottom: 16 },
  textArea: { minHeight: 120, borderRadius: 0, borderWidth: 1, borderColor: '#EDF1EF', padding: 14, color: COLORS.text, fontSize: 16, backgroundColor: '#fff' },
  pills: { gap: 12 },
  pill: { minHeight: 44, borderRadius: 22, borderWidth: 1, borderColor: '#DDE6E3', backgroundColor: '#fff', paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'center' },
  pillActive: { backgroundColor: '#E5F8F6', borderColor: '#BEE9E4' },
  pillText: { fontSize: 15, color: '#505A61', fontWeight: '500' },
  pillTextActive: { color: '#046F67' },
  primaryButton: { height: 58, borderRadius: 29, backgroundColor: '#0B7D73', alignItems: 'center', justifyContent: 'center', marginTop: 28 },
  primaryText: { color: '#fff', fontSize: 17, fontWeight: '800' },
  skipButton: { alignItems: 'center', paddingVertical: 18 },
  skipText: { color: '#5E656B', fontSize: 16, fontWeight: '800', letterSpacing: 1 },
});
