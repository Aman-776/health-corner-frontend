import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../utils/colors';
import Icon from './Icon';

export function MockupScreen({ children, style, edges = ['top'] }) {
  return (
    <LinearGradient colors={['#F3FAFF', '#DDF7FB', '#BCF4E8']} style={styles.gradient}>
      <SafeAreaView edges={edges} style={[styles.safe, style]}>
        {children}
      </SafeAreaView>
    </LinearGradient>
  );
}

export function MockupHeader({ title, navigation, right = true, back = false, color = COLORS.secondary }) {
  return (
    <View style={styles.header}>
      {back ? (
        <TouchableOpacity style={styles.iconButton} onPress={() => navigation?.goBack()}>
          <Icon name="back" size={28} color={COLORS.text} />
        </TouchableOpacity>
      ) : (
        <Text style={[styles.title, { color }]}>{title}</Text>
      )}
      {back && <Text style={styles.centerTitle}>{title}</Text>}
      {right && (
        <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.headerIcon}><Icon name="moon" size={22} color="#1D2D5D" /></TouchableOpacity>
          <TouchableOpacity style={styles.headerIcon}><Icon name="bell" size={22} color="#1D2D5D" /></TouchableOpacity>
          <TouchableOpacity style={styles.headerIcon} onPress={() => navigation?.navigate('Messages')}>
            <Icon name="chat" size={24} color={COLORS.text} />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

export function SoftCard({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function ChatFab({ navigation, bottom = 88 }) {
  return (
    <TouchableOpacity style={[styles.chatFab, { bottom }]} onPress={() => navigation?.navigate('AIChat')}>
      <Icon name="bot" size={24} color="#fff" />
      <Text style={styles.chatText}>CHAT</Text>
    </TouchableOpacity>
  );
}

export function Pill({ children, active, style }) {
  return (
    <View style={[styles.pill, active && styles.pillActive, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safe: { flex: 1 },
  header: { minHeight: 78, paddingHorizontal: 28, paddingTop: 10, paddingBottom: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 31, lineHeight: 36, fontWeight: '900' },
  centerTitle: { position: 'absolute', left: 82, right: 82, textAlign: 'center', fontSize: 18, fontWeight: '900', color: COLORS.text },
  iconButton: { width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(255,255,255,0.82)', alignItems: 'center', justifyContent: 'center' },
  headerIcons: { flexDirection: 'row', alignItems: 'center', gap: 15 },
  headerIcon: { minWidth: 24, alignItems: 'center' },
  card: { backgroundColor: 'rgba(255,255,255,0.88)', borderRadius: 24, shadowColor: '#6AAFB4', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.13, shadowRadius: 20, elevation: 5 },
  chatFab: { position: 'absolute', right: 24, width: 58, height: 58, borderRadius: 18, backgroundColor: '#12A8E8', alignItems: 'center', justifyContent: 'center', shadowColor: '#008AD1', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.28, shadowRadius: 16, elevation: 8 },
  chatText: { color: '#fff', fontSize: 9, fontWeight: '900', marginTop: 1 },
  pill: { backgroundColor: '#fff', borderRadius: 24, paddingHorizontal: 16, paddingVertical: 10 },
  pillActive: { backgroundColor: COLORS.primary },
});
