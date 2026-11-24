// src/api/education.js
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

// ===== БАЗОВЫЕ МЕСТА ОБУЧЕНИЯ (для автокомплита) =====
export const getBaseInstitutions = async () => {
    try {
        const response = await api.get('/base-institutions/');
        return response.data;
    } catch (error) {
        console.error('Ошибка загрузки базовых мест обучения:', error);
        throw error;
    }
};

// ===== ПОЛЬЗОВАТЕЛЬСКОЕ ОБРАЗОВАНИЕ =====
export const getEducations = async () => {
    await fetchCsrfToken();
    try {
        const response = await api.get('/educations/');
        console.log('Ответ от /api/educations/:', response.data);
        return response.data;
    } catch (error) {
        console.error('Ошибка загрузки образования:', error);
        throw error;
    }
};

export const createEducation = async (data) => {
    await fetchCsrfToken();
    try {
        const response = await api.post('/educations/', data);
        return response.data;
    } catch (error) {
        console.error('Ошибка создания образования:', error);
        if (error.response) {
            console.error('Статус:', error.response.status);
            console.error('Данные:', error.response.data);
        }
        throw error;
    }
};

export const updateEducation = async (id, data) => {
    await fetchCsrfToken();
    try {
        const response = await api.put(`/educations/${id}/`, data);
        return response.data;
    } catch (error) {
        console.error('Ошибка обновления образования:', error);
        if (error.response) {
            console.error('Статус:', error.response.status);
            console.error('Данные:', error.response.data);
        }
        throw error;
    }
};

export const deleteEducation = async (id) => {
    await fetchCsrfToken();
    try {
        const response = await api.delete(`/educations/${id}/`);
        return response.data;
    } catch (error) {
        console.error('Ошибка удаления образования:', error);
        if (error.response) {
            console.error('Статус:', error.response.status);
            console.error('Данные:', error.response.data);
        }
        throw error;
    }
};