import api from './api';

const skillService = {
  // Skill Catalog
  getAllSkills: async (params) => {
    const response = await api.get('/skills/catalog', { params });
    return response.data;
  },
  createSkill: async (data) => {
    const response = await api.post('/skills/catalog', data);
    return response.data;
  },

  // Employee Skills (Self)
  getMySkills: async () => {
    const response = await api.get('/skills/me');
    return response.data;
  },
  assignMySkill: async (data) => {
    const response = await api.post('/skills/me', data);
    return response.data;
  },
  removeMySkill: async (skillId) => {
    const response = await api.delete(`/skills/me/${skillId}`);
    return response.data;
  },

  // Employee Skills (Manager/Admin)
  getEmployeeSkills: async (id) => {
    const response = await api.get(`/skills/employee/${id}`);
    return response.data;
  },
  assignEmployeeSkill: async (id, data) => {
    const response = await api.post(`/skills/employee/${id}`, data);
    return response.data;
  },
  removeEmployeeSkill: async (id, skillId) => {
    const response = await api.delete(`/skills/employee/${id}/${skillId}`);
    return response.data;
  },

  // Team Matrix
  getTeamMatrix: async () => {
    const response = await api.get('/skills/matrix');
    return response.data;
  },
};

export default skillService;
