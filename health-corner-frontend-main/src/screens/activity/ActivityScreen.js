import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import API from '../../services/api';
import { COLORS } from '../../utils/colors';
import Icon from '../../components/Icon';
import { useTheme } from '../../context/ThemeContext';

const bars = [42, 58, 76, 68, 92, 54, 70];
const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function ActivityScreen({ navigation }) {
  const { colors } = useTheme();
  const [workouts, setWorkouts] = useState([]);
  const [progress, setProgress] = useState(null);
  const [streak, setStreak] = useState(null);

  useEffect(() => {
    API.get('/workouts').then(res => setWorkouts(res.data || [])).catch(() => {});
    API.get('/workout-logs/progress?period=week').then(res => setProgress(res.data)).catch(() => {});
    API.get('/workout-logs/streak').then(res => setStreak(res.data)).catch(() => {});
  }, []);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity style={[styles.iconButton, { backgroundColor: colors.card }]} onPress={() => navigation.goBack()}>
          <Icon name="back" size={26} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.secondary }]}>Activity Pro</Text>
        <TouchableOpacity style={[styles.iconButton, { backgroundColor: colors.card }]}>
          <Icon name="bell" size={18} color={colors.secondary} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={[styles.heroCard, { backgroundColor: colors.card }]}>
          <View>
            <Text style={[styles.heroLabel, { color: colors.primaryDark || colors.primary }]}>WEEKLY PROGRESS</Text>
            <Text style={[styles.heroValue, { color: colors.text }]}>{streak?.weeklyWorkoutsCompleted || 0}</Text>
            <Text style={[styles.heroSub, { color: colors.textLight }]}>Workouts this week</Text>
          </View>
          <View style={styles.ring}>
            <Text style={styles.ringText}>{streak?.weeklyProgress || 0}%</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <Metric icon="fire" value={progress?.totalCalories || 0} label="Calories" tint={COLORS.orange} />
          <Metric icon="time" value={`${progress?.totalDuration || 0}m`} label="Duration" tint={COLORS.primaryDark} />
        </View>

        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Weekly Pace</Text>
            <Text style={styles.sectionLink}>Details</Text>
          </View>
          <View style={styles.chart}>
            {WEEK_DAYS.map((day, index) => {
              const dayData = progress?.intensityByDay?.[day];
              const count = dayData ? (dayData.High + dayData.Medium + dayData.Low) : 0;
              const height = count > 0 ? Math.min(20 + count * 30, 100) : 10;
              const isToday = day === new Date().toLocaleDateString("en-US", { weekday: "short" });
              return (
                <View key={index} style={styles.barColumn}>
                  <View style={[styles.bar, { height, backgroundColor: isToday ? COLORS.primary : '#CDEFF1' }]} />
                  <Text style={styles.barLabel}>{day[0]}</Text>
                </View>
              )
            })}
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Activity</Text>
            <Text style={styles.sectionLink}>See all</Text>
          </View>
          {(progress?.recentWorkouts?.length ? progress.recentWorkouts : []).map((item) => (
            <TouchableOpacity key={item.id} style={styles.planRow}>
              <View style={styles.planIcon}><Icon name="fire" size={18} color={COLORS.primaryDark} /></View>
              <View style={styles.planInfo}>
                <Text style={[styles.planTitle, { color: colors.text }]}>{item.name}</Text>
                <Text style={[styles.planSub, { color: colors.textLight }]}>{item.intensity} • {item.duration} min • {item.caloriesBurned} cal</Text>
              </View>
              <Text style={[styles.planArrow, { color: colors.textLight }]}>›</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Metric({ icon, value, label, tint }) {
  return (
    <View style={styles.metricCard}>
      <Icon name={icon} size={22} color={tint} />
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingTop: 8, paddingBottom: 14 },
  iconButton: { width: 42, height: 42, borderRadius: 21, backgroundColor: COLORS.white, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: '900', color: COLORS.secondary },
  content: { paddingHorizontal: 22, paddingBottom: 110 },
  heroCard: { borderRadius: 28, padding: 24, minHeight: 160, backgroundColor: COLORS.white, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', shadowColor: '#5AA9B4', shadowOpacity: 0.14, shadowRadius: 18, shadowOffset: { width: 0, height: 12 }, elevation: 5 },
  heroLabel: { fontSize: 11, color: COLORS.primaryDark, fontWeight: '900', letterSpacing: 1 },
  heroValue: { fontSize: 42, fontWeight: '900', color: COLORS.text, marginTop: 10 },
  heroSub: { fontSize: 14, color: COLORS.textLight },
  ring: { width: 108, height: 108, borderRadius: 54, borderWidth: 14, borderColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F5FEFD' },
  ringText: { fontSize: 22, fontWeight: '900', color: COLORS.text },
  statsRow: { flexDirection: 'row', gap: 16, marginTop: 18, marginBottom: 18 },
  metricCard: { flex: 1, backgroundColor: COLORS.white, borderRadius: 24, padding: 20 },
  metricValue: { fontSize: 28, fontWeight: '900', color: COLORS.text, marginTop: 12 },
  metricLabel: { fontSize: 13, color: COLORS.textLight, marginTop: 4 },
  card: { backgroundColor: COLORS.white, borderRadius: 24, padding: 18, marginBottom: 18 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '900', color: COLORS.text },
  sectionLink: { fontSize: 12, color: COLORS.primaryDark, fontWeight: '800' },
  chart: { height: 130, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  barColumn: { alignItems: 'center', justifyContent: 'flex-end', flex: 1 },
  bar: { width: 18, borderRadius: 10 },
  barLabel: { marginTop: 8, fontSize: 11, color: COLORS.textLight, fontWeight: '700' },
  planRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  planIcon: { width: 44, height: 44, borderRadius: 16, backgroundColor: '#E9FBF7', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  planInfo: { flex: 1 },
  planTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  planSub: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  planArrow: { fontSize: 24, color: COLORS.textLight },
});
