import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import Icon from '../../components/Icon';
import { ChatFab } from '../../components/MockupPrimitives';

const navItems = ['System Overview', 'User Management', 'Moderation', 'Health Analytics', 'System Status'];
const modules = [
  { label: 'Activity Tracking', desc: 'Step counts and workout logs', enabled: true, icon: 'run' },
  { label: 'Nutrition Log', desc: 'Calorie and macro tracking', enabled: true, icon: 'silverware-fork-knife' },
  { label: 'Beta Features', desc: 'Experimental UI updates', enabled: false, icon: 'flask-outline' },
];
const activeRows = [
  { user: '@user129', snippet: 'Question regar...', module: 'Nutrition' },
  { user: '@healthnut', snippet: 'My sleep track...', module: 'Sleep' },
];

export default function AdminScreen({ navigation }) {
  const { colors } = useTheme();
  const [enabled, setEnabled] = useState({ activity: true, nutrition: true, beta: false });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#EEF8F4' }]} edges={['top']}>
      <View style={styles.topBar}>
        <View style={styles.adminBrand}>
          <View style={styles.avatar}><Icon name="account-outline" size={20} color="#fff" /></View>
          <Text style={styles.brandText}>Health Corner Admin</Text>
        </View>
        <Icon name="bell" size={22} color="#0C6D66" />
      </View>

      <View style={styles.body}>
        <View style={styles.sideNav}>
          {navItems.map((item, index) => (
            <TouchableOpacity key={item} style={[styles.navItem, index === 0 && styles.navActive]}>
              <Icon name={index === 0 ? 'chart-bar' : index === 1 ? 'account-group-outline' : index === 2 ? 'gavel' : index === 3 ? 'chart-line' : 'cloud-check-outline'} size={18} color={index === 0 ? '#0B7D73' : '#1E2A34'} />
              <Text style={[styles.navText, index === 0 && styles.navTextActive]}>{item.toUpperCase()}</Text>
            </TouchableOpacity>
          ))}
          <View style={styles.sideFooter}>
            <View style={styles.sideAvatar}><Icon name="account-outline" size={18} color="#fff" /></View>
            <View>
              <Text style={styles.sideFooterTitle}>Health Corner Admin</Text>
              <Text style={styles.sideFooterSub}>System Management • V1.2.0</Text>
            </View>
          </View>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <View style={styles.metricsRow}>
            <MetricCard title="Total Registered Accounts" value="124,592" delta="+12%" />
            <MetricCard title="Active Alerts" value="3" delta="Requires Attention" red />
            <MetricCard title="System Health" value="99.9%" delta="Stable" />
          </View>

          <View style={styles.gridRow}>
            <SoftBlock title="Monthly Active Users" subtitle="Last 30 Days">
              <View style={styles.chartWrap}>
                <View style={styles.axisLabels}>
                  {['100k', '75k', '50k', '25k'].map(v => <Text key={v} style={styles.axisText}>{v}</Text>)}
                </View>
                <View style={styles.fakeChart}>
                  <View style={[styles.chartPoint, { left: '0%', top: '72%' }]} />
                  <View style={[styles.chartPoint, { left: '20%', top: '48%' }]} />
                  <View style={[styles.chartPoint, { left: '40%', top: '42%' }]} />
                  <View style={[styles.chartPoint, { left: '60%', top: '22%' }]} />
                  <View style={[styles.chartPoint, { left: '80%', top: '35%' }]} />
                  <View style={[styles.chartPoint, { left: '100%', top: '16%' }]} />
                </View>
              </View>
            </SoftBlock>

            <SoftBlock title="Top Modules">
              {[
                ['Activity', '45%', '72%'],
                ['Women\'s Health', '28%', '46%'],
                ['Nutrition', '15%', '30%'],
                ['Sleep', '12%', '18%'],
              ].map(([label, pct, width]) => (
                <View key={label} style={styles.moduleRow}>
                  <Text style={styles.moduleLabel}>{label}</Text>
                  <Text style={styles.modulePct}>{pct}</Text>
                  <View style={styles.moduleTrack}><View style={[styles.moduleFill, { width }]} /></View>
                </View>
              ))}
            </SoftBlock>
          </View>

          <View style={styles.gridRow}>
            <SoftBlock title="Recent Posts for Review" action="View All">
              <View style={styles.tableHead}>
                <Text style={styles.th}>User</Text>
                <Text style={styles.th}>Content Snippet</Text>
                <Text style={styles.th}>Module</Text>
                <Text style={styles.th}>Action</Text>
              </View>
              {activeRows.map(row => (
                <View key={row.user} style={styles.tableRow}>
                  <View style={styles.userCol}>
                    <View style={styles.smallAvatar}><Icon name="account-outline" size={14} color="#0B7D73" /></View>
                    <Text style={styles.userText}>{row.user}</Text>
                  </View>
                  <Text style={styles.snippet}>{row.snippet}</Text>
                  <Badge label={row.module} />
                  <View style={styles.actionCol}>
                    <Icon name="check" size={20} color="#0B7D73" />
                    <Icon name="close" size={20} color="#F9B5B0" />
                  </View>
                </View>
              ))}
            </SoftBlock>

            <SoftBlock title="Module Control">
              <Text style={styles.controlSub}>Enable or disable core features across the platform.</Text>
              {modules.map((mod, idx) => (
                <View key={mod.label} style={[styles.controlRow, idx === modules.length - 1 && styles.controlRowLast]}>
                  <View style={styles.controlLeft}>
                    <Icon name={mod.icon} size={18} color={idx === 2 ? '#AAB4B8' : '#0B7D73'} />
                    <View>
                      <Text style={[styles.controlTitle, idx === 2 && styles.muted]}>{mod.label}</Text>
                      <Text style={styles.controlDesc}>{mod.desc}</Text>
                    </View>
                  </View>
                  <Switch value={mod.enabled} onValueChange={() => {}} trackColor={{ true: '#0B7D73', false: '#D6DEDB' }} thumbColor="#fff" />
                </View>
              ))}
            </SoftBlock>
          </View>
        </ScrollView>
      </View>
      <ChatFab navigation={navigation} bottom={20} />
    </SafeAreaView>
  );
}

function MetricCard({ title, value, delta, red }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricTitle}>{title}</Text>
      <Text style={[styles.metricValue, red && styles.metricValueRed]}>{value}</Text>
      <Text style={[styles.metricDelta, red && styles.metricDeltaRed]}>{delta}</Text>
    </View>
  );
}

function SoftBlock({ title, children, action, subtitle }) {
  return (
    <View style={styles.block}>
      <View style={styles.blockHeader}>
        <Text style={styles.blockTitle}>{title}</Text>
        {action ? <Text style={styles.blockAction}>{action}</Text> : subtitle ? <Text style={styles.blockSubtitle}>{subtitle}</Text> : null}
      </View>
      {children}
    </View>
  );
}

function Badge({ label }) {
  return <View style={styles.badge}><Text style={styles.badgeText}>{label}</Text></View>;
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: { height: 74, paddingHorizontal: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#F4FBF8' },
  adminBrand: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#0B7D73', alignItems: 'center', justifyContent: 'center' },
  brandText: { fontSize: 20, fontWeight: '900', color: '#0B7D73' },
  body: { flex: 1, flexDirection: 'row' },
  sideNav: { width: 226, backgroundColor: '#F4FBF8', paddingTop: 36, paddingHorizontal: 16, justifyContent: 'space-between' },
  navItem: { height: 58, borderRadius: 20, flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, marginBottom: 14 },
  navActive: { backgroundColor: '#1DC0B1' },
  navText: { fontSize: 12, fontWeight: '900', color: '#1C2832', letterSpacing: 1 },
  navTextActive: { color: '#053E39' },
  sideFooter: { marginBottom: 18, flexDirection: 'row', alignItems: 'center', gap: 10 },
  sideAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#0B7D73', alignItems: 'center', justifyContent: 'center' },
  sideFooterTitle: { fontSize: 13, fontWeight: '900', color: '#0B7D73' },
  sideFooterSub: { fontSize: 11, color: '#2A363F', fontWeight: '600' },
  scrollContent: { padding: 22, paddingBottom: 120 },
  metricsRow: { flexDirection: 'row', gap: 18, marginBottom: 30 },
  metric: { flex: 1, height: 168, borderRadius: 32, backgroundColor: 'rgba(255,255,255,0.92)', padding: 22, justifyContent: 'space-between' },
  metricTitle: { fontSize: 19, color: '#1E2731', lineHeight: 25 },
  metricValue: { fontSize: 52, fontWeight: '900', color: '#0B7D73' },
  metricValueRed: { color: '#C62121' },
  metricDelta: { fontSize: 14, fontWeight: '800', color: '#0B7D73', alignSelf: 'flex-end' },
  metricDeltaRed: { color: '#1E2731' },
  gridRow: { flexDirection: 'row', gap: 18, marginBottom: 22 },
  block: { flex: 1, borderRadius: 32, backgroundColor: 'rgba(255,255,255,0.92)', padding: 22, minHeight: 370 },
  blockHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 16 },
  blockTitle: { fontSize: 26, fontWeight: '900', color: '#12181E' },
  blockAction: { fontSize: 13, color: '#0B7D73', fontWeight: '900' },
  blockSubtitle: { fontSize: 13, color: '#596770' },
  chartWrap: { flex: 1, flexDirection: 'row', marginTop: 18 },
  axisLabels: { justifyContent: 'space-between', paddingRight: 10, paddingVertical: 16 },
  axisText: { fontSize: 11, color: '#6E7C85' },
  fakeChart: { flex: 1, position: 'relative', borderTopWidth: 1, borderTopColor: '#DCE5E1', marginTop: 6 },
  chartPoint: { position: 'absolute', width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: '#0B7D73', backgroundColor: '#fff' },
  moduleRow: { marginBottom: 16 },
  moduleLabel: { fontSize: 13, fontWeight: '800', color: '#1C2832', marginBottom: 6 },
  modulePct: { position: 'absolute', right: 0, top: 0, color: '#0B7D73', fontWeight: '900' },
  moduleTrack: { height: 8, borderRadius: 4, backgroundColor: '#E5ECE9', overflow: 'hidden' },
  moduleFill: { height: '100%', backgroundColor: '#0B7D73', borderRadius: 4 },
  tableHead: { flexDirection: 'row', marginBottom: 14 },
  th: { flex: 1, fontSize: 13, color: '#1F2A35', fontWeight: '900' },
  tableRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 18 },
  userCol: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  smallAvatar: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#E3EEF7', alignItems: 'center', justifyContent: 'center' },
  userText: { color: '#17212B', fontWeight: '700' },
  snippet: { flex: 1, color: '#17212B' },
  badge: { backgroundColor: '#E8EFFA', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  badgeText: { color: '#506189', fontWeight: '700', fontSize: 12 },
  actionCol: { width: 52, flexDirection: 'row', justifyContent: 'space-between' },
  controlSub: { fontSize: 14, color: '#33414B', marginBottom: 14 },
  controlRow: { minHeight: 82, borderBottomWidth: 1, borderBottomColor: '#EDF1EE', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  controlRowLast: { borderBottomWidth: 0 },
  controlLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  controlTitle: { fontSize: 16, fontWeight: '900', color: '#1C2730' },
  controlDesc: { fontSize: 13, color: '#66747D' },
  muted: { color: '#73808A' },
});
