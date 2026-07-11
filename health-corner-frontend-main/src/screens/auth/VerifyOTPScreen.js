import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '../../components/Icon';
import API from '../../services/api';
import { COLORS } from '../../utils/colors';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../../context/ThemeContext';

export default function VerifyOTPScreen({ route, navigation }) {
  const { email, isPasswordReset, mockOtp } = route.params;
  const { colors, isDarkMode } = useTheme();
  const [code, setCode] = useState(['', '', '', '']);
  const [loading, setLoading] = useState(false);
  const inputs = useRef([]);

  useEffect(() => {
    if (mockOtp) {
      Alert.alert('Dev Note', `Mock OTP is ${mockOtp}`);
    }
  }, [mockOtp]);

  const handleVerify = async () => {
    const otp = code.join('');
    if (otp.length < 4) return Alert.alert('Error', 'Please enter the 4-digit code.');
    
    setLoading(true);
    try {
      if (isPasswordReset) {
        const res = await API.post('/auth/verify-reset-otp', { email, otp });
        navigation.navigate('ResetPassword', { email, resetToken: res.data.resetToken });
      } else {
        await API.post('/auth/verify-account', { email, otp });
        Alert.alert('Success', 'Email verified successfully. Let\'s set up your profile.', [
          { text: 'Continue', onPress: () => navigation.navigate('Welcome1') }
        ]);
      }
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (text, index) => {
    const newCode = [...code];
    newCode[index] = text;
    setCode(newCode);

    if (text && index < 3) {
      inputs.current[index + 1].focus();
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !code[index] && index > 0) {
      inputs.current[index - 1].focus();
    }
  };

  const gradientColors = isDarkMode
    ? ['#0F1A18', '#0D2420', '#0B2E29']
    : ['#F4FDFB', '#E5F9F6', '#D1F5F0'];

  return (
    <LinearGradient colors={gradientColors} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <TouchableOpacity style={[styles.backBtn, { backgroundColor: colors.card }]} onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={24} color={colors.text} />
        </TouchableOpacity>
        
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <View style={styles.iconCircle}>
            <Icon name="shield-check" size={32} color="#0E9384" />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>Verify Identity</Text>
          <Text style={[styles.subtitle, { color: colors.textLight }]}>
            We sent a 4-digit code to{'\n'}
            <Text style={{fontWeight:'700', color: colors.text }}>{email}</Text>
          </Text>
          
          <View style={styles.codeContainer}>
            {code.map((digit, index) => (
              <TextInput
                key={index}
                ref={(ref) => inputs.current[index] = ref}
                style={[
                  styles.digitInput, 
                  { backgroundColor: colors.background, borderColor: colors.border, color: colors.text },
                  digit && styles.digitInputFilled
                ]}
                keyboardType="number-pad"
                maxLength={1}
                value={digit}
                onChangeText={(text) => handleChange(text, index)}
                onKeyPress={(e) => handleKeyPress(e, index)}
              />
            ))}
          </View>
          
          <TouchableOpacity 
            style={[styles.btn, loading && styles.btnDisabled]} 
            onPress={handleVerify} 
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Verify & Proceed →</Text>}
          </TouchableOpacity>

          <View style={styles.resendContainer}>
            <Text style={styles.resendText}>DIDN'T RECEIVE A CODE?</Text>
            <TouchableOpacity onPress={() => Alert.alert('Sent', 'A new code has been sent.')}>
              <Text style={styles.resendLink}>Resend Code</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1, paddingHorizontal: 24, justifyContent: 'center' },
  backBtn: { position: 'absolute', top: 60, left: 24, width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
  card: { backgroundColor: '#fff', borderRadius: 32, padding: 32, alignItems: 'center', shadowColor: '#10C4B1', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.1, shadowRadius: 24, elevation: 8 },
  iconCircle: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#E5F9F6', justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  title: { fontSize: 26, fontWeight: '800', color: '#1F2937', marginBottom: 12 },
  subtitle: { fontSize: 15, color: '#6B7280', textAlign: 'center', marginBottom: 32, lineHeight: 22 },
  codeContainer: { flexDirection: 'row', gap: 12, marginBottom: 32 },
  digitInput: { width: 56, height: 72, borderRadius: 16, borderWidth: 1.5, borderColor: '#3B82F6', fontSize: 28, fontWeight: '700', textAlign: 'center', color: '#1F2937', backgroundColor: '#fff' },
  digitInputFilled: { backgroundColor: '#F0F9FF', borderColor: '#10C4B1' },
  btn: { width: '100%', height: 56, backgroundColor: '#10C4B1', borderRadius: 28, justifyContent: 'center', alignItems: 'center', shadowColor: '#10C4B1', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 12, elevation: 6 },
  btnDisabled: { opacity: 0.7 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  resendContainer: { marginTop: 32, alignItems: 'center' },
  resendText: { fontSize: 12, color: '#6B7280', fontWeight: '600', marginBottom: 8, letterSpacing: 0.5 },
  resendLink: { fontSize: 15, color: '#0E9384', fontWeight: '700' }
});
