import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Icon from '../components/Icon';

import Welcome1Screen from '../screens/auth/Welcome1Screen';
import Welcome2Screen from '../screens/auth/Welcome2Screen';
import Welcome3Screen from '../screens/auth/Welcome3Screen';
import Welcome4Screen from '../screens/auth/Welcome4Screen';
import LoginScreen from '../screens/auth/LoginScreen';
import SignUpScreen from '../screens/auth/SignUpScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import VerifyOTPScreen from '../screens/auth/VerifyOTPScreen';
import ResetPasswordScreen from '../screens/auth/ResetPasswordScreen';
import HomeScreen from '../screens/home/HomeScreen';
import SchedulerScreen from '../screens/scheduler/SchedulerScreen';
import ServicesScreen from '../screens/home/ServicesScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import AddPostScreen from '../screens/community/AddPostScreen';
import MessagesScreen from '../screens/community/MessagesScreen';
import ChatScreen from '../screens/community/ChatScreen';
import CommentsScreen from '../screens/community/CommentsScreen';
import ActivityScreen from '../screens/activity/ActivityScreen';
import NutritionScreen from '../screens/nutrition/NutritionScreen';
import SleepScreen from '../screens/sleep/SleepScreen';
import AddReminderScreen from '../screens/scheduler/AddReminderScreen';
import NotificationScreen from '../screens/home/NotificationScreen';
import AIChatScreen from '../screens/ai/AIChatScreen';
import AdminScreen from '../screens/admin/AdminScreen';
import SettingsScreen from '../screens/profile/SettingsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function BottomTabs() {
  const { colors } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Home') iconName = 'home';
          else if (route.name === 'Scheduler') iconName = 'calendar-today';
          else if (route.name === 'Post') iconName = 'add-circle';
          else if (route.name === 'Services') iconName = 'spa';
          else if (route.name === 'Profile') iconName = 'person';
          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textLight,
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
          marginTop: 2,
        },
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: 'transparent',
          height: 68,
          marginHorizontal: 28,
          marginBottom: 18,
          paddingBottom: 9,
          paddingTop: 9,
          borderRadius: 34,
          position: 'absolute',
          shadowColor: '#5AA9B4',
          shadowOffset: { width: 0, height: 12 },
          shadowOpacity: 0.16,
          shadowRadius: 18,
          elevation: 10,
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Scheduler" component={SchedulerScreen} />
      <Tab.Screen name="Post" component={AddPostScreen} />
      <Tab.Screen name="Services" component={ServicesScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="SignUp" component={SignUpScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen name="VerifyOTP" component={VerifyOTPScreen} />
      <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
      <Stack.Screen name="Welcome1" component={Welcome1Screen} />
      <Stack.Screen name="Welcome2" component={Welcome2Screen} />
      <Stack.Screen name="Welcome3" component={Welcome3Screen} />
      <Stack.Screen name="Welcome4" component={Welcome4Screen} />
    </Stack.Navigator>
  );
}

function AppStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="MainTabs" component={BottomTabs} />
      <Stack.Screen name="Activity" component={ActivityScreen} />
      <Stack.Screen name="Nutrition" component={NutritionScreen} />
      <Stack.Screen name="Sleep" component={SleepScreen} />
      <Stack.Screen name="AddReminder" component={AddReminderScreen} />
      <Stack.Screen name="Messages" component={MessagesScreen} />
      <Stack.Screen name="Notifications" component={NotificationScreen} />
      <Stack.Screen name="Chat" component={ChatScreen} />
      <Stack.Screen name="Comments" component={CommentsScreen} />
      <Stack.Screen name="AIChat" component={AIChatScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="Admin" component={AdminScreen} />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return (
    <NavigationContainer>
      {user ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
}
