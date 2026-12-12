import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';
import { api } from '../services/apiClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(authService.getCurrentUser());
  const [loading, setLoading] = useState(true);
  const [backendOnline, setBackendOnline] = useState(false);

  useEffect(() => {
    async function initAuth() {
      try {
        const isOnline = await api.checkHealth();
        setBackendOnline(isOnline);

        if (authService.isAuthenticated()) {
          const profile = await authService.getProfile();
          setUser(profile);
        }
      } catch (e) {
        console.error('Auth initialization error:', e);
      } finally {
        setLoading(false);
      }
    }

    initAuth();

    // Listen to session events
    const handleLogout = () => setUser(null);
    const handleExpired = () => {
      setUser(null);
      alert('Your session has expired. Please sign in again.');
    };

    window.addEventListener('bee:auth-logout', handleLogout);
    window.addEventListener('bee:auth-expired', handleExpired);

    return () => {
      window.removeEventListener('bee:auth-logout', handleLogout);
      window.removeEventListener('bee:auth-expired', handleExpired);
    };
  }, []);

  const login = async (phone, password, rememberMe) => {
    setLoading(true);
    try {
      const result = await authService.login(phone, password, rememberMe);
      setUser(result.user);
      return result;
    } finally {
      setLoading(false);
    }
  };

  const loginWithOtp = async (phone, otp) => {
    setLoading(true);
    try {
      const result = await authService.otpLogin(phone, otp);
      setUser(result.user);
      return result;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const updateProfile = async (data) => {
    const updated = await authService.updateProfile(data);
    setUser(updated);
    return updated;
  };

  return (
    <AuthContext.Provider value={{ user, loading, backendOnline, login, loginWithOtp, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
