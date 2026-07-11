import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  FlatList, KeyboardAvoidingView, Platform, SafeAreaView,
  ActivityIndicator, Image,
} from 'react-native';
import Icon from '../../components/Icon';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export default function CommentsScreen({ route, navigation }) {
  const { postId } = route.params;
  const { user } = useAuth();
  const { colors } = useTheme();
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [replyingTo, setReplyingTo] = useState(null); // { _id, author }
  const [expandedReplies, setExpandedReplies] = useState({}); // { commentId: [replies] }
  const [loadingReplies, setLoadingReplies] = useState({});
  const inputRef = useRef(null);

  useEffect(() => {
    fetchComments();
  }, [postId]);

  const fetchComments = async () => {
    setLoading(true);
    try {
      const res = await API.get(`/posts/${postId}/comments`);
      setComments(res.data || []);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const submitComment = async () => {
    if (!text.trim()) return;
    try {
      const body = { content: text };
      if (replyingTo) {
        body.parentComment = replyingTo._id;
      }
      const res = await API.post(`/posts/${postId}/comments`, body);

      if (replyingTo) {
        // Add reply to expanded list and increment parent replyCount
        setExpandedReplies(prev => ({
          ...prev,
          [replyingTo._id]: [...(prev[replyingTo._id] || []), res.data],
        }));
        setComments(prev => prev.map(c =>
          c._id === replyingTo._id ? { ...c, replyCount: (c.replyCount || 0) + 1 } : c
        ));
      } else {
        setComments(prev => [res.data, ...prev]);
      }
      setText('');
      setReplyingTo(null);
    } catch (err) {
      console.error('Failed to save comment', err);
    }
  };

  const fetchReplies = async (commentId) => {
    if (expandedReplies[commentId]) {
      // Toggle collapse
      setExpandedReplies(prev => {
        const next = { ...prev };
        delete next[commentId];
        return next;
      });
      return;
    }
    setLoadingReplies(prev => ({ ...prev, [commentId]: true }));
    try {
      const res = await API.get(`/posts/${postId}/comments/${commentId}/replies`);
      setExpandedReplies(prev => ({ ...prev, [commentId]: res.data || [] }));
    } catch (err) {
      console.error(err);
    }
    setLoadingReplies(prev => ({ ...prev, [commentId]: false }));
  };

  const handleLikeComment = async (commentId, isReply, parentId) => {
    try {
      const res = await API.patch(`/posts/${postId}/comments/${commentId}/like`);
      if (isReply && parentId) {
        setExpandedReplies(prev => ({
          ...prev,
          [parentId]: (prev[parentId] || []).map(r =>
            r._id === commentId ? { ...r, likes: res.data.liked ? [...(r.likes || []), user._id] : (r.likes || []).filter(id => id !== user._id), likeCount: res.data.likeCount } : r
          ),
        }));
      } else {
        setComments(prev => prev.map(c =>
          c._id === commentId ? { ...c, likes: res.data.liked ? [...(c.likes || []), user._id] : (c.likes || []).filter(id => id !== user._id), likeCount: res.data.likeCount } : c
        ));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const startReply = (comment) => {
    setReplyingTo({ _id: comment._id, authorName: comment.author?.fullName || 'Anonymous' });
    inputRef.current?.focus();
  };

  const cancelReply = () => {
    setReplyingTo(null);
    setText('');
  };

  const formatTimeAgo = (dateString) => {
    if (!dateString) return 'just now';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h`;
    return `${Math.floor(diffHours / 24)}d`;
  };

  const isLikedByMe = (item) => {
    if (!user?._id || !item?.likes) return false;
    return item.likes.some(id => id === user._id || id.toString?.() === user._id);
  };

  // ─── Render a single comment (top-level or reply) ───
  const renderComment = (item, isReply = false, parentId = null) => (
    <View key={item._id} style={[styles.commentRow, isReply && styles.replyRow]}>
      {/* Avatar */}
      <View style={[styles.avatar, isReply && styles.replyAvatar, { backgroundColor: isReply ? '#8B5CF6' : '#10C4B1' }]}>
        {item.author?.profileImage ? (
          <Image source={{ uri: item.author.profileImage }} style={[styles.avatarImage, isReply && styles.replyAvatarImage]} />
        ) : (
          <Icon name="person" size={isReply ? 14 : 18} color="#fff" />
        )}
      </View>

      <View style={{ flex: 1 }}>
        {/* Comment Bubble */}
        <View style={[styles.commentBubble, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.commentHeader}>
            <Text style={[styles.authorName, { color: colors.text }]}>
              {item.author?.fullName || 'Anonymous'}
            </Text>
            <Text style={[styles.timeText, { color: colors.textLight }]}>{formatTimeAgo(item.createdAt)}</Text>
          </View>
          <Text style={[styles.commentText, { color: colors.text }]}>{item.content}</Text>
        </View>

        {/* Action Row: Like + Reply */}
        <View style={styles.commentActions}>
          <TouchableOpacity
            style={styles.commentActionBtn}
            onPress={() => handleLikeComment(item._id, isReply, parentId)}
          >
            <Icon
              name={isLikedByMe(item) ? 'heart' : 'heart-outline'}
              size={14}
              color={isLikedByMe(item) ? '#EF4444' : colors.textLight}
            />
            <Text style={[styles.commentActionText, { color: colors.textLight }]}>
              {(item.likes?.length || 0) > 0 ? item.likes.length : ''}
            </Text>
          </TouchableOpacity>

          {!isReply && (
            <TouchableOpacity style={styles.commentActionBtn} onPress={() => startReply(item)}>
              <Icon name="reply" size={14} color={colors.textLight} />
              <Text style={[styles.commentActionText, { color: colors.textLight }]}>Reply</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* View Replies Toggle (top-level only) */}
        {!isReply && (item.replyCount || 0) > 0 && (
          <TouchableOpacity
            style={styles.viewRepliesBtn}
            onPress={() => fetchReplies(item._id)}
          >
            <Icon
              name={expandedReplies[item._id] ? 'chevron-up' : 'chevron-down'}
              size={14}
              color={colors.primary}
            />
            <Text style={[styles.viewRepliesText, { color: colors.primary }]}>
              {expandedReplies[item._id]
                ? 'Hide replies'
                : `View ${item.replyCount} ${item.replyCount === 1 ? 'reply' : 'replies'}`}
            </Text>
            {loadingReplies[item._id] && (
              <ActivityIndicator size="small" color={colors.primary} style={{ marginLeft: 6 }} />
            )}
          </TouchableOpacity>
        )}

        {/* Expanded Replies */}
        {!isReply && expandedReplies[item._id] && (
          <View style={styles.repliesContainer}>
            {expandedReplies[item._id].map(reply => renderComment(reply, true, item._id))}
          </View>
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="back" size={24} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Comments</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      {/* Comments List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={comments}
          keyExtractor={(item, index) => item._id || index.toString()}
          renderItem={({ item }) => renderComment(item)}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Icon name="comment-outline" size={48} color={colors.textLight} style={{ opacity: 0.4, marginBottom: 12 }} />
              <Text style={[styles.emptyText, { color: colors.textLight }]}>No comments yet</Text>
              <Text style={[styles.emptySubtext, { color: colors.textLight }]}>Be the first to comment!</Text>
            </View>
          }
        />
      )}

      {/* Input Area */}
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        {/* Reply indicator */}
        {replyingTo && (
          <View style={[styles.replyIndicator, { backgroundColor: colors.primary + '15', borderTopColor: colors.border }]}>
            <Icon name="reply" size={14} color={colors.primary} />
            <Text style={[styles.replyIndicatorText, { color: colors.primary }]}>
              Replying to {replyingTo.authorName}
            </Text>
            <TouchableOpacity onPress={cancelReply} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Icon name="close" size={16} color={colors.primary} />
            </TouchableOpacity>
          </View>
        )}

        <View style={[styles.inputContainer, { backgroundColor: colors.card, borderTopColor: replyingTo ? 'transparent' : colors.border }]}>
          <TextInput
            ref={inputRef}
            style={[styles.input, { backgroundColor: colors.background, color: colors.text }]}
            placeholder={replyingTo ? `Reply to ${replyingTo.authorName}...` : "Add a comment..."}
            placeholderTextColor={colors.textLight}
            value={text}
            onChangeText={setText}
            multiline
          />
          <TouchableOpacity
            style={[styles.sendButton, !text.trim() && styles.sendButtonDisabled]}
            onPress={submitComment}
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
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  // Header
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, height: 60, borderBottomWidth: 1,
  },
  backButton: { width: 40, height: 40, justifyContent: 'center' },
  headerTitleContainer: { flex: 1, alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '700' },

  // List
  listContent: { padding: 16, gap: 4 },

  // Comment Row
  commentRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  replyRow: { marginBottom: 12 },
  avatar: {
    width: 38, height: 38, borderRadius: 19,
    alignItems: 'center', justifyContent: 'center',
    marginTop: 2,
  },
  replyAvatar: { width: 28, height: 28, borderRadius: 14 },
  avatarImage: { width: 38, height: 38, borderRadius: 19 },
  replyAvatarImage: { width: 28, height: 28, borderRadius: 14 },

  // Comment Bubble
  commentBubble: {
    padding: 12, borderRadius: 16,
    borderWidth: 1, borderTopLeftRadius: 4,
  },
  commentHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 4,
  },
  authorName: { fontSize: 14, fontWeight: '700' },
  timeText: { fontSize: 11 },
  commentText: { fontSize: 14, lineHeight: 20 },

  // Comment Actions
  commentActions: {
    flexDirection: 'row', gap: 20,
    paddingLeft: 8, paddingTop: 6, paddingBottom: 2,
  },
  commentActionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  commentActionText: { fontSize: 12 },

  // View Replies
  viewRepliesBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingLeft: 8, paddingTop: 4, paddingBottom: 4,
  },
  viewRepliesText: { fontSize: 12, fontWeight: '600' },

  // Replies
  repliesContainer: { marginTop: 8, paddingLeft: 4 },

  // Empty
  emptyContainer: { alignItems: 'center', justifyContent: 'center', padding: 60 },
  emptyText: { fontSize: 16, fontWeight: '600' },
  emptySubtext: { fontSize: 13, marginTop: 4 },

  // Reply Indicator
  replyIndicator: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 16, paddingVertical: 10,
    borderTopWidth: 1,
  },
  replyIndicatorText: { flex: 1, fontSize: 13, fontWeight: '500' },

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
  sendButtonDisabled: { opacity: 0.5 },
});
