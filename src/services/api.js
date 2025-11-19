import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getCurrentUser: () => api.get('/auth/me')
};

// User API
export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  deleteAccount: () => api.delete('/users/account')
};

// Exames API
export const examesAPI = {
  getAll: () => api.get('/exames'),
  getById: (id) => api.get(`/exames/${id}`),
  getUpcoming: () => api.get('/exames/upcoming'),
  create: (data) => api.post('/exames', data),
  update: (id, data) => api.put(`/exames/${id}`, data),
  delete: (id) => api.delete(`/exames/${id}`)
};

// Exercicios API
export const exerciciosAPI = {
  getAll: () => api.get('/exercicios'),
  getById: (id) => api.get(`/exercicios/${id}`),
  create: (data) => api.post('/exercicios', data),
  update: (id, data) => api.put(`/exercicios/${id}`, data),
  delete: (id) => api.delete(`/exercicios/${id}`)
};

// Habitos API
export const habitosAPI = {
  getAll: () => api.get('/habitos'),
  getById: (id) => api.get(`/habitos/${id}`),
  create: (data) => api.post('/habitos', data),
  update: (id, data) => api.put(`/habitos/${id}`, data),
  markCompleted: (id) => api.post(`/habitos/${id}/complete`),
  delete: (id) => api.delete(`/habitos/${id}`)
};

// Forum API
export const forumAPI = {
  getAllPosts: () => api.get('/forum'),
  getPost: (id) => api.get(`/forum/${id}`),
  createPost: (data) => api.post('/forum', data),
  addReply: (id, data) => api.post(`/forum/${id}/reply`, data),
  toggleLike: (id) => api.post(`/forum/${id}/like`),
  deletePost: (id) => api.delete(`/forum/${id}`)
};

// Notifications API
export const notificationsAPI = {
  getAll: () => api.get('/notifications'),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  create: (data) => api.post('/notifications', data),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/mark-all-read'),
  delete: (id) => api.delete(`/notifications/${id}`)
};

export default api;

