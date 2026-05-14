import api from './api';

const goalService = {
  // Employee
  getMyGoals: async (params) => {
    const response = await api.get('/goals/me', { params });
    return response.data;
  },
  createMyGoal: async (data) => {
    const response = await api.post('/goals/me', data);
    return response.data;
  },
  updateGoalProgress: async (id, data) => {
    const response = await api.put(`/goals/me/${id}/progress`, data);
    return response.data;
  },
  getMyAnalytics: async () => {
    const response = await api.get('/goals/me/analytics');
    return response.data;
  },

  // Manager
  getEmployeeGoals: async (employeeId, params) => {
    const response = await api.get(`/goals/employee/${employeeId}`, { params });
    return response.data;
  },
  createEmployeeGoal: async (employeeId, data) => {
    const response = await api.post(`/goals/employee/${employeeId}`, data);
    return response.data;
  },
  approveGoal: async (id, approvalStatus) => {
    const response = await api.put(`/goals/${id}/approve`, { approvalStatus });
    return response.data;
  }
};

export default goalService;
