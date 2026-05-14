import api from './api';

const analyticsService = {
  getMyGapAnalysis: async () => {
    const response = await api.get('/analytics/gaps/me');
    return response.data;
  },
  getEmployeeGapAnalysis: async (id) => {
    const response = await api.get(`/analytics/gaps/employee/${id}`);
    return response.data;
  },
  getTeamGapAnalysis: async () => {
    const response = await api.get('/analytics/gaps/team');
    return response.data;
  },
  
  // Dashboard Metrics
  getDashboardData: async () => {
    const response = await api.get('/analytics/dashboard');
    return response.data;
  },

  // AI Summary
  generateSummary: async (employeeId) => {
    const response = await api.get(`/analytics/summary/employee/${employeeId}`);
    return response.data;
  },

  // Promotion Readiness
  getPromotionReadiness: async () => {
    const response = await api.get('/analytics/promotion-readiness');
    return response.data;
  },

  // Attrition Risk
  getAttritionRisk: async () => {
    const response = await api.get('/analytics/attrition-risk');
    return response.data;
  }
};

export default analyticsService;
