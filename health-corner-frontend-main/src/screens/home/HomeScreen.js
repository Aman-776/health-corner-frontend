// src/screens/home/HomeScreen.js
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  RefreshControl,
  ActivityIndicator,
  Alert,
  TextInput,
  Share,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '../../components/Icon';
import NotificationIcon from '../../components/NotificationIcon';
import { ChatFab } from '../../components/MockupPrimitives';
import { useTheme } from '../../context/ThemeContext';
import { useSocket } from '../../context/SocketContext';
import API from '../../services/api';

export default function HomeScreen({ navigation }) {
  const { colors, isDarkMode, toggleTheme } = useTheme();
  const { unreadMessages } = useSocket();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [stats, setStats] = useState({ caloriesBurned: 860, stepsTaken: 7245 });
  const [userAvatar, setUserAvatar] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const debounceTimer = useRef(null);

  const categories = ['All', 'Nutrition', 'Activity', 'sleep'];

  const fetchPosts = useCallback(async (pageNum = 1, refresh = false, search = activeSearch) => {
    try {
      const categoryParam = selectedCategory !== 'All' ? `&category=${selectedCategory}` : '';
      const searchParam = search ? `&search=${encodeURIComponent(search)}` : '';
      const res = await API.get(`/posts?page=${pageNum}&limit=10${categoryParam}${searchParam}`);
      if (refresh) setPosts(res.data);
      else setPosts(prev => [...prev, ...res.data]);
      setHasMore(res.data.length === 10);
      setPage(pageNum);
    } catch (error) { console.error(error); }
  }, [selectedCategory, activeSearch]);

  const fetchUserData = async () => {
    try {
      const res = await API.get('/users/profile');
      setUserAvatar(res.data.profileImage);
    } catch (error) {}
  };

  const loadData = async () => {
    setLoading(true);
    await Promise.all([fetchPosts(1, true), fetchUserData()]);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory, activeSearch]);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchPosts(1, true), fetchUserData()]);
    setRefreshing(false);
  };

  const loadMore = () => { if (hasMore && !loading) fetchPosts(page + 1); };

  const handleLike = async (postId, index) => {
    try {
      const res = await API.patch(`/posts/${postId}/like`);
      const updatedPosts = [...posts];
      updatedPosts[index].isLiked = res.data.liked;
      updatedPosts[index].likeCount = res.data.likeCount;
      setPosts(updatedPosts);
    } catch (error) { Alert.alert('Error', 'Failed to like post'); }
  };

  const handleBookmark = async (postId, index) => {
    try {
      const res = await API.patch(`/posts/${postId}/bookmark`);
      const updatedPosts = [...posts];
      updatedPosts[index].isBookmarked = res.data.bookmarked;
      setPosts(updatedPosts);
    } catch (error) { Alert.alert('Error', 'Failed to bookmark post'); }
  };

  const handleShare = async (content) => {
    try {
      await Share.share({ message: content });
    } catch (error) { console.error(error); }
  };

  // Debounced search: triggers 500ms after user stops typing
  const handleSearchChange = (text) => {
    setSearchQuery(text);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      setActiveSearch(text.trim());
    }, 500);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setActiveSearch('');
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
  };

  const formatNumber = (num) => num >= 1000 ? `${(num / 1000).toFixed(1)}k` : num.toString();
  const formatTimeAgo = (dateString) => {
    if (!dateString) return 'recently';
    const date = new Date(dateString);
    const now = new Date();
    const diffHours = Math.floor((now - date) / (1000 * 60 * 60));
    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours} hours ago`;
    if (diffHours < 48) return 'Yesterday';
    return `${Math.floor(diffHours / 24)} days ago`;
  };

  const renderPost = ({ item, index }) => (
    <View style={[styles.postCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.postHeader}>
        <Image source={{ uri: item.author?.profileImage || 'https://via.placeholder.com/40' }} style={styles.avatar} />
        <View style={styles.postHeaderText}>
          <View style={styles.nameRow}>
            <Text style={[styles.authorName, { color: colors.text }]}>{item.author?.fullName || 'Anonymous'}</Text>
            <Icon name="check-decagram" size={16} color="#3B82F6" />
          </View>
          <Text style={[styles.postTime, { color: colors.textLight }]}>{formatTimeAgo(item.createdAt)}</Text>
        </View>
        <TouchableOpacity onPress={() => {
          Alert.alert('More Options', 'Report / Save / Hide', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Report', onPress: () => console.log('Report post') },
            { text: 'Save', onPress: () => handleBookmark(item._id, index) },
          ]);
        }}>
          <Icon name="dots-horizontal" size={22} color={colors.textLight} />
        </TouchableOpacity>
      </View>
      <Text style={[styles.postContent, { color: colors.text }]}>{item.content}</Text>
      {item.mediaUrl && item.mediaType === 'photo' && (
        <Image source={{ uri: item.mediaUrl }} style={styles.postImage} />
      )}
      <View style={[styles.postActions, { borderTopColor: colors.border }]}>
        <TouchableOpacity style={styles.actionButton} onPress={() => handleLike(item._id, index)}>
          <Icon name={item.isLiked ? 'heart' : 'heart-outline'} size={20} color={item.isLiked ? '#EF4444' : colors.textLight} />
          <Text style={[styles.actionText, { color: colors.textLight }]}>{formatNumber(item.likeCount || 0)}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('Comments', { postId: item._id })}>
          <Icon name="comment-outline" size={20} color={colors.textLight} />
          <Text style={[styles.actionText, { color: colors.textLight }]}>{formatNumber(item.commentCount || 0)}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={() => handleShare(item.content)}>
          <Icon name="share-outline" size={20} color={colors.textLight} />
          <Text style={[styles.actionText, { color: colors.textLight }]}>Share</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={() => handleBookmark(item._id, index)}>
          <Icon name={item.isBookmarked ? 'bookmark' : 'bookmark-outline'} size={20} color={item.isBookmarked ? colors.primary : colors.textLight} />
          <Text style={[styles.actionText, { color: colors.textLight }]}>{formatNumber(item.bookmarkCount || 0)}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading && !refreshing) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* ─── Header Row ─── */}
      <View style={[styles.headerRow, { borderBottomColor: colors.border }]}>
        <Text style={[styles.logo, { color: colors.primary }]}>Health Corner</Text>
        <View style={styles.headerIcons}>
          <TouchableOpacity
            onPress={toggleTheme}
            style={[styles.themeButton, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)' }]}
          >
            <Icon name={isDarkMode ? 'sun' : 'moon'} size={20} color={isDarkMode ? '#FCD34D' : '#6366F1'} />
          </TouchableOpacity>
          <NotificationIcon color={colors.text} size={24} />
          <TouchableOpacity
            onPress={() => navigation.navigate('Messages')}
            style={styles.headerIconBtn}
          >
            <Icon name="chat" size={22} color={colors.text} />
            {unreadMessages > 0 && (
              <View style={styles.chatBadge}>
                <Text style={styles.chatBadgeText}>
                  {unreadMessages > 99 ? '99+' : unreadMessages}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* ─── User Avatar + Search ─── */}
      <View style={styles.userSearchRow}>
        <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
          <Image source={{ uri: userAvatar || 'https://via.placeholder.com/40' }} style={styles.userAvatar} />
          <View style={[styles.onlineDot, { borderColor: colors.background }]} />
        </TouchableOpacity>
        <View style={[styles.searchContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Icon name="search" size={16} color={colors.textLight} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search posts, topics..."
            placeholderTextColor={colors.textLight}
            value={searchQuery}
            onChangeText={handleSearchChange}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={clearSearch} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Icon name="close-circle" size={18} color={colors.textLight} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* ─── Active Search Indicator ─── */}
      {activeSearch.length > 0 && (
        <View style={[styles.searchIndicator, { backgroundColor: colors.primary + '15' }]}>
          <Icon name="search" size={14} color={colors.primary} />
          <Text style={[styles.searchIndicatorText, { color: colors.primary }]}>
            Results for "{activeSearch}"
          </Text>
          <TouchableOpacity onPress={clearSearch}>
            <Icon name="close" size={16} color={colors.primary} />
          </TouchableOpacity>
        </View>
      )}

      {/* ─── Stats Row ─── */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: colors.card }]}>
          <View style={styles.statHeader}>
            <Icon name="fire" size={20} color="#F59E0B" />
            <Text style={[styles.statToday, { color: colors.textLight }]}>Today</Text>
          </View>
          <Text style={[styles.statValue, { color: colors.text }]}>{stats.caloriesBurned}</Text>
          <Text style={[styles.statTitle, { color: colors.textLight }]}>Calories Burned</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.card }]}>
          <View style={styles.statHeader}>
            <Icon name="steps" size={20} color="#10B981" />
            <Text style={[styles.statToday, { color: colors.textLight }]}>Today</Text>
          </View>
          <Text style={[styles.statValue, { color: colors.text }]}>{stats.stepsTaken.toLocaleString()}</Text>
          <Text style={[styles.statTitle, { color: colors.textLight }]}>Steps Taken</Text>
        </View>
      </View>

      {/* ─── Category Tabs ─── */}
      <View style={styles.categoryWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={styles.categoryChip}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text style={[
                styles.categoryText,
                { color: selectedCategory === cat ? colors.primary : colors.textLight },
                selectedCategory === cat && styles.categoryTextActive
              ]}>
                {cat}
              </Text>
              {selectedCategory === cat && <View style={[styles.categoryUnderline, { backgroundColor: colors.primary }]} />}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* ─── Posts Feed ─── */}
      <FlatList
        data={posts}
        renderItem={renderPost}
        keyExtractor={item => item._id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={hasMore && !loading ? <ActivityIndicator style={styles.footerLoader} color={colors.primary} /> : null}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="search" size={48} color={colors.textLight} style={{ marginBottom: 12, opacity: 0.5 }} />
            <Text style={[styles.emptyText, { color: colors.textLight }]}>
              {activeSearch ? `No posts found for "${activeSearch}"` : 'No posts yet'}
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 80 }}
      />

      <ChatFab navigation={navigation} bottom={92} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  // ─── Header ───
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 10,
    borderBottomWidth: 0,
  },
  logo: { fontSize: 24, fontWeight: 'bold' },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  themeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ─── User + Search ───
  userSearchRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginVertical: 12, gap: 12 },
  userAvatar: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: '#14B8A6' },
  onlineDot: { position: 'absolute', bottom: 0, right: 0, width: 12, height: 12, borderRadius: 6, backgroundColor: '#10B981', borderWidth: 2 },
  searchContainer: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 30, borderWidth: 1, gap: 8 },
  searchInput: { flex: 1, fontSize: 14, padding: 0 },

  // ─── Search Indicator ───
  searchIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 8,
  },
  searchIndicatorText: { flex: 1, fontSize: 13, fontWeight: '500' },

  // ─── Stats ───
  statsRow: { flexDirection: 'row', gap: 12, paddingHorizontal: 16, marginBottom: 16 },
  statCard: { flex: 1, borderRadius: 20, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  statHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  statToday: { fontSize: 12 },
  statValue: { fontSize: 28, fontWeight: 'bold', marginBottom: 4 },
  statTitle: { fontSize: 13 },

  // ─── Categories ───
  categoryWrapper: { marginBottom: 12 },
  categoryScroll: { paddingHorizontal: 16, gap: 24 },
  categoryChip: { alignItems: 'center', paddingVertical: 8 },
  categoryText: { fontSize: 16, fontWeight: '500' },
  categoryTextActive: { fontWeight: '700' },
  categoryUnderline: { height: 3, width: '80%', borderRadius: 2, marginTop: 4 },

  // ─── Posts ───
  postCard: { marginHorizontal: 16, marginBottom: 16, borderRadius: 20, padding: 16, borderWidth: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  postHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  avatar: { width: 44, height: 44, borderRadius: 22, marginRight: 12 },
  postHeaderText: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  authorName: { fontSize: 16, fontWeight: '600' },
  postTime: { fontSize: 12, marginTop: 2 },
  postContent: { fontSize: 15, lineHeight: 22, marginBottom: 16 },
  postImage: { width: '100%', height: 200, borderRadius: 16, marginBottom: 16 },
  postActions: { flexDirection: 'row', alignItems: 'center', gap: 24, paddingTop: 12, borderTopWidth: 1 },
  actionButton: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  actionText: { fontSize: 13 },
  footerLoader: { padding: 20 },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', padding: 60 },
  emptyText: { fontSize: 16, textAlign: 'center' },

  // ─── Chat Badge ───
  chatBadge: {
    position: 'absolute',
    top: 0,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#EF4444',
    borderWidth: 2,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  chatBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '800',
    lineHeight: 14,
  },
});
