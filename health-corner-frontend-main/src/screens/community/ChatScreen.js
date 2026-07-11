import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  FlatList, KeyboardAvoidingView, Platform, SafeAreaView, Image,
} from 'react-native';
import Icon from '../../components/Icon';
import API, { BASE_URL } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useSocket } from '../../context/SocketContext';
import { io } from 'socket.io-client';

export default function ChatScreen({ route, navigation }) {
  const { conversationId, recipientName, recipientAvatar } = route.params;
  const { user } = useAuth();
  const { colors } = useTheme();
  const { markConversationRead } = useSocket();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const socketRef = useRef(null);
  const flatListRef = useRef(null);

  useEffect(() => {
    // Fetch initial messages (also marks them read on the server)
    API.get(`/messages/${conversationId}`)
      .then(res => {
        setMessages(res.data || []);
        // Mark as read via socket (updates unread count globally)
        markConversationRead(conversationId);
      })
      .catch(err => console.error(err));

    // Connect socket for this conversation
    socketRef.current = io(BASE_URL, {
      transports: ['websocket'],
    });

    socketRef.current.emit('join_conversation', conversationId);

    socketRef.current.on('receive_message', (data) => {
      const msg = data.message || data;
      setMessages(prev => [...prev, msg]);
      // Mark as read since user is viewing the chat
      markConversationRead(conversationId);
    });

    socketRef.current.on('new_message', (message) => {
      setMessages(prev => {
        // Avoid duplicates (we might get our own message back)
        if (prev.some(m => m._id === message._id)) return prev;
        return [...prev, message];
      });
      markConversationRead(conversationId);
    });

    return () => {
      socketRef.current.emit('leave_conversation', conversationId);
      socketRef.current.disconnect();
    };
  }, [conversationId]);

  const sendMessage = async () => {
    if (!text.trim()) return;
    const msgData = {
      content: text,
      conversationId,
      sender: user._id,
      createdAt: new Date().toISOString(),
    };

    // Optimistically add to UI
    setMessages(prev => [...prev, msgData]);
    setText('');

    // Emit via socket
    socketRef.current.emit('send_message', { conversationId, message: msgData });

    // Save to DB
    try {
      await API.post(`/messages/${conversationId}`, { content: msgData.content });
    } catch (err) {
      console.error('Failed to save message', err);
    }
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="back" size={24} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>{recipientName || 'Chat'}</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textLight }]}>Online</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item, index) => item._id || index.toString()}
        renderItem={({ item }) => {
          const isMe = item.sender === user?._id || item.sender?._id === user?._id;
          return (
            <View style={[styles.messageRow, isMe && styles.messageRowMe]}>
              <View style={[
                styles.messageBubble,
                isMe ? [styles.myMessage, { backgroundColor: colors.primary }] : [styles.theirMessage, { backgroundColor: colors.card, borderColor: colors.border }],
              ]}>
                <Text style={[styles.messageText, isMe ? styles.myMessageText : { color: colors.text }]}>
                  {item.content}
                </Text>
                <Text style={[styles.messageTime, isMe ? { color: 'rgba(255,255,255,0.7)' } : { color: colors.textLight }]}>
                  {formatTime(item.createdAt)}
                </Text>
              </View>
            </View>
          );
        }}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        onLayout={() => flatListRef.current?.scrollToEnd({ animated: false })}
      />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={[styles.inputContainer, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
          <TextInput
            style={[styles.input, { backgroundColor: colors.background, color: colors.text }]}
            placeholder="Type a message..."
            placeholderTextColor={colors.textLight}
            value={text}
            onChangeText={setText}
            multiline
          />
          <TouchableOpacity
            style={[styles.sendButton, !text.trim() && { opacity: 0.5 }]}
            onPress={sendMessage}
            disabled={!text.trim()}
          >
            <Icon name="send" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  // Header
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, height: 64, borderBottomWidth: 1,
  },
  backButton: { width: 40, height: 40, justifyContent: 'center' },
  headerTitleContainer: { flex: 1, alignItems: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700' },
  headerSubtitle: { fontSize: 12, marginTop: 1 },

  // Messages
  listContent: { padding: 16, gap: 6 },
  messageRow: { flexDirection: 'row', marginBottom: 4 },
  messageRowMe: { justifyContent: 'flex-end' },
  messageBubble: { maxWidth: '78%', padding: 12, paddingBottom: 6, borderRadius: 18 },
  myMessage: { borderBottomRightRadius: 4 },
  theirMessage: { borderBottomLeftRadius: 4, borderWidth: 1 },
  messageText: { fontSize: 15, lineHeight: 21 },
  myMessageText: { color: '#fff' },
  messageTime: { fontSize: 10, marginTop: 4, textAlign: 'right' },

  // Input
  inputContainer: {
    flexDirection: 'row', padding: 12, paddingBottom: 16,
    alignItems: 'flex-end', borderTopWidth: 1,
  },
  input: {
    flex: 1, minHeight: 44, maxHeight: 120,
    borderRadius: 22, paddingHorizontal: 16,
    paddingTop: 12, paddingBottom: 12,
    fontSize: 15, marginRight: 10,
  },
  sendButton: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#10C4B1',
    alignItems: 'center', justifyContent: 'center',
  },
});
