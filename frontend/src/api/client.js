import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('kitabevi_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const getErrorMessage = (error, fallback = 'Xəta baş verdi. Yenidən cəhd edin.') => {
  return error?.response?.data?.message || fallback;
};

export const formatPrice = (value) => {
  const num = Number(value || 0);
  return `${num.toFixed(2)} ₼`;
};

export const formatDate = (value) => {
  if (!value) return '-';
  return new Date(value).toLocaleDateString('az-AZ', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export default api;
