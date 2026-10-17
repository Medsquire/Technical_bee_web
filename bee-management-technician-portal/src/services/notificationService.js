// Notification Service
import { MOCK_NOTIFICATIONS } from '../data/mockNotifications';

const STORAGE_KEY = 'bee_tech_notifications';

function loadStoredNotifications() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to parse notifications', e);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_NOTIFICATIONS));
  return MOCK_NOTIFICATIONS;
}

function saveStoredNotifications(notifs) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notifs));
  } catch (e) {
    console.error('Failed to save notifications', e);
  }
}

export const notificationService = {
  async getNotifications(filterType = 'ALL') {
    const list = loadStoredNotifications();
    if (!filterType || filterType === 'ALL') return list;
    return list.filter(n => n.type === filterType);
  },

  async getUnreadCount() {
    const list = loadStoredNotifications();
    return list.filter(n => !n.read).length;
  },

  async markAsRead(id) {
    const list = loadStoredNotifications();
    const item = list.find(n => n.id === id);
    if (item) {
      item.read = true;
      saveStoredNotifications(list);
    }
    return list;
  },

  async markAllAsRead() {
    const list = loadStoredNotifications();
    list.forEach(n => { n.read = true; });
    saveStoredNotifications(list);
    return list;
  }
};
