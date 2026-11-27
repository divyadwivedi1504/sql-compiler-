import axios from 'axios';

// Local: empty -> "/api" (Vite proxy). Production: set VITE_API_URL=https://your-backend.onrender.com
const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '').replace(/\/api$/, '');
const api = axios.create({ baseURL: `${API_URL}/api` });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sqlforge_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Per-browser playground session id (Compiler.jsx needs this)
export const getSessionId = () => {
  let id = localStorage.getItem('sqlforge_session');
  if (!id) {
    id = window.crypto?.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem('sqlforge_session', id);
  }
  return id;
};

export const errMsg = (e) => e?.response?.data?.message || e?.message || 'Something went wrong';

export default api;
