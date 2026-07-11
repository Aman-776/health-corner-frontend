import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator, Modal, TextInput
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../utils/colors';
import { useTheme } from '../../context/ThemeContext';
import Icon from '../../components/Icon';
import API from '../../services/api';

const TABS = ['Posts', 'Goals', 'Saved'];

const ProfileScreen = ({ navigation }) => {
  const { user } = useAuth();
  const { colors } = useTheme();
  const [activeTab, setActiveTab] = useState('Goals');
  const [profile, setProfile]     = useState(null);
  const [posts, setPosts]         = useState([]);
  const [loading, setLoading]     = useState(true);
  
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBio, setEditBio] = useState('');

  useEffect(() => { fetchProfile(); }, []);
  useEffect(() => { if (activeTab === 'Posts') fetchMyPosts(); }, [activeTab]);

  const fetchProfile = async () => {
    try {
      const res = await API.get('/users/profile');
      setProfile(res.data);
      setEditName(res.data.fullName || res.data.name || user?.fullName || '');
      setEditBio(res.data.bio || '');
    } catch (e) { console.log('Profile error:', e.message); }
    finally { setLoading(false); }
  };

  const fetchMyPosts = async () => {
    try {
      const res = await API.get('/posts/my');
      setPosts(res.data || []);
    } catch (e) { console.log('Posts error:', e.message); }
  };

  const handleSaveProfile = async () => {
    try {
      const res = await API.put('/users/profile', { fullName: editName, bio: editBio });
      setProfile(res.data);
      setIsEditModalVisible(false);
    } catch (e) {
      console.log('Update profile error:', e.message);
    }
  };

  const goals = [
    { id: 1, title: 'Consistency King', subtitle: 'Logged meals for 30 days straight', icon: 'star', color: '#F59E0B', progress: 0.9 },
    { id: 2, title: 'Hydration Hero',   subtitle: 'Drank 3L water daily (5/7 days)',  icon: 'water', color: '#3B82F6', progress: 0.71 },
    { id: 3, title: 'Muscle Master',    subtitle: 'Complete 20 strength workouts',    icon: 'lightning-bolt', color: '#9CA3AF', progress: 0.3 },
  ];

  if (loading) return (
    <View style={styles.centered}>
      <ActivityIndicator size="large" color={COLORS.primary} />
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.iconBtn}><Icon name="moon" size={20} color={COLORS.text} /></TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn}><Icon name="bell" size={20} color={COLORS.text} /></TouchableOpacity>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => navigation.navigate('Settings')}>
            <Icon name="settings" size={20} color={COLORS.text} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarCircle}>
            <Icon name="person" size={44} color="#7C3AED" />
          </View>
          <Text style={styles.userName}>{profile?.fullName || profile?.name || user?.fullName || user?.name || 'Ermias Nega'}</Text>
          <Text style={styles.userBio}>{profile?.bio || 'Fitness Coach'}</Text>
          
          <TouchableOpacity style={styles.editProfileBtn} onPress={() => setIsEditModalVisible(true)}>
            <Text style={styles.editProfileText}>Edit Profile</Text>
          </TouchableOpacity>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>FOLLOWING</Text>
              <Text style={styles.statValue}>{profile?.followingCount || 23}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>FOLLOWERS</Text>
              <Text style={styles.statValue}>{profile?.followersCount || '10k'}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>LIKES</Text>
              <Text style={styles.statValue}>{profile?.totalLikes || '100k'}</Text>
            </View>
          </View>
        </View>

        {/* Activity Stats */}
        <View style={styles.activityRow}>
          <View style={styles.activityCard}>
            <View style={styles.activityTop}>
              <Icon name="fire" size={22} color="#F59E0B" />
              <Text style={styles.activityGain}>+12%</Text>
            </View>
            <Text style={styles.activityValue}>12.5k</Text>
            <Text style={styles.activityLabel}>Calories Burned</Text>
          </View>
          <View style={styles.activityCard}>
            <View style={styles.activityTop}>
              <Icon name="steps" size={22} color="#10B981" />
              <Text style={styles.activityGain}>+5%</Text>
            </View>
            <Text style={styles.activityValue}>42km</Text>
            <Text style={styles.activityLabel}>Distance Run</Text>
          </View>
        </View>

        {/* Tabs */}
        <View style={styles.tabsRow}>
          {TABS.map(tab => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.activeTab]}
              onPress={() => setActiveTab(tab)}>
              <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tab Content */}
        {activeTab === 'Goals' && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Goals</Text>
              <TouchableOpacity><Text style={styles.seeAll}>SEE ALL</Text></TouchableOpacity>
            </View>
            {goals.map(goal => (
              <View key={goal.id} style={styles.goalCard}>
                <View style={[styles.goalIcon, { backgroundColor: goal.color + '22' }]}>
                  <Icon name={goal.icon} size={24} color={goal.color} />
                </View>
                <View style={styles.goalInfo}>
                  <Text style={styles.goalTitle}>{goal.title}</Text>
                  <Text style={styles.goalSubtitle}>{goal.subtitle}</Text>
                  <View style={styles.progressBar}>
                    <View style={[styles.progressFill, { width: `${goal.progress * 100}%`, backgroundColor: goal.color }]} />
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {activeTab === 'Posts' && (
          <View style={styles.section}>
            {posts.length === 0
              ? <Text style={styles.emptyText}>No posts yet</Text>
              : posts.map(post => (
                <View key={post._id} style={styles.postCard}>
                  <Text style={styles.postContent}>{post.content}</Text>
                  <Text style={styles.postDate}>{new Date(post.createdAt).toLocaleDateString()}</Text>
                </View>
              ))
            }
          </View>
        )}

        {activeTab === 'Saved' && (
          <View style={styles.section}>
            <Text style={styles.emptyText}>No saved posts yet</Text>
          </View>
        )}

        {/* Extra spacing */}
        <View style={{ height: 80 }} />
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal visible={isEditModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Profile</Text>
            
            <Text style={styles.modalLabel}>Full Name</Text>
            <TextInput
              style={styles.modalInput}
              value={editName}
              onChangeText={setEditName}
              placeholder="Your name"
            />
            
            <Text style={styles.modalLabel}>Bio</Text>
            <TextInput
              style={[styles.modalInput, { height: 80 }]}
              value={editBio}
              onChangeText={setEditBio}
              placeholder="Tell us about yourself"
              multiline
            />

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setIsEditModalVisible(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSave} onPress={handleSaveProfile}>
                <Text style={styles.modalSaveText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: COLORS.background },
  centered:     { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 50, paddingBottom: 16,
  },
  headerTitle:  { fontSize: 28, fontWeight: '800', color: COLORS.secondary },
  headerIcons:  { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: COLORS.white,
    justifyContent: 'center', alignItems: 'center',
  },
  iconText:     { fontSize: 16 },
  profileCard: {
    backgroundColor: COLORS.white, borderRadius: 20,
    marginHorizontal: 20, marginBottom: 16,
    padding: 20, alignItems: 'center',
  },
  avatarCircle: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: '#EDE9FE',
    justifyContent: 'center', alignItems: 'center', marginBottom: 12,
  },
  avatarIcon:   { fontSize: 44 },
  userName:     { fontSize: 20, fontWeight: '800', color: COLORS.text, marginBottom: 4 },
  userBio:      { fontSize: 13, color: COLORS.textLight, marginBottom: 16 },
  statsRow:     { flexDirection: 'row', alignItems: 'center', width: '100%', justifyContent: 'space-around' },
  statItem:     { alignItems: 'center' },
  statLabel:    { fontSize: 10, color: COLORS.textLight, fontWeight: '600', marginBottom: 2 },
  statValue:    { fontSize: 18, fontWeight: '800', color: COLORS.text },
  statDivider:  { width: 1, height: 30, backgroundColor: COLORS.border },
  activityRow:  { flexDirection: 'row', gap: 12, marginHorizontal: 20, marginBottom: 16 },
  activityCard: { flex: 1, backgroundColor: COLORS.white, borderRadius: 16, padding: 16 },
  activityTop:  { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  activityIcon: { fontSize: 22 },
  activityGain: { fontSize: 12, color: COLORS.success, fontWeight: '700' },
  activityValue: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  activityLabel: { fontSize: 12, color: COLORS.textLight },
  tabsRow: {
    flexDirection: 'row', marginHorizontal: 20, marginBottom: 16,
    backgroundColor: COLORS.white, borderRadius: 12, padding: 4,
  },
  tab:          { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 10 },
  activeTab:    { backgroundColor: COLORS.background },
  tabText:      { fontSize: 13, color: COLORS.textLight, fontWeight: '600' },
  activeTabText: { color: COLORS.text, fontWeight: '700' },
  section:      { paddingHorizontal: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  seeAll:       { fontSize: 12, color: COLORS.primary, fontWeight: '700' },
  goalCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.white, borderRadius: 14,
    padding: 14, marginBottom: 10,
  },
  goalIcon: {
    width: 48, height: 48, borderRadius: 24,
    justifyContent: 'center', alignItems: 'center', marginRight: 12,
  },
  goalEmoji:    { fontSize: 22 },
  goalInfo:     { flex: 1 },
  goalTitle:    { fontSize: 14, fontWeight: '700', color: COLORS.text },
  goalSubtitle: { fontSize: 12, color: COLORS.textLight, marginBottom: 6 },
  progressBar:  { height: 4, backgroundColor: COLORS.border, borderRadius: 2 },
  progressFill: { height: 4, borderRadius: 2 },
  postCard: {
    backgroundColor: COLORS.white, borderRadius: 14,
    padding: 14, marginBottom: 10,
  },
  postContent:  { fontSize: 14, color: COLORS.text, marginBottom: 6 },
  postDate:     { fontSize: 11, color: COLORS.textLight },
  emptyText:    { textAlign: 'center', color: COLORS.textLight, paddingVertical: 30 },
  editProfileBtn: { paddingHorizontal: 20, paddingVertical: 6, backgroundColor: '#F3F4F6', borderRadius: 12, marginBottom: 16 },
  editProfileText: { color: COLORS.text, fontSize: 12, fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text, marginBottom: 20 },
  modalLabel: { fontSize: 13, fontWeight: '600', color: COLORS.text, marginBottom: 8 },
  modalInput: { backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, color: COLORS.text, marginBottom: 16 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 12 },
  modalCancel: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12, backgroundColor: '#F3F4F6' },
  modalCancelText: { color: COLORS.text, fontWeight: '600' },
  modalSave: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12, backgroundColor: COLORS.primary },
  modalSaveText: { color: COLORS.white, fontWeight: '700' },
  logoutBtn: {
    marginHorizontal: 20, marginTop: 20,
    backgroundColor: '#FEE2E2', borderRadius: 12,
    paddingVertical: 14, alignItems: 'center',
  },
  logoutText:   { color: COLORS.error, fontWeight: '700', fontSize: 15 },
});

export default ProfileScreen;
