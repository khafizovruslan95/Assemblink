// src/api/skills.js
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

export const getSkills = async () => {
    await fetchCsrfToken();
    try {
        const response = await api.get('/skills/');
        console.log('Ответ от /api/skills/:', response.data);
        return response.data;
    } catch (error) {
        console.error('Ошибка загрузки навыков:', error);
        throw error;
    }
};

export const createSkill = async (data) => {
    await fetchCsrfToken();
    try {
        const response = await api.post('/skills/', data);
        return response.data;
    } catch (error) {
        console.error('Ошибка создания навыка:', error);
        if (error.response) {
            console.error('Статус:', error.response.status);
            console.error('Данные:', error.response.data);
        }
        throw error;
    }
};

export const updateSkill = async (id, data) => {
    await fetchCsrfToken();
    try {
        const response = await api.put(`/skills/${id}/`, data);
        return response.data;
    } catch (error) {
        console.error('Ошибка обновления навыка:', error);
        if (error.response) {
            console.error('Статус:', error.response.status);
            console.error('Данные:', error.response.data);
        }
        throw error;
    }
};

export const deleteSkill = async (id) => {
    await fetchCsrfToken();
    try {
        const response = await api.delete(`/skills/${id}/`);
        return response.data;
    } catch (error) {
        console.error('Ошибка удаления навыка:', error);
        if (error.response) {
            console.error('Статус:', error.response.status);
            console.error('Данные:', error.response.data);
        }
        throw error;
    }
};