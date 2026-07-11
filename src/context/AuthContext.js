// src/context/AuthContext.js (add autoLogin method)
import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadStoredAuth(); }, []);

  const loadStoredAuth = async () => {
    try {
      const storedToken = await AsyncStorage.getItem('token');
      const storedUser = await AsyncStorage.getItem('user');
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch (e) {} finally { setLoading(false); }
  };

  const login = async (email, password) => {
    const res = await API.post('/auth/login', { email, password });
    const { token: t, user: u } = res.data;
    await AsyncStorage.setItem('token', t);
    await AsyncStorage.setItem('user', JSON.stringify(u));
    setToken(t); setUser(u);
    return res.data;
  };

  const autoLogin = async (email, password) => {
    // Same as login but without throwing error if fails (just clear stored creds)
    try {
      const res = await API.post('/auth/login', { email, password });
      const { token: t, user: u } = res.data;
      await AsyncStorage.setItem('token', t);
      await AsyncStorage.setItem('user', JSON.stringify(u));
      setToken(t); setUser(u);
      await AsyncStorage.removeItem('temp_creds'); // clear temporary credentials
      return true;
    } catch (error) {
      await AsyncStorage.removeItem('temp_creds');
      return false;
    }
  };

  const register = async (fullName, email, password, confirmPassword) => {
    const res = await API.post('/auth/register', { fullName, email, password, confirmPassword });
    // Store credentials temporarily for auto-login after onboarding
    await AsyncStorage.setItem('temp_creds', JSON.stringify({ email, password }));
    return res.data;
  };

  const logout = async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
    await AsyncStorage.removeItem('temp_creds');
    setToken(null); setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, autoLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);