// src/api/profile.js
import axios from 'axios';

function getCSRFToken() {
    const name = 'csrftoken';
    const cookies = document.cookie.split(';');
    for (let cookie of cookies) {
        const [key, value] = cookie.trim().split('=');
        if (key === name) return value;
    }
    return null;
}

const api = axios.create({
    baseURL: '/api',
    withCredentials: true,
    xsrfCookieName: 'csrftoken',
    xsrfHeaderName: 'X-CSRFToken',
});

api.interceptors.request.use(config => {
    const token = getCSRFToken();
    if (token) {
        config.headers['X-CSRFToken'] = token;
    }
    return config;
}, error => Promise.reject(error));

// ===== ПУБЛИЧНЫЙ ПРОФИЛЬ ПОЛЬЗОВАТЕЛЯ =====
export const getUserPublicProfile = async (userId) => {
    try {
        const response = await api.get(`/users/${userId}/profile/`);
        return response.data;
    } catch (error) {
        console.error('Ошибка загрузки публичного профиля:', error);
        throw error;
    }
};