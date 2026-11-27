import axios from 'axios';

// const api = axios.create({
//   baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
// });

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');


// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sqlforge_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// A per-browser playground session id (keeps your created tables between runs)
export const getSessionId = () => {
  let id = localStorage.getItem('sqlforge_session');
  if (!id) {
    id = window.crypto?.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem('sqlforge_session', id);
  }
  return id;
};

export const errMsg = (err) => err?.response?.data?.message || err?.message || 'Something went wrong';

export default api;
