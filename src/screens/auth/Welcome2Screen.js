import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, ScrollView, TextInput } from 'react-native';
import { COLORS } from '../../utils/colors';
import Icon from '../../components/Icon';
import { saveHeight, saveWeight } from '../../utils/onboardingStorage';

export default function Welcome2Screen({ navigation }) {
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [loading, setLoading] = useState(false);

  const handleNext = async () => {
    setLoading(true);
    try {
      await saveHeight(parseFloat(height));
      await saveWeight(parseFloat(weight));
      navigation.navigate('Welcome3');
    } catch {
      Alert.alert('Error', 'Failed to save health information');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.card}>
        <View style={styles.logoWrap}>
          <Icon name="pluscircle" size={28} color="#086D66" />
        </View>
        <Text style={styles.title}>Basic Health</Text>
        <Text style={styles.subtitle}>Let's get the essentials.</Text>

        <View style={styles.innerCard}>
          <Text style={styles.label}>HEIGHT (CM)</Text>
          <View style={styles.inputWrap}>
            <TextInput style={styles.input} placeholder="175" placeholderTextColor="#D1D5DB" value={height} onChangeText={setHeight} keyboardType="numeric" />
            <Icon name="scale" size={20} color="#9BC7C7" />
          </View>
          <Text style={styles.label}>WEIGHT (KG)</Text>
          <View style={styles.inputWrap}>
            <TextInput style={styles.input} placeholder="70" placeholderTextColor="#D1D5DB" value={weight} onChangeText={setWeight} keyboardType="numeric" />
            <Icon name="scale" size={20} color="#9BC7C7" />
          </View>
        </View>

        <TouchableOpacity style={styles.primaryButton} onPress={handleNext} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>Next  →</Text>}
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate('Welcome3')}>
          <Text style={styles.secondaryText}>Skip</Text>
        </TouchableOpacity>

        <View style={styles.progressWrap}>
          <View style={[styles.progressDot, styles.progressActive]} />
          <View style={styles.progressDot} />
          <View style={styles.progressDot} />
          <View style={styles.progressDot} />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEF9F6' },
  content: { minHeight: '100%', alignItems: 'center', justifyContent: 'center', paddingVertical: 40 },
  card: { width: '82%', minHeight: 890, backgroundColor: '#EEF9F6', borderRadius: 2, paddingHorizontal: 26, paddingTop: 118, paddingBottom: 40, alignItems: 'center' },
  logoWrap: { width: 58, height: 58, borderRadius: 29, backgroundColor: '#DFF6F3', alignItems: 'center', justifyContent: 'center', marginBottom: 26 },
  title: { fontSize: 33, fontWeight: '900', color: '#086D66', marginBottom: 12 },
  subtitle: { fontSize: 17, color: '#3F4950', marginBottom: 42 },
  innerCard: { width: '100%', backgroundColor: '#fff', borderRadius: 30, padding: 22, paddingTop: 24, paddingBottom: 26, shadowColor: '#7FAFA9', shadowOpacity: 0.12, shadowRadius: 20, shadowOffset: { width: 0, height: 12 }, elevation: 4 },
  label: { fontSize: 14, color: '#04786F', fontWeight: '900', letterSpacing: 1, marginTop: 16, marginBottom: 10 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', height: 66, borderRadius: 33, borderWidth: 1, borderColor: '#E5ECEA', paddingHorizontal: 20, backgroundColor: '#fff' },
  input: { flex: 1, fontSize: 30, fontWeight: '800', color: COLORS.text, paddingVertical: 0 },
  primaryButton: { width: '100%', marginTop: 42, height: 64, borderRadius: 32, backgroundColor: '#0B7D73', alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  secondaryButton: { width: '100%', marginTop: 16, height: 62, borderRadius: 31, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  secondaryText: { color: '#667085', fontSize: 18, fontWeight: '600' },
  progressWrap: { flexDirection: 'row', gap: 10, marginTop: 26 },
  progressDot: { width: 22, height: 6, borderRadius: 3, backgroundColor: '#D6E4E0' },
  progressActive: { width: 44, backgroundColor: '#0B7D73' },
});
