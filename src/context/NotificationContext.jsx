import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { notificationService } from '../services/notificationService';
import { api } from '../services/apiClient';
import { useAuth } from './AuthContext';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshCount = useCallback(async () => {
    if (!api.getToken()) {
      setUnreadCount(0);
      return;
    }
    try {
      const count = await notificationService.getUnreadCount();
      setUnreadCount(count);
    } catch (e) {
      console.warn('Could not fetch unread notification count', e);
    }
  }, []);

  useEffect(() => {
    if (!user || !api.getToken()) {
      setUnreadCount(0);
      return undefined;
    }
    refreshCount();
    const interval = setInterval(() => {
      if (typeof document === 'undefined' || !document.hidden) {
        refreshCount();
      }
    }, 20000);
    return () => clearInterval(interval);
  }, [user, refreshCount]);

  return (
    <NotificationContext.Provider value={{ unreadCount, refreshCount }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}
