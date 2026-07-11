import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeModules, Platform } from 'react-native';

// Helper to determine the backend URL dynamically based on the Metro bundler's script URL
export const getBackendHost = () => {
  const scriptURL = NativeModules.SourceCode?.scriptURL;
  if (scriptURL) {
    const match = scriptURL.match(/^https?:\/\/([^:/]+)(:\d+)?/);
    if (match) {
      const host = match[1];
      // On Android emulator, 'localhost' or '127.0.0.1' should be replaced with '10.0.2.2'
      if (Platform.OS === 'android' && (host === 'localhost' || host === '127.0.0.1')) {
        return '10.0.2.2';
      }
      return host;
    }
  }
  return Platform.OS === 'android' ? '10.0.2.2' : '10.139.195.197'; // default fallback IP
};

const host = getBackendHost();
export const BASE_URL = `http://${host}:5000`;

console.log('Dynamic API BASE_URL resolved to:', BASE_URL);

const API = axios.create({
  baseURL: `${BASE_URL}/api`,
  timeout: 10000,
});

// AI Chat specific instance with longer timeout
export const AI_API = axios.create({
  baseURL: `${BASE_URL}/api`,
  timeout: 120000, // 2 minutes for AI responses
});

// attach token to every request
API.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});


AI_API.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});


// Response interceptor for 401 handling
API.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');
      // Emit event or let components handle navigation
    }
    return Promise.reject(error);
  }
);

AI_API.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);


export default API;