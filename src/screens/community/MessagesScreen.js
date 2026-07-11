import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  FlatList, RefreshControl, Image, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import API from '../../services/api';
import Icon from '../../components/Icon';
import { useTheme } from '../../context/ThemeContext';
import { useSocket } from '../../context/SocketContext';

export default function MessagesScreen({ navigation }) {
  const { colors } = useTheme();
  const { lastConversationUpdate } = useSocket();
  const [pinned, setPinned] = useState([]);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const fetchConversations = useCallback(async () => {
    try {
      const res = await API.get('/messages');
      setPinned(res.data?.pinned || []);
      setRecent(res.data?.recent || []);
    } catch (err) {
      console.log('Failed to load conversations:', err.message);
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      await fetchConversations();
      setLoading(false);
    };
    load();
  }, []);

  // Real-time: when a conversation is updated (new message), refresh the list
  useEffect(() => {
    if (lastConversationUpdate) {
      // Update the conversation in-place if it exists, or refetch
      setRecent(prev => {
        const idx = prev.findIndex(
          c => (c._id || c.conversationId) === lastConversationUpdate.conversationId
        );
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            lastMessage: lastConversationUpdate.lastMessage,
            lastMessageAt: lastConversationUpdate.lastMessageAt,
            unreadCount: lastConversationUpdate.unreadCount,
          };
          // Move to top
          const item = updated.splice(idx, 1)[0];
          updated.unshift(item);
          return updated;
        }
        // New conversation, refetch
        fetchConversations();
        return prev;
      });
    }
  }, [lastConversationUpdate]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchConversations();
    setRefreshing(false);
  };

  const handleSearch = async (text) => {
    setSearchQuery(text);
    if (!text.trim()) {
      setIsSearching(false);
      setSearchResults([]);
      return;
    }
    setIsSearching(true);
    try {
      const res = await API.get(`/users/search?q=${text}`);
      setSearchResults(res.data);
    } catch (e) {
      console.log('Search error:', e.message);
    }
  };

  const startChatWithUser = async (userId, userName) => {
    try {
      const res = await API.get(`/messages/with/${userId}`);
      navigation.navigate('Chat', { conversationId: res.data._id, recipientName: userName });
    } catch (e) {
      console.log('Start chat error:', e.message);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      // Mark all conversations as read
      for (const conv of recent) {
        if (conv.unreadCount > 0) {
          await API.get(`/messages/${conv._id}`); // This marks messages as read
        }
      }
      await fetchConversations();
    } catch (err) {
      console.log('Mark all read error:', err.message);
    }
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    if (diffMins < 1) return 'now';
    if (diffMins < 60) return `${diffMins}m`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][date.getDay()];
    return date.toLocaleDateString();
  };

  const renderConversation = ({ item }) => {
    const other = item.otherParticipant || {};
    const hasUnread = (item.unreadCount || 0) > 0;

    return (
      <TouchableOpacity
        onPress={() => navigation.navigate('Chat', {
          conversationId: item._id,
          recipientName: other.fullName || 'Chat',
        })}
        activeOpacity={0.7}
      >
        <View style={[
          styles.conversation,
          { backgroundColor: colors.card },
          hasUnread && { backgroundColor: colors.primary + '08' },
        ]}>
          {/* Avatar */}
          <View style={styles.avatarContainer}>
            {other.profileImage ? (
              <Image source={{ uri: other.profileImage }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatarPlaceholder, { backgroundColor: '#10C4B1' + '25' }]}>
                <Icon name="person" size={24} color="#10C4B1" />
              </View>
            )}
          </View>

          {/* Content */}
          <View style={styles.conversationText}>
            <Text style={[
              styles.conversationName,
              { color: colors.text },
              hasUnread && { fontWeight: '900' },
            ]}>
              {other.fullName || 'Unknown'}
            </Text>
            <Text
              style={[
                styles.conversationMessage,
                { color: colors.textLight },
                hasUnread && { color: colors.text, fontWeight: '600' },
              ]}
              numberOfLines={1}
            >
              {item.lastMessage || 'No messages yet'}
            </Text>
          </View>

          {/* Meta: time + unread badge */}
          <View style={styles.conversationMeta}>
            <Text style={[styles.time, { color: hasUnread ? colors.primary : colors.textLight }]}>
              {formatTime(item.lastMessageAt || item.updatedAt)}
            </Text>
            {hasUnread && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadBadgeText}>
                  {item.unreadCount > 99 ? '99+' : item.unreadCount}
                </Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderPinnedItem = (item) => {
    const other = item.otherParticipant || {};
    return (
      <TouchableOpacity
        key={item._id}
        style={styles.pinnedItem}
        onPress={() => navigation.navigate('Chat', {
          conversationId: item._id,
          recipientName: other.fullName || 'Chat',
        })}
      >
        {other.profileImage ? (
          <Image source={{ uri: other.profileImage }} style={styles.pinnedAvatar} />
        ) : (
          <View style={[styles.pinnedAvatarPlaceholder, { backgroundColor: '#10C4B1' + '25' }]}>
            <Icon name="person" size={28} color="#10C4B1" />
          </View>
        )}
        <Text style={[styles.pinnedName, { color: colors.textLight }]} numberOfLines={1}>
          {other.fullName || 'Unknown'}
        </Text>
      </TouchableOpacity>
    );
  };

  const totalUnread = recent.reduce((sum, c) => sum + (c.unreadCount || 0), 0);

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Header */}
      <View style={styles.topRow}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="back" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>Messages</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Messages')}>
          <Text style={[styles.edit, { color: colors.primary }]}>EDIT</Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={[styles.search, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Icon name="search" size={20} color={colors.textLight} />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder="Search for an account..."
          placeholderTextColor={colors.textLight}
          value={searchQuery}
          onChangeText={handleSearch}
        />
        {searchQuery ? (
          <TouchableOpacity onPress={() => handleSearch('')}>
            <Icon name="close" size={18} color={colors.textLight} />
          </TouchableOpacity>
        ) : (
          <Icon name="mic" size={18} color={colors.textLight} />
        )}
      </View>

      {isSearching ? (
        /* Search Results */
        <View style={styles.searchResultsContainer}>
          <Text style={[styles.label, { color: colors.textLight }]}>SEARCH RESULTS</Text>
          {searchResults.length === 0 ? (
            <Text style={[styles.emptyText, { color: colors.textLight }]}>No users found.</Text>
          ) : (
            <FlatList
              data={searchResults}
              keyExtractor={item => item._id}
              renderItem={({ item }) => (
                <TouchableOpacity onPress={() => startChatWithUser(item._id, item.fullName)}>
                  <View style={[styles.conversation, { backgroundColor: colors.card }]}>
                    <View style={styles.avatarContainer}>
                      {item.profileImage ? (
                        <Image source={{ uri: item.profileImage }} style={styles.avatar} />
                      ) : (
                        <View style={[styles.avatarPlaceholder, { backgroundColor: '#8B5CF6' + '25' }]}>
                          <Icon name="person" size={24} color="#8B5CF6" />
                        </View>
                      )}
                    </View>
                    <View style={styles.conversationText}>
                      <Text style={[styles.conversationName, { color: colors.text }]}>{item.fullName}</Text>
                      <Text style={[styles.conversationMessage, { color: colors.textLight }]}>
                        {item.bio || 'Tap to start chatting'}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              )}
              contentContainerStyle={styles.list}
            />
          )}
        </View>
      ) : (
        <FlatList
          data={[{ type: 'pinned' }, { type: 'recentHeader' }, ...recent.map(c => ({ type: 'conversation', data: c }))]}
          keyExtractor={(item, idx) => item.type + idx}
          renderItem={({ item }) => {
            if (item.type === 'pinned' && pinned.length > 0) {
              return (
                <View>
                  <Text style={[styles.label, { color: colors.textLight }]}>PINNED</Text>
                  <View style={styles.pinnedRow}>
                    {pinned.map(renderPinnedItem)}
                  </View>
                </View>
              );
            }
            if (item.type === 'recentHeader') {
              return (
                <View style={styles.recentHeader}>
                  <Text style={[styles.label, { color: colors.textLight }]}>RECENT</Text>
                  {totalUnread > 0 && (
                    <TouchableOpacity onPress={handleMarkAllRead}>
                      <Text style={[styles.markRead, { color: colors.primary }]}>Mark all read</Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            }
            if (item.type === 'conversation') {
              return renderConversation({ item: item.data });
            }
            return null;
          }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
          }
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Icon name="chat" size={48} color={colors.textLight} style={{ opacity: 0.4, marginBottom: 12 }} />
              <Text style={[styles.emptyText, { color: colors.textLight }]}>No conversations yet</Text>
              <Text style={[styles.emptySubtext, { color: colors.textLight }]}>
                Search for someone to start chatting
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  // Header
  topRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8,
  },
  title: { fontSize: 22, fontWeight: '800' },
  edit: { fontSize: 13, fontWeight: '800' },

  // Search
  search: {
    marginHorizontal: 20, marginVertical: 10,
    height: 48, borderRadius: 24, paddingHorizontal: 16,
    flexDirection: 'row', alignItems: 'center', borderWidth: 1,
  },
  searchInput: { flex: 1, marginHorizontal: 10, fontSize: 15 },

  // Labels
  label: {
    marginHorizontal: 24, marginTop: 20, marginBottom: 14,
    fontSize: 11, letterSpacing: 1.5, fontWeight: '900',
  },

  // Pinned
  pinnedRow: { flexDirection: 'row', paddingHorizontal: 20, gap: 20 },
  pinnedItem: { alignItems: 'center', width: 70 },
  pinnedAvatar: { width: 56, height: 56, borderRadius: 28 },
  pinnedAvatarPlaceholder: {
    width: 56, height: 56, borderRadius: 28,
    alignItems: 'center', justifyContent: 'center',
  },
  pinnedName: { marginTop: 6, fontSize: 11, fontWeight: '700', textAlign: 'center' },

  // Recent header
  recentHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  markRead: {
    marginRight: 24, marginTop: 20, marginBottom: 14,
    fontSize: 12, fontWeight: '800',
  },

  // Conversation
  list: { paddingHorizontal: 12, paddingBottom: 80 },
  conversation: {
    borderRadius: 18, padding: 14, marginBottom: 8,
    flexDirection: 'row', alignItems: 'center',
  },
  avatarContainer: { marginRight: 12 },
  avatar: { width: 52, height: 52, borderRadius: 26 },
  avatarPlaceholder: {
    width: 52, height: 52, borderRadius: 26,
    alignItems: 'center', justifyContent: 'center',
  },
  conversationText: { flex: 1 },
  conversationName: { fontSize: 16, fontWeight: '700', marginBottom: 3 },
  conversationMessage: { fontSize: 13, lineHeight: 18 },
  conversationMeta: { alignItems: 'flex-end', minWidth: 50 },
  time: { fontSize: 12, marginBottom: 6 },

  // Unread badge
  unreadBadge: {
    minWidth: 22, height: 22, borderRadius: 11,
    backgroundColor: '#3B82F6', alignItems: 'center',
    justifyContent: 'center', paddingHorizontal: 6,
  },
  unreadBadgeText: { color: '#fff', fontSize: 11, fontWeight: '800' },

  // Search results
  searchResultsContainer: { flex: 1 },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', padding: 60 },
  emptyText: { fontSize: 16, fontWeight: '600', textAlign: 'center' },
  emptySubtext: { fontSize: 13, marginTop: 4, textAlign: 'center' },
});
