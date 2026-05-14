// ============================================================
// Auth service — API calls for login, register, logout, profile.
// ============================================================
import api from './api';

const AUTH_ENDPOINTS = {
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  ME: '/auth/me',
  LOGOUT: '/auth/logout',
};

/**
 * Login with email and password.
 */
export const loginUser = async (credentials) => {
  const response = await api.post(AUTH_ENDPOINTS.LOGIN, credentials);
  return response.data;
};

/**
 * Register a new user.
 */
export const registerUser = async (userData) => {
  const response = await api.post(AUTH_ENDPOINTS.REGISTER, userData);
  return response.data;
};

/**
 * Get current user profile.
 */
export const getCurrentUser = async () => {
  const response = await api.get(AUTH_ENDPOINTS.ME);
  return response.data;
};

/**
 * Logout (client-side token removal + optional server call).
 */
export const logoutUser = async () => {
  localStorage.removeItem('performai_token');
  localStorage.removeItem('performai_user');
};

/**
 * Check health of the API.
 */
export const checkHealth = async () => {
  const response = await api.get('/health');
  return response.data;
};

export default {
  loginUser,
  registerUser,
  getCurrentUser,
  logoutUser,
  checkHealth,
};
