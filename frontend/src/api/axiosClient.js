import axios from 'axios';
import { getToken, clearSession } from '../utils/session';

export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

// Shared Axios instance used by every API module
const api = axios.create({
  baseURL: `${API_URL}/api/v1`,
  timeout: 15000,
});

// Attach the JWT to every request as "Authorization: Bearer <token>"
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// On 401 from a protected route (missing/invalid/expired token): clear session and go to login.
// The login request itself is excluded so "invalid credentials" can be shown on the form.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const isAuthCall = url.includes('/user/login') || url.includes('/user/signup');
    if (status === 401 && !isAuthCall) {
      clearSession();
      window.location.replace('/login?session=expired');
    }
    return Promise.reject(error);
  }
);

export default api;
