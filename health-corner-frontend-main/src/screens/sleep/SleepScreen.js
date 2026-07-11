import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Switch
} from 'react-native';
import { COLORS } from '../../utils/colors';
import API from '../../services/api';
import { useTheme } from '../../context/ThemeContext';

const DAYS    = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const PERIODS = ['Day', 'Week', 'Month'];
const SOUNDS  = [
  { id: 'rain',  icon: '💧', label: 'Rain',       active: true  },
  { id: 'white', icon: '💨', label: 'White Noise', active: false },
  { id: 'ocean', icon: '🌊', label: 'Ocean',       active: false },
];

const weekData = [6, 7, 8.5, 7.5, 6.5, 7, 6.8];
const WEEK_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const FULL_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const SleepScreen = ({ navigation }) => {
  const { colors } = useTheme();
  const [analysis, setAnalysis]     = useState(null);
  const [schedule, setSchedule]     = useState({
    targetBedTime: '10:30 PM',
    targetWakeTime: '6:15 AM',
    repeatDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    reminderEnabled: true,
    vibrationStrength: 'Moderate',
    sleepSound: 'Rain'
  });
  const [activeTab, setActiveTab]   = useState('Home');
  const [period, setPeriod]         = useState('Week');
  const [aiInsight, setAiInsight]   = useState('Based on your deep sleep trends, extending your wind-down routine by 15 minutes could improve your restorative sleep phase by up to 12%.');

  useEffect(() => { 
    fetchAnalysis(); 
  }, [period]);

  useEffect(() => { 
    fetchSchedule(); 
  }, []);

  const fetchAnalysis = async () => {
    try {
      const res = await API.get(`/sleep/analysis?period=${period.toLowerCase()}`);
      setAnalysis(res.data);
    } catch (e) { console.log('Sleep analysis error:', e.message); }
  };

  const fetchSchedule = async () => {
    try {
      const res = await API.get('/sleep/schedule');
      if (res.data) setSchedule(res.data);
    } catch (e) { console.log('Sleep schedule error:', e.message); }
  };

  const updateSchedule = async (updates) => {
    setSchedule(prev => ({ ...prev, ...updates }));
    try {
      await API.put('/sleep/schedule', updates);
    } catch (e) { console.log('Update schedule error:', e.message); }
  };

  const avgHours   = analysis?.averageDuration ? analysis.averageDuration / 60 : 7.4;
  const avgQuality = analysis?.averageQuality ? analysis.averageQuality : 85;

  const toggleDay = (i) => {
    const dayStr = FULL_DAYS[i];
    const newDays = schedule.repeatDays.includes(dayStr) 
      ? schedule.repeatDays.filter(d => d !== dayStr) 
      : [...schedule.repeatDays, dayStr];
    updateSchedule({ repeatDays: newDays });
  };

  // ── HOME TAB (S3 — AI Sleep Coach) ──────────────────────────────────────
  const HomeTab = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      {/* AI Coach Card */}
      <View style={styles.aiCard}>
        <View style={styles.aiHeader}>
          <Text style={styles.aiIcon}>✦</Text>
          <Text style={styles.aiLabel}>AI SLEEP COACH</Text>
        </View>
        <Text style={styles.aiText}>
          {aiInsight.replace('12%', '')}<Text style={styles.aiHighlight}>12%</Text>.
        </Text>
        <TouchableOpacity style={styles.aiBtn}>
          <Text style={styles.aiBtnText}>Adjust Schedule →</Text>
        </TouchableOpacity>
      </View>

      {/* My Goal */}
      <View style={styles.card}>
        <Text style={styles.sectionLabel}>MY GOAL</Text>
        <View style={styles.goalRow}>
          <View style={styles.goalCircle}>
            <Text style={styles.goalPct}>{analysis?.goalProgress ?? 80}%</Text>
          </View>
          <View>
            <Text style={styles.goalTime}>{analysis?.averageDurationFormatted ?? '7h 42m'}</Text>
            <Text style={styles.goalTarget}>
              Target: {Math.floor((analysis?.sleepGoalMinutes ?? 480) / 60)}h {(analysis?.sleepGoalMinutes ?? 480) % 60}m
            </Text>
          </View>
        </View>
      </View>

      {/* Sleep Quality */}
      <View style={styles.card}>
        <View style={styles.qualityHeader}>
          <Text style={styles.sectionLabel}>SLEEP QUALITY</Text>
          <View style={styles.optimalBadge}>
            <View style={styles.optimalDot} />
            <Text style={styles.optimalText}>OPTIMAL</Text>
          </View>
        </View>
        <Text style={styles.qualityScore}>
          {avgQuality} <Text style={styles.qualityOf}>/100</Text>
        </Text>
        {/* Quality bar segments */}
        <View style={styles.qualityBars}>
          {[0,1,2,3,4].map(i => (
            <View
              key={i}
              style={[styles.qualitySegment, i === 3 && styles.qualitySegmentActive]}
            />
          ))}
        </View>
      </View>

      {/* Sleep Sounds */}
      <View style={styles.card}>
        <View style={styles.soundsHeader}>
          <View>
            <Text style={styles.soundsTitle}>Sleep sounds</Text>
            <Text style={styles.soundsSub}>Ambient noise to help you drift off</Text>
          </View>
          <TouchableOpacity><Text style={styles.seeAll}>See all</Text></TouchableOpacity>
        </View>
        <View style={styles.soundsRow}>
          {SOUNDS.map(s => {
            const isActive = schedule.sleepSound === s.label;
            return (
              <TouchableOpacity 
                key={s.id} 
                style={[styles.soundCard, isActive && styles.soundCardActive]}
                onPress={() => updateSchedule({ sleepSound: s.label })}
              >
                {isActive && <View style={styles.soundCheck}><Text style={styles.soundCheckText}>✓</Text></View>}
                <Text style={styles.soundIcon}>{s.icon}</Text>
                <Text style={styles.soundLabel}>{s.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
      <View style={{ height: 80 }} />
    </ScrollView>
  );

  // ── SLEEP LAB TAB (S2 — Scheduler) ──────────────────────────────────────
  const SleepLabTab = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      {/* Circular Sleep Goal */}
      <View style={styles.circleContainer}>
        <View style={styles.outerCircle}>
          <View style={styles.innerCircle}>
            <Text style={styles.circleLabel}>SLEEP GOAL</Text>
            <Text style={styles.circleTime}>7h 45m</Text>
            <View style={styles.circleTimesRow}>
              <View style={styles.circleTimeItem}>
                <Text style={styles.circleTimeIcon}>🌙</Text>
                <Text style={styles.circleTimeText}>{schedule.targetBedTime}</Text>
              </View>
              <View style={styles.circleDivider} />
              <View style={styles.circleTimeItem}>
                <Text style={styles.circleTimeIcon}>☀️</Text>
                <Text style={styles.circleTimeText}>{schedule.targetWakeTime}</Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Repeat Days */}
      <View style={styles.card}>
        <Text style={styles.sectionLabel}>REPEAT DAYS</Text>
        <View style={styles.daysRow}>
          {DAYS.map((d, i) => {
            const isActive = schedule.repeatDays.includes(FULL_DAYS[i]);
            return (
              <TouchableOpacity
                key={i}
                style={[styles.dayBtn, isActive && styles.dayBtnActive]}
                onPress={() => toggleDay(i)}>
                <Text style={[styles.dayText, isActive && styles.dayTextActive]}>{d}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Bedtime / Wake Up */}
      <View style={styles.timesCard}>
        <View style={styles.timeItem}>
          <Text style={styles.timeIcon}>🌙</Text>
          <Text style={styles.timeValue}>{schedule.targetBedTime}</Text>
          <Text style={styles.timeLabel}>BEDTIME</Text>
        </View>
        <View style={styles.timesDivider} />
        <View style={styles.timeItem}>
          <Text style={styles.timeIcon}>⏰</Text>
          <Text style={styles.timeValue}>{schedule.targetWakeTime}</Text>
          <Text style={styles.timeLabel}>WAKE UP</Text>
        </View>
      </View>

      {/* Settings */}
      <Text style={styles.settingsTitle}>Settings</Text>
      <View style={styles.card}>
        <View style={styles.settingRow}>
          <View style={styles.settingIconBox}>
            <Text style={styles.settingIcon}>🔔</Text>
          </View>
          <View style={styles.settingInfo}>
            <Text style={styles.settingName}>Remind me to sleep</Text>
            <Text style={styles.settingSub}>30 min before bedtime</Text>
          </View>
          <Switch
            value={schedule.reminderEnabled}
            onValueChange={(val) => updateSchedule({ reminderEnabled: val })}
            trackColor={{ true: COLORS.primary }}
            thumbColor={COLORS.white}
          />
        </View>
      </View>
      <View style={styles.card}>
        <View style={styles.settingRow}>
          <View style={styles.settingIconBox}>
            <Text style={styles.settingIcon}>📳</Text>
          </View>
          <Text style={styles.settingName}>Wake up vibration</Text>
        </View>
        <View style={styles.vibrationRow}>
          {['Soft', 'Moderate', 'Strong'].map(v => (
            <TouchableOpacity
              key={v}
              style={[styles.vibBtn, schedule.vibrationStrength === v && styles.vibBtnActive]}
              onPress={() => updateSchedule({ vibrationStrength: v })}>
              <Text style={[styles.vibText, schedule.vibrationStrength === v && styles.vibTextActive]}>{v}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      <View style={{ height: 80 }} />
    </ScrollView>
  );

  // ── ANALYSIS TAB (S1 — Charts) ───────────────────────────────────────────
  const AnalysisTab = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <Text style={styles.pageTitle}>Sleep Analysis</Text>

      <View style={styles.periodTabs}>
        {PERIODS.map(p => (
          <TouchableOpacity
            key={p}
            style={[styles.periodTab, period === p && styles.activePeriodTab]}
            onPress={() => setPeriod(p)}>
            <Text style={[styles.periodTabText, period === p && styles.activePeriodTabText]}>{p}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Bar Chart */}
      <View style={styles.card}>
        <View style={styles.chartHeader}>
          <Text style={styles.cardTitle}>Sleep Duration</Text>
          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#A7F3D0' }]} />
              <Text style={styles.legendText}>Light</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: COLORS.primary }]} />
              <Text style={styles.legendText}>Deep</Text>
            </View>
          </View>
        </View>
        <View style={styles.chart}>
          <View style={styles.yAxis}>
            {['10h','8h','6h','4h','2h'].map(l => (
              <Text key={l} style={styles.yLabel}>{l}</Text>
            ))}
          </View>
          <View style={{ flex: 1 }}>
            <View style={styles.targetLineBox}>
              <Text style={styles.targetLabel}>Target: 8h</Text>
            </View>
            <View style={styles.bars}>
              {(analysis?.chartData || []).map((data, i) => {
                const totalH = data.duration / 60;
                const lightH = data.lightSleep / 60;
                const deepH  = data.deepSleep / 60;
                return (
                  <View key={i} style={styles.barGroup}>
                    <View style={styles.barWrapper}>
                      <View style={[styles.barLight, { height: `${Math.min((totalH/10)*100, 100)}%` }]} />
                      <View style={[styles.barDark,  { height: `${Math.min((deepH/10)*100, 100)}%` }]} />
                    </View>
                    <Text style={styles.barLabel}>{data.day}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>
      </View>

      {/* Avg Sleep */}
      <View style={styles.card}>
        <Text style={styles.sectionLabel}>⏱ AVERAGE SLEEP</Text>
        <View style={styles.avgRow}>
          <Text style={styles.avgNum}>{Math.floor(avgHours)}</Text>
          <Text style={styles.avgUnit}>h </Text>
          <Text style={styles.avgNum}>{Math.round((avgHours%1)*60)}</Text>
          <Text style={styles.avgUnit}>m</Text>
        </View>
        {analysis?.durationChange !== null && analysis?.durationChange !== undefined && (
          <Text style={styles.avgGain}>
            {analysis.durationChange > 0 ? '↗ +' : '↘ '}
            {analysis.durationChange}m from last period
          </Text>
        )}
      </View>

      {/* Quality */}
      <View style={styles.card}>
        <Text style={styles.sectionLabel}>☆ QUALITY</Text>
        <View style={styles.qualityCircleLarge}>
          <Text style={styles.qualityScoreLarge}>{avgQuality}</Text>
          <Text style={styles.qualityOf}>/100</Text>
        </View>
        {analysis?.qualityLabel && (
          <View style={styles.excellentBadge}>
            <Text style={styles.excellentText}>{analysis.qualityLabel}</Text>
          </View>
        )}
      </View>

      {/* Consistency */}
      <View style={styles.card}>
        <Text style={styles.sectionLabel}>↻ CONSISTENCY</Text>
        <Text style={styles.consistencyPct}>{analysis?.consistency ?? 0}%</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${analysis?.consistency ?? 0}%` }]} />
        </View>
        <Text style={styles.consistencySub}>Bedtime variance within 30m</Text>
      </View>
      <View style={{ height: 80 }} />
    </ScrollView>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.background }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={[styles.backBtn, { color: colors.text }]}>←</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.primary }]}>
          {activeTab === 'Analysis' ? 'Sleep Analysis' : activeTab === 'Sleep Lab' ? 'Sleep Lab' : 'Sleep'}
        </Text>
        <TouchableOpacity style={[styles.iconBtn, { backgroundColor: colors.card }]}>
          <Text>🔔</Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      <View style={{ flex: 1, paddingHorizontal: 20 }}>
        {activeTab === 'Home'      && <HomeTab />}
        {activeTab === 'Sleep Lab' && <SleepLabTab />}
        {activeTab === 'Analysis'  && <AnalysisTab />}
      </View>

      {/* Bottom Tabs */}
      <View style={[styles.bottomTabs, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        {
          [
            { id: 'Home',      icon: '🏠' },
            { id: 'Sleep Lab', icon: '🌙' },
            { id: 'Analysis',  icon: '📈' },
          ].map(tab => (
            <TouchableOpacity
              key={tab.id}
              style={[styles.bottomTab, activeTab === tab.id && styles.activeBottomTab]}
              onPress={() => setActiveTab(tab.id)}>
              <Text style={styles.bottomTabIcon}>{tab.icon}</Text>
              <Text style={[styles.bottomTabText, activeTab === tab.id && styles.activeTabText, { color: activeTab === tab.id ? colors.primary : colors.textLight }]}>
                {tab.id}
              </Text>
            </TouchableOpacity>
          ))
        }
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: '#F0FAF9' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 50, paddingBottom: 8,
  },
  backBtn:      { fontSize: 24, color: COLORS.text },
  headerTitle:  { fontSize: 17, fontWeight: '700', color: COLORS.primary },
  iconBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: COLORS.white,
    justifyContent: 'center', alignItems: 'center',
  },
  card: {
    backgroundColor: COLORS.white, borderRadius: 20,
    marginBottom: 14, padding: 18,
  },
  sectionLabel: { fontSize: 11, color: COLORS.primary, fontWeight: '700', marginBottom: 10, letterSpacing: 0.5 },

  // AI Card
  aiCard: {
    backgroundColor: COLORS.white, borderRadius: 20,
    marginBottom: 14, padding: 20,
  },
  aiHeader:    { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 },
  aiIcon:      { fontSize: 16, color: COLORS.primary },
  aiLabel:     { fontSize: 11, fontWeight: '700', color: COLORS.primary, letterSpacing: 0.5 },
  aiText:      { fontSize: 18, color: COLORS.text, lineHeight: 26, marginBottom: 16 },
  aiHighlight: { color: COLORS.primary, fontWeight: '700' },
  aiBtn: {
    backgroundColor: COLORS.primaryDark, borderRadius: 20,
    paddingHorizontal: 20, paddingVertical: 10, alignSelf: 'flex-start',
  },
  aiBtnText:   { color: COLORS.white, fontWeight: '700', fontSize: 13 },

  // Goal
  goalRow:     { flexDirection: 'row', alignItems: 'center', gap: 16 },
  goalCircle: {
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: COLORS.background,
    justifyContent: 'center', alignItems: 'center',
  },
  goalPct:     { fontSize: 16, fontWeight: '800', color: COLORS.text },
  goalTime:    { fontSize: 28, fontWeight: '900', color: COLORS.text },
  goalTarget:  { fontSize: 13, color: COLORS.textLight },

  // Quality
  qualityHeader:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  optimalBadge:    { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#ECFDF5', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  optimalDot:      { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.primary },
  optimalText:     { fontSize: 10, color: COLORS.primary, fontWeight: '700' },
  qualityScore:    { fontSize: 36, fontWeight: '900', color: COLORS.text, marginBottom: 10 },
  qualityOf:       { fontSize: 16, color: COLORS.textLight, fontWeight: '400' },
  qualityBars:     { flexDirection: 'row', gap: 6 },
  qualitySegment:  { flex: 1, height: 8, backgroundColor: COLORS.border, borderRadius: 4 },
  qualitySegmentActive: { backgroundColor: COLORS.primary },

  // Sounds
  soundsHeader:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  soundsTitle:   { fontSize: 16, fontWeight: '700', color: COLORS.text },
  soundsSub:     { fontSize: 12, color: COLORS.textLight },
  seeAll:        { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  soundsRow:     { flexDirection: 'row', gap: 10 },
  soundCard: {
    flex: 1, alignItems: 'center', padding: 12,
    backgroundColor: COLORS.background, borderRadius: 14,
    position: 'relative',
  },
  soundCardActive: { borderWidth: 2, borderColor: COLORS.primary },
  soundCheck: {
    position: 'absolute', top: 6, right: 6,
    width: 18, height: 18, borderRadius: 9,
    backgroundColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center',
  },
  soundCheckText: { color: COLORS.white, fontSize: 10, fontWeight: '700' },
  soundIcon:     { fontSize: 24, marginBottom: 4 },
  soundLabel:    { fontSize: 11, color: COLORS.text, fontWeight: '600', textAlign: 'center' },

  // Circle (Sleep Lab)
  circleContainer: { alignItems: 'center', paddingVertical: 20 },
  outerCircle: {
    width: 220, height: 220, borderRadius: 110,
    backgroundColor: '#D1FAE5',
    justifyContent: 'center', alignItems: 'center',
  },
  innerCircle: {
    width: 180, height: 180, borderRadius: 90,
    backgroundColor: COLORS.white,
    justifyContent: 'center', alignItems: 'center',
  },
  circleLabel:     { fontSize: 10, color: COLORS.textLight, fontWeight: '700', letterSpacing: 1 },
  circleTime:      { fontSize: 32, fontWeight: '900', color: COLORS.primary, marginVertical: 4 },
  circleTimesRow:  { flexDirection: 'row', alignItems: 'center', gap: 8 },
  circleTimeItem:  { alignItems: 'center' },
  circleTimeIcon:  { fontSize: 14 },
  circleTimeText:  { fontSize: 11, color: COLORS.textLight, fontWeight: '600' },
  circleDivider:   { width: 1, height: 24, backgroundColor: COLORS.border },

  // Days
  daysRow:   { flexDirection: 'row', justifyContent: 'space-between' },
  dayBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: COLORS.background,
    justifyContent: 'center', alignItems: 'center',
  },
  dayBtnActive:  { backgroundColor: COLORS.primary },
  dayText:       { fontSize: 13, fontWeight: '700', color: COLORS.textLight },
  dayTextActive: { color: COLORS.white },

  // Times Card
  timesCard: {
    backgroundColor: COLORS.white, borderRadius: 20,
    marginBottom: 14, padding: 20,
    flexDirection: 'row', alignItems: 'center',
  },
  timeItem:   { flex: 1, alignItems: 'center' },
  timeIcon:   { fontSize: 22, marginBottom: 4 },
  timeValue:  { fontSize: 22, fontWeight: '800', color: COLORS.text },
  timeLabel:  { fontSize: 10, color: COLORS.textLight, fontWeight: '700', letterSpacing: 0.5 },
  timesDivider: { width: 1, height: 50, backgroundColor: COLORS.border },

  // Settings
  settingsTitle:  { fontSize: 18, fontWeight: '800', color: COLORS.text, marginBottom: 10 },
  settingRow:     { flexDirection: 'row', alignItems: 'center' },
  settingIconBox: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: COLORS.background,
    justifyContent: 'center', alignItems: 'center', marginRight: 12,
  },
  settingIcon:    { fontSize: 18 },
  settingInfo:    { flex: 1 },
  settingName:    { fontSize: 14, fontWeight: '700', color: COLORS.text },
  settingSub:     { fontSize: 12, color: COLORS.textLight },
  vibrationRow:   { flexDirection: 'row', gap: 8, marginTop: 12 },
  vibBtn: {
    paddingHorizontal: 16, paddingVertical: 8,
    backgroundColor: COLORS.background, borderRadius: 20,
  },
  vibBtnActive:   { borderWidth: 1.5, borderColor: COLORS.primary },
  vibText:        { fontSize: 13, color: COLORS.textLight },
  vibTextActive:  { color: COLORS.primary, fontWeight: '700' },

  // Analysis Tab
  pageTitle:    { fontSize: 28, fontWeight: '900', color: COLORS.primary, marginBottom: 14 },
  periodTabs: {
    flexDirection: 'row', marginBottom: 14,
    backgroundColor: COLORS.white, borderRadius: 20, padding: 4,
  },
  periodTab:        { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 16 },
  activePeriodTab:  { backgroundColor: COLORS.primary },
  periodTabText:    { fontSize: 13, color: COLORS.textLight, fontWeight: '600' },
  activePeriodTabText: { color: COLORS.white },
  chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  cardTitle:   { fontSize: 16, fontWeight: '700', color: COLORS.primary },
  legend:      { flexDirection: 'row', gap: 12 },
  legendItem:  { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot:   { width: 8, height: 8, borderRadius: 4 },
  legendText:  { fontSize: 11, color: COLORS.textLight },
  chart:       { flexDirection: 'row', height: 140 },
  yAxis:       { justifyContent: 'space-between', paddingRight: 6, paddingBottom: 20 },
  yLabel:      { fontSize: 9, color: COLORS.textLight },
  targetLineBox: { position: 'absolute', top: '10%', right: 0 },
  targetLabel:   { fontSize: 9, color: COLORS.primary },
  bars:        { flexDirection: 'row', alignItems: 'flex-end', height: '100%', paddingBottom: 20 },
  barGroup:    { flex: 1, alignItems: 'center', height: '100%', justifyContent: 'flex-end' },
  barWrapper:  { width: 16, height: '85%', justifyContent: 'flex-end', position: 'relative' },
  barLight:    { width: '100%', backgroundColor: '#A7F3D0', borderRadius: 4, position: 'absolute', bottom: 0 },
  barDark:     { width: '100%', backgroundColor: COLORS.primary, borderRadius: 4, position: 'absolute', bottom: 0 },
  barLabel:    { fontSize: 9, color: COLORS.textLight, marginTop: 4 },
  avgRow:      { flexDirection: 'row', alignItems: 'baseline', marginBottom: 4 },
  avgNum:      { fontSize: 40, fontWeight: '900', color: COLORS.text },
  avgUnit:     { fontSize: 18, color: COLORS.textLight, fontWeight: '600' },
  avgGain:     { fontSize: 13, color: COLORS.success },
  qualityCircleLarge: {
    width: 90, height: 90, borderRadius: 45,
    borderWidth: 6, borderColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center',
    alignSelf: 'center', marginVertical: 10,
  },
  qualityScoreLarge: { fontSize: 28, fontWeight: '900', color: COLORS.text },
  excellentBadge: {
    alignSelf: 'center', backgroundColor: COLORS.background,
    borderRadius: 20, paddingHorizontal: 16, paddingVertical: 4,
  },
  excellentText:  { fontSize: 13, color: COLORS.text, fontWeight: '600' },
  consistencyPct: { fontSize: 36, fontWeight: '900', color: COLORS.text, marginBottom: 8 },
  progressBar:    { height: 6, backgroundColor: COLORS.border, borderRadius: 3, marginBottom: 6 },
  progressFill:   { height: 6, backgroundColor: COLORS.primary, borderRadius: 3 },
  consistencySub: { fontSize: 12, color: COLORS.textLight },

  // Bottom Tabs
  bottomTabs: {
    flexDirection: 'row', backgroundColor: COLORS.white,
    paddingVertical: 10, paddingHorizontal: 20,
    borderTopWidth: 1, borderTopColor: COLORS.border,
  },
  bottomTab:       { flex: 1, alignItems: 'center' },
  activeBottomTab: { opacity: 1 },
  bottomTabIcon:   { fontSize: 18, marginBottom: 2 },
  bottomTabText:   { fontSize: 10, color: COLORS.textLight, fontWeight: '600' },
  activeTabText:   { color: COLORS.primary, fontWeight: '700' },
});

export default SleepScreen;