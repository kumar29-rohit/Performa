import api from './api';

const notificationService = {
  getMyNotifications: async () => {
    const response = await api.get('/notifications');
    return response.data;
  },

  markAsRead: async (id) => {
    const response = await api.put(`/notifications/${id}/read`);
    return response.data;
  },

  markAllAsRead: async () => {
    const response = await api.put('/notifications/mark-all-read');
    return response.data;
  },

  triggerReminders: async () => {
    const response = await api.post('/notifications/trigger-reminders');
    return response.data;
  }
};

export default notificationService;
