import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { COLORS } from '../../utils/colors';
import Icon from '../../components/Icon';
import { saveStepGoal, saveWaterGoal } from '../../utils/onboardingStorage';

export default function Welcome1Screen({ navigation }) {
  const [stepGoal, setStepGoal] = useState(8000);
  const [waterGoal, setWaterGoal] = useState(2500);
  const [loading, setLoading] = useState(false);

  const handleNext = async () => {
    setLoading(true);
    try {
      await saveStepGoal(stepGoal);
      await saveWaterGoal(waterGoal);
      navigation.navigate('Welcome2');
    } catch {
      Alert.alert('Error', 'Failed to save preferences');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.topRow}>
        <View style={styles.brandRow}>
          <Icon name="pluscircle" size={30} color="#0B7D73" />
          <Text style={styles.brand}>Health{'\n'}Corner</Text>
        </View>
        <View style={styles.progressWrap}>
          <View style={[styles.progressDot, styles.progressActive]} />
          <View style={styles.progressDot} />
          <View style={styles.progressDot} />
          <View style={styles.progressDot} />
        </View>
      </View>

      <Text style={styles.title}>Goals & Preferences</Text>
      <Text style={styles.description}>Set your daily targets to tailor your wellness experience.</Text>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>DAILY STEP GOAL</Text>
        <View style={styles.valueRow}>
          <Text style={styles.value}>{stepGoal.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</Text>
          <Text style={styles.unit}>steps</Text>
          <View style={styles.valueIcon}><Icon name="steps" size={24} color="#15BBAA" /></View>
        </View>
        <View style={styles.fakeSlider}><View style={styles.fakeSliderFill} /></View>
        <View style={styles.controlsRow}>
          <CircleButton icon="minus" onPress={() => setStepGoal(v => Math.max(2000, v - 500))} />
          <CircleButton icon="plus" onPress={() => setStepGoal(v => Math.min(20000, v + 500))} />
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>DAILY WATER GOAL</Text>
        <View style={styles.valueRow}>
          <Text style={styles.value}>{waterGoal}</Text>
          <Text style={styles.unit}>ml</Text>
          <View style={styles.valueIcon}><Icon name="water" size={24} color="#12A8E8" /></View>
        </View>
        <View style={[styles.fakeSlider, styles.waterSlider]}><View style={[styles.fakeSliderFill, styles.waterFill]} /></View>
        <View style={styles.controlsRow}>
          <CircleButton icon="minus" onPress={() => setWaterGoal(v => Math.max(1000, v - 250))} />
          <CircleButton icon="plus" onPress={() => setWaterGoal(v => Math.min(4000, v + 250))} />
        </View>
      </View>

      <TouchableOpacity style={styles.primaryButton} onPress={handleNext} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>Finish</Text>}
      </TouchableOpacity>

      <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate('Welcome2')}>
        <Text style={styles.secondaryText}>Skip</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function CircleButton({ icon, onPress }) {
  return (
    <TouchableOpacity style={styles.circleBtn} onPress={onPress}>
      <Icon name={icon} size={22} color="#0B7D73" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEF9F6' },
  content: { paddingHorizontal: 28, paddingTop: 58, paddingBottom: 34 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 36 },
  brandRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  brand: { color: '#086D66', fontSize: 26, lineHeight: 30, fontWeight: '900' },
  progressWrap: { flexDirection: 'row', gap: 8, paddingTop: 16, paddingRight: 2 },
  progressDot: { width: 36, height: 6, borderRadius: 3, backgroundColor: '#D5EAE7' },
  progressActive: { backgroundColor: '#0B7D73' },
  title: { fontSize: 34, fontWeight: '900', color: COLORS.text, marginBottom: 10 },
  description: { fontSize: 17, color: COLORS.textLight, lineHeight: 24, marginBottom: 34, maxWidth: 310 },
  card: { backgroundColor: '#fff', borderRadius: 30, padding: 22, marginBottom: 24, shadowColor: '#7FAFA9', shadowOpacity: 0.14, shadowRadius: 22, shadowOffset: { width: 0, height: 14 }, elevation: 4 },
  cardLabel: { fontSize: 14, fontWeight: '900', color: '#04786F', letterSpacing: 1, marginBottom: 8 },
  valueRow: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 16 },
  value: { fontSize: 50, lineHeight: 54, fontWeight: '900', color: COLORS.text },
  unit: { fontSize: 18, color: '#667085', marginLeft: 8, marginBottom: 7 },
  valueIcon: { marginLeft: 'auto' },
  fakeSlider: { height: 8, borderRadius: 4, backgroundColor: '#E4ECEA', overflow: 'hidden' },
  fakeSliderFill: { width: '68%', height: '100%', backgroundColor: '#0DB8B5', borderRadius: 4 },
  waterSlider: { marginTop: 2 },
  waterFill: { width: '52%', backgroundColor: '#10AEEA' },
  controlsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  circleBtn: { width: 42, height: 42, borderRadius: 21, borderWidth: 1.5, borderColor: '#C0D2CF', alignItems: 'center', justifyContent: 'center' },
  primaryButton: { height: 62, borderRadius: 31, backgroundColor: '#0B7D73', alignItems: 'center', justifyContent: 'center', marginTop: 16, shadowColor: '#0B7D73', shadowOpacity: 0.3, shadowRadius: 18, shadowOffset: { width: 0, height: 12 }, elevation: 8 },
  primaryText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  secondaryButton: { height: 62, borderRadius: 31, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', marginTop: 16 },
  secondaryText: { color: '#667085', fontSize: 18, fontWeight: '600' },
});
