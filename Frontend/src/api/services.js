// src/api/services.js
import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

// CSRF для возможных будущих POST/PUT/DELETE (сейчас GET — хватает и без него,
// но перехватчик не мешает и пригодится)
api.interceptors.request.use((config) => {
  if (config.method && config.method.toLowerCase() !== 'get') {
    const match = document.cookie.match(/csrftoken=([^;]+)/);
    if (match) {
      config.headers['X-CSRFToken'] = match[1];
    }
  }
  return config;
});

/**
 * Возвращает список сервисов, доступных текущему пользователю.
 * Формат: [{ code, name }, ...]
 */
export const getMyServices = async () => {
  const response = await api.get('/flags/services/me/');
  return response.data;
};