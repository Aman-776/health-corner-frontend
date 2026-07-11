// src/utils/onboardingStorage.js
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  STEP_GOAL: 'onboarding_stepGoal',
  WATER_GOAL: 'onboarding_waterGoal',
  HEIGHT: 'onboarding_height',
  WEIGHT: 'onboarding_weight',
  ACTIVITY_LEVEL: 'onboarding_activityLevel',
  HEALTH_CONDITIONS: 'onboarding_healthConditions',
  FOCUS_AREAS: 'onboarding_focusAreas',
};

export const saveStepGoal = async (value) => {
  await AsyncStorage.setItem(KEYS.STEP_GOAL, value.toString());
};
export const saveWaterGoal = async (value) => {
  await AsyncStorage.setItem(KEYS.WATER_GOAL, value.toString());
};
export const saveHeight = async (value) => {
  await AsyncStorage.setItem(KEYS.HEIGHT, value.toString());
};
export const saveWeight = async (value) => {
  await AsyncStorage.setItem(KEYS.WEIGHT, value.toString());
};
export const saveActivityLevel = async (value) => {
  await AsyncStorage.setItem(KEYS.ACTIVITY_LEVEL, value);
};
export const saveHealthConditions = async (value) => {
  await AsyncStorage.setItem(KEYS.HEALTH_CONDITIONS, value);
};
export const saveFocusAreas = async (value) => {
  await AsyncStorage.setItem(KEYS.FOCUS_AREAS, JSON.stringify(value));
};

export const getAllOnboardingData = async () => {
  const stepGoal = await AsyncStorage.getItem(KEYS.STEP_GOAL);
  const waterGoal = await AsyncStorage.getItem(KEYS.WATER_GOAL);
  const height = await AsyncStorage.getItem(KEYS.HEIGHT);
  const weight = await AsyncStorage.getItem(KEYS.WEIGHT);
  const activityLevel = await AsyncStorage.getItem(KEYS.ACTIVITY_LEVEL);
  const healthConditions = await AsyncStorage.getItem(KEYS.HEALTH_CONDITIONS);
  const focusAreas = await AsyncStorage.getItem(KEYS.FOCUS_AREAS);
  
  return {
    stepGoal: stepGoal ? parseInt(stepGoal) : null,
    waterGoal: waterGoal ? parseInt(waterGoal) : null,
    height: height ? parseFloat(height) : null,
    weight: weight ? parseFloat(weight) : null,
    activityLevel: activityLevel || null,
    healthConditions: healthConditions || null,
    focusAreas: focusAreas ? JSON.parse(focusAreas) : [],
  };
};

export const clearOnboardingData = async () => {
  await AsyncStorage.multiRemove(Object.values(KEYS));
};