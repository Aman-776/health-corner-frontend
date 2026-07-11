const fs = require('fs');

const placeholder = `import React from 'react';
import {View} from 'react-native';
const S = () => <View/>;
export default S;
`;

const files = [
  'src/screens/auth/LoginScreen.js',
  'src/screens/auth/SignUpScreen.js',
  'src/screens/auth/Welcome1Screen.js',
  'src/screens/auth/Welcome2Screen.js',
  'src/screens/auth/Welcome3Screen.js',
  'src/screens/auth/Welcome4Screen.js',
  'src/screens/home/HomeScreen.js',
  'src/screens/home/ServicesScreen.js',
  'src/screens/profile/ProfileScreen.js',
  'src/screens/profile/SettingsScreen.js',
  'src/screens/activity/ActivityScreen.js',
  'src/screens/nutrition/NutritionScreen.js',
  'src/screens/sleep/SleepScreen.js',
  'src/screens/scheduler/SchedulerScreen.js',
  'src/screens/scheduler/AddReminderScreen.js',
  'src/screens/community/CommunityScreen.js',
  'src/screens/community/AddPostScreen.js',
  'src/screens/community/MessagesScreen.js',
  'src/screens/ai/AIChatScreen.js',
  'src/screens/admin/AdminScreen.js',
];

files.forEach(f => {
  fs.writeFileSync(f, placeholder);
  console.log('Created:', f);
});