import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  SafeAreaView, ActivityIndicator, RefreshControl, Image,
} from 'react-native';
import API from '../../services/api';
import Icon from '../../components/Icon';
import { useTheme } from '../../context/ThemeContext';
import { useSocket } from '../../context/SocketContext';

export default function NotificationScreen({ navigation }) {
  const { colors } = useTheme();
  const { lastNotification, markNotificationsRead } = useSocket();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await API.get('/notifications');
      setNotifications(res.data || []);
    } catch (err) {
      console.log('Error fetching notifications', err.message);
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      await fetchNotifications();
      setLoading(false);
    };
    load();
  }, []);

  // Real-time: when a new notification arrives, prepend it
  useEffect(() => {
    if (lastNotification) {
      setNotifications(prev => {
        // Avoid duplicates
        if (prev.some(n => n._id === lastNotification._id)) return prev;
        return [lastNotification, ...prev];
      });
    }
  }, [lastNotification]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchNotifications();
    setRefreshing(false);
  };

  const handleMarkAllRead = async () => {
    try {
      await API.patch('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      markNotificationsRead();
    } catch (err) {
      console.log('Error marking all read', err.message);
    }
  };

  const handleNotificationPress = async (notif) => {
    // Mark as read
    if (!notif.isRead) {
      try {
        await API.patch(`/notifications/${notif._id}/read`);
        setNotifications(prev =>
          prev.map(n => n._id === notif._id ? { ...n, isRead: true } : n)
        );
      } catch (err) {}
    }

    // Navigate based on type
    if (notif.referenceType === 'Post' && notif.referenceId) {
      if (notif.type === 'comment' || notif.type === 'reply') {
        navigation.navigate('Comments', { postId: notif.referenceId });
      }
      // For likes, we could navigate to the post detail if we had one
    } else if (notif.referenceType === 'Conversation' && notif.referenceId) {
      navigation.navigate('Chat', {
        conversationId: notif.referenceId,
        recipientName: notif.sender?.fullName || 'Chat',
      });
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'like':    return { name: 'heart', color: '#EF4444' };
      case 'comment': return { name: 'comment-outline', color: '#3B82F6' };
      case 'reply':   return { name: 'reply', color: '#8B5CF6' };
      case 'follow':  return { name: 'account-plus-outline', color: '#10B981' };
      case 'message': return { name: 'chat', color: '#06B6D4' };
      case 'reminder': return { name: 'bell', color: '#F59E0B' };
      case 'system':  return { name: 'information-outline', color: '#10C4B1' };
      default:        return { name: 'bell', color: '#1BAEE0' };
    }
  };

  const formatTimeAgo = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const renderNotification = ({ item }) => {
    const iconData = getIcon(item.type);
    return (
      <TouchableOpacity
        onPress={() => handleNotificationPress(item)}
        activeOpacity={0.7}
      >
        <View style={[
          styles.card,
          { backgroundColor: colors.card },
          !item.isRead && { backgroundColor: colors.primary + '10', borderLeftWidth: 3, borderLeftColor: colors.primary },
        ]}>
          {/* Icon */}
          <View style={[styles.iconWrapper, { backgroundColor: iconData.color + '18' }]}>
            <Icon name={iconData.name} size={22} color={iconData.color} />
          </View>

          {/* Content */}
          <View style={styles.textWrapper}>
            <View style={styles.notifTopRow}>
              <Text style={[styles.notifTitle, { color: colors.text }]} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={[styles.timeText, { color: colors.textLight }]}>
                {formatTimeAgo(item.createdAt || item.date)}
              </Text>
            </View>
            <Text style={[styles.notifMessage, { color: colors.textLight }]} numberOfLines={2}>
              {item.message}
            </Text>
            {item.sender && (
              <View style={styles.senderRow}>
                {item.sender.profileImage ? (
                  <Image source={{ uri: item.sender.profileImage }} style={styles.senderAvatar} />
                ) : (
                  <View style={[styles.senderAvatarPlaceholder, { backgroundColor: iconData.color + '30' }]}>
                    <Icon name="person" size={10} color={iconData.color} />
                  </View>
                )}
                <Text style={[styles.senderName, { color: colors.textLight }]}>
                  {item.sender.fullName}
                </Text>
              </View>
            )}
          </View>

          {/* Unread dot */}
          {!item.isRead && <View style={styles.unreadDot} />}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="back" size={26} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Notifications</Text>
        {unreadCount > 0 ? (
          <TouchableOpacity onPress={handleMarkAllRead}>
            <Text style={[styles.markAllRead, { color: colors.primary }]}>Read all</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 60 }} />
        )}
      </View>

      {/* Unread Summary */}
      {unreadCount > 0 && (
        <View style={[styles.unreadSummary, { backgroundColor: colors.primary + '12' }]}>
          <Icon name="bell" size={16} color={colors.primary} />
          <Text style={[styles.unreadSummaryText, { color: colors.primary }]}>
            {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
          </Text>
        </View>
      )}

      {/* List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item, index) => item._id || index.toString()}
          renderItem={renderNotification}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
          }
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Icon name="bell" size={48} color={colors.textLight} style={{ opacity: 0.4, marginBottom: 12 }} />
              <Text style={[styles.emptyText, { color: colors.textLight }]}>No notifications yet</Text>
              <Text style={[styles.emptySubtext, { color: colors.textLight }]}>
                You'll see likes, comments, and updates here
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
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1,
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  headerTitle: { fontSize: 20, fontWeight: '800' },
  markAllRead: { fontSize: 13, fontWeight: '700' },

  // Unread summary
  unreadSummary: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginHorizontal: 16, marginTop: 12, marginBottom: 4,
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
  },
  unreadSummaryText: { fontSize: 13, fontWeight: '600' },

  // List
  list: { padding: 12, gap: 8 },

  // Card
  card: {
    borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  iconWrapper: {
    width: 44, height: 44, borderRadius: 22,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  textWrapper: { flex: 1 },
  notifTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 },
  notifTitle: { fontSize: 15, fontWeight: '700', flex: 1, marginRight: 8 },
  timeText: { fontSize: 11 },
  notifMessage: { fontSize: 13, lineHeight: 18 },

  // Sender
  senderRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  senderAvatar: { width: 18, height: 18, borderRadius: 9 },
  senderAvatarPlaceholder: { width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  senderName: { fontSize: 12, fontWeight: '600' },

  // Unread dot
  unreadDot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: '#3B82F6', marginLeft: 8,
  },

  // Empty
  emptyContainer: { alignItems: 'center', justifyContent: 'center', padding: 60 },
  emptyText: { fontSize: 16, fontWeight: '600' },
  emptySubtext: { fontSize: 13, marginTop: 4, textAlign: 'center' },
});
