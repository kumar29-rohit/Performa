import api from './api';

const adminService = {
  getSystemAnalytics: async () => {
    const response = await api.get('/admin/analytics');
    return response.data;
  },

  getActivityLogs: async (limit = 50) => {
    const response = await api.get(`/admin/activity-logs?limit=${limit}`);
    return response.data;
  },

  updateUserAccess: async (userId, data) => {
    const response = await api.put(`/admin/users/${userId}/access`, data);
    return response.data;
  }
};

export default adminService;
