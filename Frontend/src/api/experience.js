// src/api/experience.js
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

export const fetchCsrfToken = async () => {
    try {
        await api.get('/csrf/');
        console.log('CSRF-токен получен');
    } catch (error) {
        console.error('Ошибка получения CSRF-токена:', error);
        throw error;
    }
};

export const getExperiences = async () => {
    await fetchCsrfToken();
    try {
        const response = await api.get('/experiences/');
        return response.data;
    } catch (error) {
        console.error('Ошибка загрузки опыта работы:', error);
        throw error;
    }
};

export const createExperience = async (data) => {
    await fetchCsrfToken();
    try {
        const response = await api.post('/experiences/', data);
        return response.data;
    } catch (error) {
        console.error('Ошибка создания опыта:', error);
        if (error.response) {
            console.error('Статус:', error.response.status);
            console.error('Данные:', error.response.data);
        }
        throw error;
    }
};

export const updateExperience = async (id, data) => {
    await fetchCsrfToken();
    try {
        const response = await api.put(`/experiences/${id}/`, data);
        return response.data;
    } catch (error) {
        console.error('Ошибка обновления опыта:', error);
        if (error.response) {
            console.error('Статус:', error.response.status);
            console.error('Данные:', error.response.data);
        }
        throw error;
    }
};

export const deleteExperience = async (id) => {
    await fetchCsrfToken();
    try {
        const response = await api.delete(`/experiences/${id}/`);
        return response.data;
    } catch (error) {
        console.error('Ошибка удаления опыта:', error);
        if (error.response) {
            console.error('Статус:', error.response.status);
            console.error('Данные:', error.response.data);
        }
        throw error;
    }
};