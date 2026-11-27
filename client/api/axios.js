import axios from 'axios';

// Backend URL:
//  - Local:  http://localhost:5000/api   (default)
//  - Render: set VITE_API_URL = https://your-backend.onrender.com  in the
//            Render Static Site "Environment" tab, then redeploy.
// "/api" is added automatically if you forget it, and trailing slashes are removed.
const buildBaseURL = () => {
  let url = (import.meta.env.VITE_API_URL || 'http://localhost:5000').trim().replace(/\/+$/, '');
  if (!url.endsWith('/api')) url += '/api';
  return url;
};

const api = axios.create({
  baseURL: buildBaseURL(),
  timeout: 70000, // Render free tier can take ~50s to wake up the server
});

// Helps you debug in the browser console (F12) which URL is being used
console.log('[SQLForge] API URL →', api.defaults.baseURL);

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

export const errMsg = (err) => {
  if (err?.code === 'ECONNABORTED') return 'Server is waking up (Render free tier). Please try again in a few seconds.';
  if (!err?.response) return 'Cannot reach the server. Check VITE_API_URL and that the backend is live.';
  return err.response.data?.message || err.message || 'Something went wrong';
};

export default api;
