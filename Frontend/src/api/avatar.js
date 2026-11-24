// src/api/avatar.js
import axios from 'axios';

// Используем тот же экземпляр axios, что и в auth.js, но с базовым URL
const avatarApi = axios.create({
    baseURL: '/api',
    withCredentials: true,
    xsrfCookieName: 'csrftoken',
    xsrfHeaderName: 'X-CSRFToken',
});

// Функция для получения CSRF-токена из cookie (дублируем, чтобы не зависеть от auth.js)
function getCSRFToken() {
    const name = 'csrftoken';
    const cookies = document.cookie.split(';');
    for (let cookie of cookies) {
        const [key, value] = cookie.trim().split('=');
        if (key === name) return value;
    }
    return null;
}

avatarApi.interceptors.request.use(config => {
    const token = getCSRFToken();
    if (token) {
        config.headers['X-CSRFToken'] = token;
    }
    return config;
}, error => Promise.reject(error));

// ===== АВАТАРЫ =====

// Получить список всех аватаров пользователя
export const getAvatars = async () => {
    const response = await avatarApi.get('/avatars/');
    return response.data; // массив объектов { id, image, uploaded_at, is_primary }
};

// Загрузить новый аватар (создаётся запись)
export const uploadAvatar = async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    const response = await avatarApi.post('/avatars/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
};

// Удалить аватар по id
export const deleteAvatar = async (id) => {
    await avatarApi.delete(`/avatars/${id}/`);
};

// Установить основной аватар
export const setPrimaryAvatar = async (id) => {
    const response = await avatarApi.post(`/avatars/${id}/set_primary/`);
    return response.data;
};