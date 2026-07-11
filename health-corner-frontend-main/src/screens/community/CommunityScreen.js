import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { ChatFab, MockupHeader, SoftCard } from '../../components/MockupPrimitives';
import Icon from '../../components/Icon';

const posts = [
  { name: 'Abraham T', time: '2 hours ago', text: 'Here are 3 quick ways to whiten teeth:\n1. Use whitening toothpaste daily\n2. Use custom dentist trays with gel\n3. Brush and floss thoroughly twice a day' },
  { name: 'Dagim M', time: 'Yesterday', text: 'Finally got back to my morning routine. The change is real.' },
];

export default function CommunityScreen({ navigation }) {
  const { colors } = useTheme();
  const [filter, setFilter] = useState('All');
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <MockupHeader title="Health Corner" navigation={navigation} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <SoftCard style={styles.searchCard}>
          <Icon name="search" size={20} color="#9AA7B5" />
          <Text style={styles.searchText}>Search for doctors, articles...</Text>
        </SoftCard>
        <View style={styles.chips}>
          {['All', 'Nutrition', 'Activity', 'sleep'].map(item => (
            <TouchableOpacity key={item} style={[styles.chip, filter === item && styles.chipActive]} onPress={() => setFilter(item)}>
              <Text style={[styles.chipText, filter === item && styles.chipTextActive]}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>
        {posts.map(post => (
          <SoftCard key={post.name} style={styles.postCard}>
            <View style={styles.postHeader}>
              <View style={styles.avatar}><Icon name="account-outline" size={26} color="#6F5CB8" /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{post.name}</Text>
                <Text style={styles.time}>{post.time}</Text>
              </View>
              <Icon name="dots-horizontal" size={22} color="#9CAAB6" />
            </View>
            <Text style={styles.text}>{post.text}</Text>
          </SoftCard>
        ))}
      </ScrollView>
      <ChatFab navigation={navigation} bottom={88} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 24, paddingBottom: 120 },
  searchCard: { height: 54, borderRadius: 27, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 18 },
  searchText: { color: '#99A7B5', fontSize: 15, flex: 1 },
  chips: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  chip: { height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.72)', paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
  chipActive: { backgroundColor: '#0B7D73' },
  chipText: { fontSize: 13, color: '#55636D', fontWeight: '700' },
  chipTextActive: { color: '#fff' },
  postCard: { borderRadius: 28, padding: 18, marginBottom: 14 },
  postHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  avatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#F0E6FF', alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 16, fontWeight: '900', color: '#1F2A37' },
  time: { fontSize: 12, color: '#97A3AE', marginTop: 2 },
  text: { fontSize: 15, color: '#27303A', lineHeight: 22 },
});
