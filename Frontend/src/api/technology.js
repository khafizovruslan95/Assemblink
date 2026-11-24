// src/api/technology.js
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

// ===== БАЗОВЫЕ ТЕХНОЛОГИИ (для автокомплита) =====
export const getBaseTechnologies = async () => {
    try {
        const response = await api.get('/base-technologies/');
        return response.data;
    } catch (error) {
        console.error('Ошибка загрузки базовых технологий:', error);
        throw error;
    }
};

// ===== БАЗОВЫЕ РЕАЛИЗАЦИИ (для автокомплита) =====
export const getBaseImplementations = async () => {
    try {
        const response = await api.get('/base-implementations/');
        return response.data;
    } catch (error) {
        console.error('Ошибка загрузки базовых реализаций:', error);
        throw error;
    }
};

// ===== ПОЛЬЗОВАТЕЛЬСКИЕ ТЕХНОЛОГИИ =====
export const getTechnologies = async () => {
    await fetchCsrfToken();
    try {
        const response = await api.get('/technologies/');
        console.log('Ответ от /api/technologies/:', response.data);
        return response.data;
    } catch (error) {
        console.error('Ошибка загрузки технологий:', error);
        throw error;
    }
};

export const createTechnology = async (data) => {
    await fetchCsrfToken();
    try {
        const response = await api.post('/technologies/', data);
        return response.data;
    } catch (error) {
        console.error('Ошибка создания технологии:', error);
        if (error.response) {
            console.error('Статус:', error.response.status);
            console.error('Данные:', error.response.data);
        }
        throw error;
    }
};

export const updateTechnology = async (id, data) => {
    await fetchCsrfToken();
    try {
        const response = await api.put(`/technologies/${id}/`, data);
        return response.data;
    } catch (error) {
        console.error('Ошибка обновления технологии:', error);
        if (error.response) {
            console.error('Статус:', error.response.status);
            console.error('Данные:', error.response.data);
        }
        throw error;
    }
};

export const deleteTechnology = async (id) => {
    await fetchCsrfToken();
    try {
        const response = await api.delete(`/technologies/${id}/`);
        return response.data;
    } catch (error) {
        console.error('Ошибка удаления технологии:', error);
        if (error.response) {
            console.error('Статус:', error.response.status);
            console.error('Данные:', error.response.data);
        }
        throw error;
    }
};