import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, ActivityIndicator, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import API from '../../services/api';
import { useTheme } from '../../context/ThemeContext';
import Icon from '../../components/Icon';
import { scheduleReminder } from '../../services/notificationService';
import { ChatFab } from '../../components/MockupPrimitives';
import { COLORS } from '../../utils/colors';

const categories = [
  { name: 'Medication', icon: 'pill' },
  { name: 'Water', icon: 'water' },
  { name: 'Exercise', icon: 'steps' },
];
const weekDays = [
  { label: 'S', name: 'Sun' },
  { label: 'M', name: 'Mon' },
  { label: 'T', name: 'Tue' },
  { label: 'W', name: 'Wed' },
  { label: 'T', name: 'Thu' },
  { label: 'F', name: 'Fri' },
  { label: 'S', name: 'Sat' },
];

export default function AddReminderScreen({ navigation }) {
  const { colors } = useTheme();
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('08 30');
  const [am, setAm] = useState(true);
  const [category, setCategory] = useState('Medication');
  const [repeatDays, setRepeatDays] = useState(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
  const [highPriority, setHighPriority] = useState(false);
  const [sound, setSound] = useState('Chimes');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreateReminder = async () => {
    setLoading(true);
    try {
      const res = await API.post('/reminders', { title, time: `${time} ${am ? 'AM' : 'PM'}`, category, repeatDays, isHighPriority: highPriority, sound, notes });
      if (res.data && res.data._id) {
        await scheduleReminder(res.data._id, title, `${time} ${am ? 'AM' : 'PM'}`, repeatDays, notes);
      }
      Alert.alert('Success', 'Reminder created', [{ text: 'OK', onPress: () => navigation.goBack() }]);
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to create reminder');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.headerPill}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="back" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add New Reminder</Text>
        <Icon name="bell" size={26} color={colors.text} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={[styles.inputPill, { backgroundColor: colors.card }]}>
          <Icon name="pill" size={20} color="#15B2A7" />
          <TextInput
            style={[styles.titleInput, { color: colors.text }]}
            placeholder="Add your Reminder ...."
            placeholderTextColor={colors.textLight}
            value={title}
            onChangeText={setTitle}
          />
          <Icon name="mic" size={18} color={colors.textLight} />
        </View>

        <View style={[styles.timeCard, { backgroundColor: colors.card }]}>
          <View style={styles.timeRow}>
            <Text style={styles.fadedTime}>07</Text>
            <Text style={styles.fadedTime}>:</Text>
            <Text style={styles.fadedTime}>00</Text>
            <View style={styles.amColumn}>
              <TouchableOpacity onPress={() => setAm(true)} style={[styles.amChip, am && styles.amChipActive]}><Text style={[styles.amText, am && styles.amTextActive]}>AM</Text></TouchableOpacity>
              <Text style={styles.pmText}>PM</Text>
            </View>
          </View>
          <View style={styles.timeRow}>
            <TextInput style={[styles.bigTime, { color: colors.text }]} value={time} onChangeText={setTime} keyboardType="numeric" />
          </View>
          <View style={styles.timeRow}>
            <Text style={styles.fadedTime}>09</Text>
            <Text style={styles.fadedTime}>:</Text>
            <Text style={styles.fadedTime}>45</Text>
          </View>
        </View>

        <Text style={styles.sectionLabel}>CATEGORY</Text>
        <View style={styles.categoryRow}>
          {categories.map(cat => (
            <TouchableOpacity key={cat.name} style={[styles.categoryChip, category === cat.name && styles.categoryChipActive]} onPress={() => setCategory(cat.name)}>
              <Icon name={cat.icon} size={16} color={category === cat.name ? '#fff' : '#06796E'} />
              <Text style={[styles.categoryText, category === cat.name && styles.categoryTextActive]}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={[styles.repeatCard, { backgroundColor: colors.card }]}>
          <View style={styles.repeatHeader}>
            <Text style={[styles.repeatTitle, { color: colors.text }]}>Repeat</Text>
            <Text style={styles.repeatAction}>
              {repeatDays.length === 7 ? 'Daily' : repeatDays.length === 0 ? 'Once' : `${repeatDays.length} days`}
            </Text>
          </View>
          <View style={styles.weekRow}>
            {weekDays.map((day, index) => {
              const isSelected = repeatDays.includes(day.name);
              return (
                <TouchableOpacity
                  key={`${day.name}-${index}`}
                  style={[styles.dayChip, isSelected && styles.dayChipActive]}
                  onPress={() => {
                    setRepeatDays(prev =>
                      prev.includes(day.name)
                        ? prev.filter(d => d !== day.name)
                        : [...prev, day.name]
                    );
                  }}
                >
                  <Text style={[styles.dayText, isSelected && styles.dayTextActive]}>{day.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={[styles.optionCard, { backgroundColor: colors.card }]}>
          <View style={styles.optionRow}>
            <View style={styles.optionLeft}>
              <Icon name="alert" size={18} color="#FE9E8C" />
              <Text style={[styles.optionTitle, { color: colors.text }]}>High Priority</Text>
            </View>
            <TouchableOpacity style={[styles.toggle, highPriority && styles.toggleOn]} onPress={() => setHighPriority(v => !v)}>
              <View style={[styles.toggleKnob, highPriority && styles.toggleKnobOn]} />
            </TouchableOpacity>
          </View>
          <View style={[styles.optionRow, styles.optionRowBorder]}>
            <View style={styles.optionLeft}>
              <Icon name="bell" size={18} color="#0B7D73" />
              <Text style={[styles.optionTitle, { color: colors.text }]}>Sound</Text>
            </View>
            <Text style={styles.optionAction}>{sound}  ></Text>
          </View>
        </View>

        <View style={[styles.notesBox, { backgroundColor: colors.card }]}>
          <TextInput
            style={[styles.notesInput, { color: colors.text }]}
            placeholder="Add notes..."
            placeholderTextColor={colors.textLight}
            value={notes}
            onChangeText={setNotes}
            multiline
          />
        </View>

        <TouchableOpacity style={styles.primaryButton} onPress={handleCreateReminder} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>Create Reminder</Text>}
        </TouchableOpacity>
      </ScrollView>

      <ChatFab navigation={navigation} bottom={20} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerPill: { marginHorizontal: 24, marginTop: 6, height: 54, borderRadius: 27, backgroundColor: 'rgba(255,255,255,0.9)', paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerTitle: { fontSize: 17, fontWeight: '900', color: COLORS.text },
  content: { paddingHorizontal: 24, paddingTop: 18, paddingBottom: 110 },
  inputPill: { height: 66, borderRadius: 33, backgroundColor: 'rgba(255,255,255,0.92)', paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 18 },
  titleInput: { flex: 1, fontSize: 16, color: COLORS.text },
  timeCard: { backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 28, padding: 18, marginBottom: 16 },
  timeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  fadedTime: { fontSize: 28, color: '#E4ECEA', fontWeight: '300', marginHorizontal: 8 },
  bigTime: { fontSize: 76, textAlign: 'center', color: COLORS.text, fontWeight: '300', minWidth: 170 },
  amColumn: { marginLeft: 18, alignItems: 'center' },
  amChip: { width: 54, height: 30, borderRadius: 15, backgroundColor: '#DDE7E5', alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  amChipActive: { backgroundColor: '#10C4B1' },
  amText: { color: COLORS.textLight, fontSize: 12, fontWeight: '900' },
  amTextActive: { color: '#fff' },
  pmText: { color: '#A2AFB4', fontSize: 12, fontWeight: '700' },
  sectionLabel: { marginTop: 14, marginBottom: 14, fontSize: 12, fontWeight: '900', color: '#7D8C97', letterSpacing: 1 },
  categoryRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  categoryChip: { height: 42, paddingHorizontal: 16, borderRadius: 21, backgroundColor: 'rgba(255,255,255,0.92)', flexDirection: 'row', alignItems: 'center', gap: 8 },
  categoryChipActive: { backgroundColor: '#10C4B1' },
  categoryText: { color: '#47615D', fontSize: 14, fontWeight: '600' },
  categoryTextActive: { color: '#fff' },
  repeatCard: { backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 28, padding: 18, marginBottom: 18 },
  repeatHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  repeatTitle: { fontSize: 18, fontWeight: '900', color: COLORS.text },
  repeatAction: { fontSize: 16, color: '#0B7D73', fontWeight: '500' },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between' },
  dayChip: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#EDF1EF' },
  dayChipActive: { backgroundColor: '#10C4B1', borderColor: '#10C4B1' },
  dayText: { color: '#47615D', fontWeight: '800' },
  dayTextActive: { color: '#fff' },
  optionCard: { backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 28, marginBottom: 18 },
  optionRow: { minHeight: 70, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  optionRowBorder: { borderTopWidth: 1, borderTopColor: '#EDF1EF' },
  optionLeft: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  optionTitle: { fontSize: 16, color: COLORS.text, fontWeight: '500' },
  optionAction: { color: '#62727A', fontSize: 15 },
  toggle: { width: 44, height: 24, borderRadius: 12, backgroundColor: '#E3E9E7', padding: 2 },
  toggleOn: { backgroundColor: '#10C4B1' },
  toggleKnob: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#fff' },
  toggleKnobOn: { marginLeft: 20 },
  notesBox: { backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 28, minHeight: 112, padding: 18, marginBottom: 18 },
  notesInput: { fontSize: 16, color: COLORS.text, textAlignVertical: 'top' },
  primaryButton: { height: 58, borderRadius: 29, backgroundColor: '#1184EA', alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  primaryText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
