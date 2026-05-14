import api from './api';

const trainingService = {
  // Catalog
  getAllTrainings: async () => {
    const response = await api.get('/training/catalog');
    return response.data;
  },
  createTraining: async (data) => {
    const response = await api.post('/training/catalog', data);
    return response.data;
  },

  // My Trainings
  getMyTrainings: async () => {
    const response = await api.get('/training/me');
    return response.data;
  },
  assignTraining: async (data) => {
    const response = await api.post('/training/me', data);
    return response.data;
  },
  deenrollTraining: async (trainingId) => {
    const response = await api.delete(`/training/me/${trainingId}`);
    return response.data;
  },
  updateProgress: async (trainingId, progress) => {
    const response = await api.put(`/training/me/${trainingId}/progress`, { progress });
    return response.data;
  },

  // My Development Plans
  getMyDevPlans: async () => {
    const response = await api.get('/training/plans/me');
    return response.data;
  }
};

export default trainingService;
