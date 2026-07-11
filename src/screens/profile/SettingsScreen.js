import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Modal, TextInput, Alert } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import Icon from '../../components/Icon';
import { MockupHeader, MockupScreen, SoftCard } from '../../components/MockupPrimitives';
import { COLORS } from '../../utils/colors';
import { useTheme } from '../../context/ThemeContext';
import API from '../../services/api';

export default function SettingsScreen({ navigation }) {
  const { logout } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const [activityFeed, setActivityFeed] = useState(true);
  const [aiTips, setAiTips] = useState(true);

  const [profile, setProfile] = useState({ height: 175, weight: 70, dailyStepGoal: 8000, dailyWaterGoal: 2.5, dailyCalorieGoal: 2200, dailySleepGoal: 8 });
  const [modalVisible, setModalVisible] = useState(false);
  const [editField, setEditField] = useState('');
  const [editValue, setEditValue] = useState('');
  const [editLabel, setEditLabel] = useState('');

  useEffect(() => {
    API.get('/users/profile').then(res => {
      if(res.data) setProfile(prev => ({ ...prev, ...res.data }));
    }).catch(() => {});
  }, []);

  const openEdit = (field, label, value) => {
    setEditField(field);
    setEditLabel(label);
    setEditValue(String(value || ''));
    setModalVisible(true);
  };

  const handleSave = async () => {
    try {
      const parsedValue = parseFloat(editValue);
      await API.put('/users/profile', { [editField]: parsedValue });
      setProfile(prev => ({ ...prev, [editField]: parsedValue }));
      setModalVisible(false);
    } catch (err) {
      Alert.alert('Error', 'Failed to update profile');
    }
  };

  return (
    <MockupScreen>
      <MockupHeader title="Settings" navigation={navigation} color="#0B8C79" back={true} right={false} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Section title="HEALTH & WELLNESS">
          <SoftCard style={styles.group}>
            <TouchableOpacity onPress={() => openEdit('height', 'Height (cm)', profile.height)}>
              <InfoRow title="Height" value={`${profile.height || '--'} cm`} action="Edit" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => openEdit('weight', 'Weight (kg)', profile.weight)}>
              <InfoRow title="Weight" value={`${profile.weight || '--'} kg`} action="Edit" />
            </TouchableOpacity>
            <InfoRow title="Wellness context" value="None" action="Add" last />
          </SoftCard>
        </Section>

        <Section title="DAILY GOALS">
          <TouchableOpacity onPress={() => openEdit('dailyStepGoal', 'Steps', profile.dailyStepGoal)}>
            <GoalRow icon="steps" tint="#2BC6B8" title="Steps" value={profile.dailyStepGoal?.toLocaleString()} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => openEdit('dailyWaterGoal', 'Water (L)', profile.dailyWaterGoal)}>
            <GoalRow icon="water" tint="#31B9E8" title="Water" value={`${profile.dailyWaterGoal} L`} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => openEdit('dailyCalorieGoal', 'Calories', profile.dailyCalorieGoal)}>
            <GoalRow icon="fire" tint="#FF6148" title="Calories" value={`${profile.dailyCalorieGoal} kcal`} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => openEdit('dailySleepGoal', 'Sleep (hours)', profile.dailySleepGoal)}>
            <GoalRow icon="sleep" tint="#6E70D8" title="Sleep" value={`${profile.dailySleepGoal} hours`} />
          </TouchableOpacity>
        </Section>

        <Section title="PREFERENCES">
          <SoftCard style={styles.group}>
            <ToggleRow title="Dark Mode" value={isDarkMode} onValueChange={toggleTheme} />
            <InfoRow title="Language" value="English" action="Change" />
            <InfoRow title="Notifications" value="On" action="Manage" />
            <InfoRow title="Sound" value="Chimes" action="Change" last />
          </SoftCard>
        </Section>

        <Section title="PRIVACY & DATA">
          <SoftCard style={styles.group}>
            <InfoRow title="Profile visibility" action="Everyone" />
            <ToggleRow title="Show activity in feed" value={activityFeed} onValueChange={setActivityFeed} />
            <InfoRow title="Who can message me" action="Everyone" />
            <ToggleRow title="Share data for AI tips" value={aiTips} onValueChange={setAiTips} last />
          </SoftCard>
        </Section>

        <Section title="ABOUT">
          <SoftCard style={styles.group}>
            <ArrowRow title="Privacy Policy" />
            <ArrowRow title="Terms of Service" />
            <InfoRow title="App version" action="1.0.0 build 42" muted last />
          </SoftCard>
        </Section>

        <Section title="ACCOUNT">
          <SoftCard style={styles.group}>
            <ArrowRow title="Change Password" icon="lock" />
            <TouchableOpacity style={styles.accountRow} onPress={logout}>
              <Icon name="logout" size={18} color="#667085" />
              <Text style={styles.accountText}>Logout</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.accountRow, styles.lastRow]}>
              <Icon name="delete" size={18} color={COLORS.error} />
              <Text style={[styles.accountText, { color: COLORS.error }]}>Delete Account</Text>
            </TouchableOpacity>
          </SoftCard>
        </Section>
      </ScrollView>

      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit {editLabel}</Text>
            <TextInput
              style={styles.modalInput}
              value={editValue}
              onChangeText={setEditValue}
              keyboardType="numeric"
              autoFocus
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalBtn} onPress={() => setModalVisible(false)}>
                <Text style={styles.modalBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, styles.modalBtnPrimary]} onPress={handleSave}>
                <Text style={[styles.modalBtnText, { color: '#fff' }]}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </MockupScreen>
  );
}

function Section({ title, children }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function InfoRow({ title, value, action, last, muted }) {
  return (
    <View style={[styles.infoRow, last && styles.lastRow]}>
      <View>
        <Text style={[styles.infoTitle, muted && styles.muted]}>{title}</Text>
        {value ? <Text style={[styles.infoValue, muted && styles.muted]}>{value}</Text> : null}
      </View>
      {action ? <Text style={[styles.actionText, muted && styles.muted]}>{action}</Text> : null}
    </View>
  );
}

function GoalRow({ icon, tint, title, value }) {
  return (
    <SoftCard style={styles.goalRow}>
      <View style={[styles.goalIcon, { backgroundColor: `${tint}22` }]}>
        <Icon name={icon} size={22} color={tint} />
      </View>
      <View style={styles.goalText}>
        <Text style={styles.infoTitle}>{title}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
      <Text style={styles.adjust}>ADJUST</Text>
    </SoftCard>
  );
}

function ToggleRow({ title, value, onValueChange, last }) {
  return (
    <View style={[styles.infoRow, last && styles.lastRow]}>
      <Text style={styles.infoTitle}>{title}</Text>
      <Switch value={value} onValueChange={onValueChange} trackColor={{ true: COLORS.primary, false: '#D9E2EA' }} thumbColor="#fff" />
    </View>
  );
}

function ArrowRow({ title, icon }) {
  return (
    <TouchableOpacity style={styles.accountRow}>
      {icon && <Icon name={icon} size={18} color="#0B8C79" />}
      <Text style={[styles.accountText, !icon && { marginLeft: 0 }]}>{title}</Text>
      <Icon name="chevron-right" size={18} color="#B3C0C9" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 28, paddingBottom: 48 },
  section: { marginTop: 18 },
  sectionTitle: { color: '#0B8C79', fontSize: 12, fontWeight: '900', letterSpacing: 1, marginLeft: 10, marginBottom: 10 },
  group: { overflow: 'hidden', borderRadius: 24 },
  infoRow: { minHeight: 78, paddingHorizontal: 24, paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: '#E7F0F1', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  lastRow: { borderBottomWidth: 0 },
  infoTitle: { color: '#667085', fontSize: 14, fontWeight: '700' },
  infoValue: { color: COLORS.text, fontSize: 14, fontWeight: '600', marginTop: 2 },
  actionText: { color: '#0B8C79', fontSize: 13, fontWeight: '800' },
  muted: { color: '#C0CBD0' },
  goalRow: { minHeight: 82, borderRadius: 24, paddingHorizontal: 22, marginBottom: 12, flexDirection: 'row', alignItems: 'center' },
  goalIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  goalText: { flex: 1 },
  adjust: { color: '#0B8C79', fontSize: 13, fontWeight: '900' },
  accountRow: { minHeight: 64, paddingHorizontal: 24, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#E7F0F1' },
  accountText: { flex: 1, marginLeft: 12, color: COLORS.text, fontSize: 14, fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', borderRadius: 24, padding: 24 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: 16 },
  modalInput: { borderWidth: 1, borderColor: '#EDF1F3', borderRadius: 12, padding: 16, fontSize: 18, color: COLORS.text, marginBottom: 20, backgroundColor: '#F8FAF9' },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
  modalBtn: { paddingVertical: 12, paddingHorizontal: 20, borderRadius: 12, backgroundColor: '#EDF1F3' },
  modalBtnPrimary: { backgroundColor: COLORS.primary },
  modalBtnText: { fontSize: 16, fontWeight: '700', color: COLORS.textLight },
});
