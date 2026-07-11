import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const lightTheme = {
  background: '#EAF9FC',
  card: '#FFFFFF',
  text: '#172033',
  textLight: '#718096',
  border: '#DDECEF',
  primary: '#2FD0BF',
  primaryDark: '#13A99A',
  secondary: '#1268DB',
  error: '#EF4444',
  success: '#10B981',
};

export const darkTheme = {
  background: '#121212',
  card: '#1E1E1E',
  text: '#F3F4F6',
  textLight: '#9CA3AF',
  border: '#374151',
  primary: '#14B8A6',
  primaryDark: '#0D9488',
  secondary: '#3B82F6',
  error: '#EF4444',
  success: '#10B981',
};

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadTheme(); }, []);

  const loadTheme = async () => {
    try {
      const saved = await AsyncStorage.getItem('theme');
      if (saved !== null) setIsDarkMode(saved === 'dark');
    } catch (e) {} finally { setLoading(false); }
  };

  const toggleTheme = async () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    await AsyncStorage.setItem('theme', newMode ? 'dark' : 'light');
  };

  const colors = isDarkMode ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={{ isDarkMode, colors, toggleTheme, loading }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
