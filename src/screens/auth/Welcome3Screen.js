import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { COLORS } from '../../utils/colors';
import Icon from '../../components/Icon';
import { saveActivityLevel } from '../../utils/onboardingStorage';

const activityLevels = [
  { id: 'Very active', title: 'Very active', description: 'Intense exercise 6-7 times a week or a highly physical occupation.', icon: 'lightning-bolt' },
  { id: 'Moderately active', title: 'Moderately active', description: 'Consistent movement or sports 3-5 days per week.', icon: 'run' },
  { id: 'Lightly active', title: 'Lightly active', description: 'Occasional exercise or lifestyle that involves daily walking.', icon: 'walk' },
  { id: 'Sedentary', title: 'Sedentary', description: 'Desk-bound routine with minimal deliberate physical activity.', icon: 'chair-rolling' },
];

export default function Welcome3Screen({ navigation }) {
  const [selectedLevel, setSelectedLevel] = useState('Moderately active');
  const [loading, setLoading] = useState(false);

  const handleNext = async () => {
    setLoading(true);
    try {
      await saveActivityLevel(selectedLevel);
      navigation.navigate('Welcome4');
    } catch {
      Alert.alert('Error', 'Failed to save activity level');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.progressWrap}>
        <View style={styles.progressDot} />
        <View style={styles.progressDot} />
        <View style={[styles.progressDot, styles.progressActive]} />
        <View style={styles.progressDot} />
      </View>
      <Text style={styles.title}>Activity Level</Text>
      <Text style={styles.description}>How would you describe your current activity level? This helps us calibrate your metabolic baseline.</Text>

      {activityLevels.map(level => (
        <TouchableOpacity key={level.id} style={[styles.card, selectedLevel === level.id && styles.cardActive]} onPress={() => setSelectedLevel(level.id)}>
          <View style={styles.cardIcon}><Icon name={level.icon} size={24} color="#0B7D73" /></View>
          <Text style={styles.cardTitle}>{level.title}</Text>
          <Text style={styles.cardDescription}>{level.description}</Text>
          {selectedLevel === level.id && <View style={styles.check}><Icon name="check" size={14} color="#fff" /></View>}
        </TouchableOpacity>
      ))}

      <View style={styles.footer}>
        <TouchableOpacity style={styles.skipButton} onPress={() => navigation.navigate('Welcome4')}>
          <Text style={styles.skipText}>SKIP</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.nextButton} onPress={handleNext} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.nextText}>NEXT  →</Text>}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEF9F6' },
  content: { paddingHorizontal: 28, paddingTop: 54, paddingBottom: 30 },
  progressWrap: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 24 },
  progressDot: { width: 48, height: 6, borderRadius: 3, backgroundColor: '#D7E6E3' },
  progressActive: { backgroundColor: '#0B7D73' },
  title: { fontSize: 30, fontWeight: '900', color: '#086D66', textAlign: 'center', marginBottom: 16 },
  description: { fontSize: 16, color: '#495057', textAlign: 'center', lineHeight: 24, marginBottom: 24, paddingHorizontal: 14 },
  card: { backgroundColor: '#fff', borderRadius: 28, padding: 26, marginBottom: 18, minHeight: 170, justifyContent: 'center', borderWidth: 2, borderColor: 'transparent' },
  cardActive: { borderColor: '#0B7D73' },
  cardIcon: { width: 54, height: 54, borderRadius: 27, backgroundColor: '#E4F6F2', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  cardTitle: { fontSize: 25, fontWeight: '800', color: COLORS.text, marginBottom: 10 },
  cardDescription: { fontSize: 16, color: '#535B63', lineHeight: 23, maxWidth: 270 },
  check: { position: 'absolute', right: 22, top: '50%', marginTop: -12, width: 24, height: 24, borderRadius: 12, backgroundColor: '#0B7D73', alignItems: 'center', justifyContent: 'center' },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, paddingTop: 8 },
  skipButton: { paddingVertical: 18, paddingHorizontal: 14 },
  skipText: { color: '#6B7280', fontWeight: '800', fontSize: 14, letterSpacing: 0.7 },
  nextButton: { height: 50, borderRadius: 25, backgroundColor: '#0B7D73', paddingHorizontal: 34, alignItems: 'center', justifyContent: 'center' },
  nextText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
