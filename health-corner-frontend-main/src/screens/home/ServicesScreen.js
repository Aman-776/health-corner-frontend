import React from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet
} from 'react-native';
import { COLORS } from '../../utils/colors';

const services = [
  {
    id: '1', title: 'Activity Pro', subtitle: 'Advanced movement analysis & recovery.',
    icon: '🏃', screen: 'Activity', featured: true, badge: 'POPULAR',
  },
  {
    id: '2', title: 'Nutrition AI', subtitle: 'Calorie Lens',
    icon: '🥗', screen: 'Nutrition',
  },
  {
    id: '3', title: 'Sleep Lab', subtitle: 'Sleeping Patterns',
    icon: '🌙', screen: 'Sleep',
  },
  {
    id: '4', title: 'Scheduler', subtitle: 'Health Reminders',
    icon: '⏰', screen: 'Scheduler',
  },
  {
    id: '5', title: 'AI Wellness', subtitle: 'Personal Health Coach',
    icon: '🤖', screen: 'AIChat',
  },
];

const ServicesScreen = ({ navigation }) => {
  const featured  = services.find(s => s.featured);
  const rest      = services.filter(s => !s.featured);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Services</Text>
        <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.iconBtn}><Text style={styles.iconText}>🌙</Text></TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn}><Text style={styles.iconText}>🔔</Text></TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn}><Text style={styles.iconText}>💬</Text></TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Featured Card */}
        <TouchableOpacity
          style={styles.featuredCard}
          onPress={() => navigation.navigate(featured.screen)}>
          <View style={styles.featuredOverlay}>
            <View style={styles.featuredIconBox}>
              <Text style={styles.featuredIcon}>{featured.icon}</Text>
            </View>
            {featured.badge && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{featured.badge}</Text>
              </View>
            )}
            <View style={styles.featuredTextBox}>
              <Text style={styles.featuredTitle}>{featured.title}</Text>
              <Text style={styles.featuredSubtitle}>{featured.subtitle}</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Service Grid */}
        <View style={styles.grid}>
          {rest.map(service => (
            <TouchableOpacity
              key={service.id}
              style={styles.serviceCard}
              onPress={() => navigation.navigate(service.screen)}>
              <View style={styles.serviceIconBox}>
                <Text style={styles.serviceIcon}>{service.icon}</Text>
              </View>
              <Text style={styles.serviceTitle}>{service.title}</Text>
              <Text style={styles.serviceSubtitle}>{service.subtitle}</Text>
            </TouchableOpacity>
          ))}

          {/* Coming Soon */}
          <View style={[styles.serviceCard, styles.comingSoon]}>
            <View style={[styles.serviceIconBox, styles.comingSoonIcon]}>
              <Text style={styles.plusIcon}>+</Text>
            </View>
            <Text style={styles.comingSoonText}>More modules{'\n'}coming soon...</Text>
          </View>
        </View>

        <View style={{ height: 80 }} />
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AIChat')}>
        <Text style={styles.fabText}>🤖</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container:      { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 50, paddingBottom: 16,
  },
  headerTitle:    { fontSize: 28, fontWeight: '800', color: COLORS.secondary },
  headerIcons:    { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: COLORS.white,
    justifyContent: 'center', alignItems: 'center',
  },
  iconText:       { fontSize: 16 },
  featuredCard: {
    marginHorizontal: 20, marginBottom: 16,
    borderRadius: 20, overflow: 'hidden', height: 180,
    backgroundColor: COLORS.primary,
  },
  featuredOverlay: {
    flex: 1, padding: 16,
    backgroundColor: 'rgba(0,0,0,0.25)',
    justifyContent: 'space-between',
  },
  featuredIconBox: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center', alignItems: 'center',
  },
  featuredIcon:   { fontSize: 22 },
  badge: {
    position: 'absolute', top: 16, right: 16,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4,
  },
  badgeText:      { color: COLORS.white, fontSize: 11, fontWeight: '700' },
  featuredTextBox: { marginTop: 'auto' },
  featuredTitle:  { fontSize: 22, fontWeight: '800', color: COLORS.white },
  featuredSubtitle: { fontSize: 13, color: 'rgba(255,255,255,0.85)' },
  grid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: 20, gap: 12,
  },
  serviceCard: {
    width: '47%', backgroundColor: COLORS.white,
    borderRadius: 16, padding: 16,
  },
  serviceIconBox: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: COLORS.background,
    justifyContent: 'center', alignItems: 'center', marginBottom: 10,
  },
  serviceIcon:    { fontSize: 22 },
  serviceTitle:   { fontSize: 15, fontWeight: '700', color: COLORS.text },
  serviceSubtitle: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  comingSoon:     { backgroundColor: COLORS.background, borderWidth: 1.5, borderColor: COLORS.border, borderStyle: 'dashed' },
  comingSoonIcon: { backgroundColor: COLORS.white },
  plusIcon:       { fontSize: 24, color: COLORS.textLight },
  comingSoonText: { fontSize: 13, color: COLORS.textLight, lineHeight: 18 },
  fab: {
    position: 'absolute', bottom: 24, right: 20,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center', elevation: 6,
  },
  fabText:        { fontSize: 24 },
});

export default ServicesScreen;