import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import Icon from '../../components/Icon';
import { ChatFab } from '../../components/MockupPrimitives';
import NotificationIcon from '../../components/NotificationIcon';
import API from '../../services/api';
import { useFocusEffect } from '@react-navigation/native';
import { scheduleReminder, cancelReminder } from '../../services/notificationService';

const dateToDayName = {
  12: 'Mon',
  13: 'Tue',
  14: 'Wed',
  15: 'Thu',
  16: 'Fri',
  17: 'Sat',
  18: 'Sun'
};

const categoryMap = {
  Medication: { icon: 'pill', color: '#FCE9E6', iconColor: '#F76A5E' },
  Water: { icon: 'water', color: '#E0EFFF', iconColor: '#1268DB' },
  Exercise: { icon: 'steps', color: '#CFF7F2', iconColor: '#18B3A6' },
  Sleep: { icon: 'sleep', color: '#E6E5FF', iconColor: '#7657E8' },
  Nutrition: { icon: 'spa', color: '#FDF2E9', iconColor: '#FF8F3D' },
  Other: { icon: 'pill', color: '#E4ECEA', iconColor: '#9AA6A8' }
};

export default function SchedulerScreen({ navigation }) {
  const { colors } = useTheme();
  const [activeDay, setActiveDay] = useState(14);
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchReminders = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const dayName = dateToDayName[activeDay];
      const res = await API.get(`/reminders?day=${dayName}`);
      setReminders(res.data || []);
    } catch (error) {
      console.log('Error fetching reminders:', error);
      Alert.alert('Error', 'Failed to fetch reminders');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeDay]);

  useFocusEffect(
    useCallback(() => {
      fetchReminders();
    }, [fetchReminders])
  );

  const handleToggle = async (item) => {
    try {
      await API.patch(`/reminders/${item._id}/toggle`);
      const isNowEnabled = !item.isEnabled;
      
      if (isNowEnabled) {
        await scheduleReminder(item._id, item.title, item.time, item.repeatDays, item.notes);
      } else {
        await cancelReminder(item._id);
      }

      setReminders(prev =>
        prev.map(r => r._id === item._id ? { ...r, isEnabled: isNowEnabled } : r)
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to toggle reminder');
    }
  };

  const handleRefresh = () => {
    fetchReminders(true);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: colors.secondary }]}>Scheduler</Text>
        <View style={styles.headerIcons}>
          <TouchableOpacity onPress={() => navigation.navigate('Sleep')}>
            <Icon name="moon" size={24} color={colors.text} />
          </TouchableOpacity>
          <NotificationIcon color={colors.text} size={24} />
          <TouchableOpacity onPress={() => navigation.navigate('AIChat')}>
            <Icon name="chat" size={28} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
        }
      >
        <View style={styles.monthRow}>
          <Text style={styles.month}>September 2026</Text>
          <View style={styles.monthArrows}>
            <Icon name="chevron-left" size={18} color="#96A1A9" />
            <Icon name="chevron-right" size={18} color="#96A1A9" />
          </View>
        </View>

        <View style={styles.daysRow}>
          {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map(day => (
            <Text key={day} style={[styles.weekDay, day === dateToDayName[activeDay].toUpperCase() && styles.weekDayActive]}>
              {day}
            </Text>
          ))}
        </View>

        <View style={styles.datesRow}>
          {[12, 13, 14, 15, 16, 17, 18].map(date => (
            <TouchableOpacity
              key={date}
              onPress={() => setActiveDay(date)}
              style={[styles.dateWrap, activeDay === date && [styles.dateWrapActive, { backgroundColor: colors.primary }]]}
            >
              <Text style={[styles.dateText, activeDay === date && styles.dateTextActive]}>{date}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.filterRow}>
          <Chip label="Filter" icon="filter" />
          <Chip label="Sort" icon="sort" />
        </View>

        <View style={styles.list}>
          {loading && !refreshing ? (
            <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 24 }} />
          ) : reminders.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={[styles.emptyText, { color: colors.textLight }]}>No reminders for today</Text>
            </View>
          ) : (
            reminders.map(item => {
              const meta = categoryMap[item.category] || categoryMap.Other;
              return (
                <View key={item._id} style={styles.reminderCard}>
                  <View style={[styles.reminderIcon, { backgroundColor: meta.color }]}>
                    <Icon name={meta.icon} size={24} color={meta.iconColor} />
                  </View>
                  <View style={styles.reminderText}>
                    <Text style={styles.reminderTitle}>{item.title}</Text>
                    <Text style={styles.reminderTime}>{item.time}</Text>
                  </View>
                  <Switch
                    value={item.isEnabled}
                    onValueChange={() => handleToggle(item)}
                    trackColor={{ true: colors.primary, false: '#D9E3E1' }}
                    thumbColor="#fff"
                  />
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      <TouchableOpacity style={[styles.addReminderButton, { backgroundColor: colors.primary }]} onPress={() => navigation.navigate('AddReminder')}>
        <Text style={styles.addReminderText}>Add Reminder</Text>
      </TouchableOpacity>
      <ChatFab navigation={navigation} bottom={90} />
    </SafeAreaView>
  );
}

function Chip({ label, icon }) {
  return (
    <TouchableOpacity style={styles.chip}>
      <Icon name={icon} size={16} color="#667085" />
      <Text style={styles.chipText}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingTop: 12, paddingBottom: 16 },
  title: { fontSize: 32, fontWeight: '900' },
  headerIcons: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  content: { paddingHorizontal: 24, paddingBottom: 130 },
  monthRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, marginTop: 8 },
  month: { fontSize: 21, fontWeight: '900', color: '#2A4A83' },
  monthArrows: { flexDirection: 'row', gap: 14 },
  daysRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8, paddingHorizontal: 8 },
  weekDay: { fontSize: 12, color: '#798592', fontWeight: '700' },
  weekDayActive: { color: '#17BDB1' },
  datesRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 20, paddingHorizontal: 4 },
  dateWrap: { width: 52, height: 64, alignItems: 'center', justifyContent: 'center', borderRadius: 24 },
  dateWrapActive: { },
  dateText: { fontSize: 24, fontWeight: '700', color: '#2A4A83' },
  dateTextActive: { color: '#fff' },
  filterRow: { flexDirection: 'row', gap: 12, marginBottom: 18 },
  chip: { height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.9)', paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 8 },
  chipText: { color: '#4B5A66', fontSize: 15, fontWeight: '600' },
  list: { gap: 14 },
  reminderCard: { minHeight: 86, borderRadius: 28, backgroundColor: 'rgba(255,255,255,0.92)', paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', gap: 14 },
  reminderIcon: { width: 52, height: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  reminderText: { flex: 1 },
  reminderTitle: { fontSize: 18, fontWeight: '900', color: '#21355C', marginBottom: 2 },
  reminderTime: { fontSize: 14, color: '#6D7D87', fontWeight: '600' },
  addReminderButton: { position: 'absolute', left: 24, right: 24, bottom: 20, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', shadowColor: '#6CAFB4', shadowOpacity: 0.15, shadowRadius: 18, shadowOffset: { width: 0, height: 12 }, elevation: 5 },
  addReminderText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyText: { fontSize: 16, fontWeight: '500' },
});
