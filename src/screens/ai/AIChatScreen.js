import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput,
  TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AI_API } from '../../services/api';
import { COLORS } from '../../utils/colors';
import Icon from '../../components/Icon';
import { useTheme } from '../../context/ThemeContext';

const starterMessages = [
  { id: 'welcome', role: 'assistant', content: 'Hi, I am your Health Corner coach. Ask me about meals, sleep, activity, or reminders.' },
];

export default function AIChatScreen({ navigation }) {
  const { colors } = useTheme();
  const [messages, setMessages] = useState(starterMessages);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    AI_API.get('/ai/chat/history')
      .then(res => {
        const history = (res.data || []).map((m, index) => ({
          id: m._id || String(index),
          role: m.role || (m.sender === 'user' ? 'user' : 'assistant'),
          content: m.content || m.message,
        })).filter(m => m.content);
        if (history.length) setMessages(history);
      })
      .catch(() => {});
  }, []);

  const sendMessage = async () => {
    const content = text.trim();
    if (!content || loading) return;
    const userMessage = { id: `u-${Date.now()}`, role: 'user', content };
    setMessages(prev => [...prev, userMessage]);
    setText('');
    setLoading(true);
    try {
      const res = await AI_API.post('/ai/chat', { message: content });
      const reply = res.data?.reply || res.data?.message || res.data?.content || 'I can help you plan the next healthy step.';
      setMessages(prev => [...prev, { id: `a-${Date.now()}`, role: 'assistant', content: reply }]);
    } catch (error) {
      setMessages(prev => [...prev, { id: `e-${Date.now()}`, role: 'assistant', content: 'I could not reach the AI service right now. Try again in a moment.' }]);
    } finally {
      setLoading(false);
    }
  };

  const renderMessage = ({ item }) => {
    const isUser = item.role === 'user';
    return (
      <View style={[styles.bubble, isUser ? styles.userBubble : styles.assistantBubble]}>
        {!isUser && <View style={styles.botBadge}><Icon name="bot" size={14} color={COLORS.white} /></View>}
        <Text style={[styles.messageText, isUser && styles.userText]}>{item.content}</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <KeyboardAvoidingView style={styles.keyboard} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.header, { backgroundColor: colors.card }]}>
          <TouchableOpacity style={[styles.iconButton, { backgroundColor: colors.background }]} onPress={() => navigation.goBack()}>
            <Icon name="back" size={26} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.headerTitleWrap}>
            <Text style={[styles.title, { color: colors.secondary }]}>AI Chat</Text>
            <Text style={[styles.subtitle, { color: colors.textLight }]}>Health coach</Text>
          </View>
          <View style={[styles.iconButton, { backgroundColor: colors.background }]}><Icon name="bot" size={18} color={colors.secondary} /></View>
        </View>

        <View style={styles.suggestionRow}>
          {['Meal idea', 'Sleep plan', 'Workout'].map(label => (
            <TouchableOpacity key={label} style={[styles.suggestion, { backgroundColor: colors.card }]} onPress={() => setText(label)}>
              <Text style={[styles.suggestionText, { color: colors.primaryDark || colors.primary }]}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <FlatList
          data={messages}
          renderItem={renderMessage}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.messages}
          showsVerticalScrollIndicator={false}
        />

        {loading && <ActivityIndicator color={colors.primary} style={styles.loader} />}

        <View style={[styles.inputBar, { backgroundColor: colors.card }]}>
          <TextInput
            style={[styles.input, { color: colors.text }]}
            placeholder="Ask your health coach..."
            placeholderTextColor={colors.textLight}
            value={text}
            onChangeText={setText}
            multiline
          />
          <TouchableOpacity style={[styles.sendButton, { backgroundColor: colors.primary }]} onPress={sendMessage}>
            <Icon name="send" size={20} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  keyboard: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 14 },
  iconButton: { width: 42, height: 42, borderRadius: 21, backgroundColor: COLORS.white, alignItems: 'center', justifyContent: 'center' },
  headerTitleWrap: { alignItems: 'center' },
  title: { fontSize: 24, fontWeight: '900', color: COLORS.secondary },
  subtitle: { fontSize: 12, color: COLORS.textLight, fontWeight: '700' },
  suggestionRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, marginBottom: 8 },
  suggestion: { backgroundColor: COLORS.white, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  suggestionText: { color: COLORS.primaryDark, fontWeight: '800', fontSize: 12 },
  messages: { padding: 20, paddingBottom: 18 },
  bubble: { maxWidth: '84%', borderRadius: 24, padding: 16, marginBottom: 14 },
  assistantBubble: { alignSelf: 'flex-start', backgroundColor: COLORS.white, borderTopLeftRadius: 8 },
  userBubble: { alignSelf: 'flex-end', backgroundColor: COLORS.primary, borderTopRightRadius: 8 },
  botBadge: { width: 26, height: 26, borderRadius: 13, backgroundColor: COLORS.secondary, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  messageText: { fontSize: 15, lineHeight: 22, color: COLORS.text },
  userText: { color: COLORS.white, fontWeight: '600' },
  loader: { marginBottom: 8 },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', backgroundColor: COLORS.white, marginHorizontal: 18, marginBottom: 18, borderRadius: 28, paddingLeft: 18, paddingRight: 8, paddingVertical: 8, shadowColor: '#5AA9B4', shadowOpacity: 0.16, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, elevation: 8 },
  input: { flex: 1, minHeight: 42, maxHeight: 100, color: COLORS.text, fontSize: 15, paddingTop: 10 },
  sendButton: { width: 46, height: 46, borderRadius: 23, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
});
