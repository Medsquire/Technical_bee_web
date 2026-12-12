// Notification Service
// Backend notifications endpoint is not yet available in REST APIs; initializes cleanly empty.

let sessionNotifications = [];

export const notificationService = {
  async getNotifications(filterType = 'ALL') {
    if (!filterType || filterType === 'ALL') return [...sessionNotifications];
    return sessionNotifications.filter(n => n.type === filterType);
  },

  async getUnreadCount() {
    return sessionNotifications.filter(n => !n.read).length;
  },

  async markAsRead(id) {
    sessionNotifications = sessionNotifications.map(n =>
      n.id === id ? { ...n, read: true } : n
    );
    return [...sessionNotifications];
  },

  async markAllAsRead() {
    sessionNotifications = sessionNotifications.map(n => ({ ...n, read: true }));
    return [...sessionNotifications];
  }
};
