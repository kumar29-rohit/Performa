// ============================================================
// Axios instance — centralised HTTP client with base URL,
// auth header injection, and response/error interceptors.
// ============================================================
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// --------- Request interceptor: attach JWT token ---------
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('performai_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// --------- Response interceptor: handle 401 globally ---------
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('performai_token');
      localStorage.removeItem('performai_user');
      // Redirect to login if not already there
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
