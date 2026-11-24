// src/api/basic-settings.js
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

// ===== БАЗОВЫЕ ТЕХНОЛОГИИ =====
export const getBaseTechnologies = async () => {
    try {
        const response = await api.get('/base-technologies/');
        return response.data;
    } catch (error) {
        console.error('Ошибка загрузки базовых технологий:', error);
        throw error;
    }
};

// ===== БАЗОВЫЕ РЕАЛИЗАЦИИ =====
export const getBaseImplementations = async () => {
    try {
        const response = await api.get('/base-implementations/');
        return response.data;
    } catch (error) {
        console.error('Ошибка загрузки базовых реализаций:', error);
        throw error;
    }
};

// ===== БАЗОВЫЕ МЕСТА ОБУЧЕНИЯ =====
export const getBaseInstitutions = async () => {
    try {
        const response = await api.get('/base-institutions/');
        return response.data;
    } catch (error) {
        console.error('Ошибка загрузки базовых мест обучения:', error);
        throw error;
    }
};

// ===== БАЗОВЫЕ ДОЛЖНОСТИ =====
export const getBasePositions = async () => {
    try {
        const response = await api.get('/base-positions/');
        return response.data;
    } catch (error) {
        console.error('Ошибка загрузки базовых должностей:', error);
        throw error;
    }
};

// ===== БАЗОВЫЕ КОМПАНИИ =====
export const getBaseCompanies = async () => {
    try {
        const response = await api.get('/base-companies/');
        return response.data;
    } catch (error) {
        console.error('Ошибка загрузки базовых компаний:', error);
        throw error;
    }
};

// ===== БАЗОВЫЕ СПЕЦИАЛЬНОСТИ =====
export const getBaseSpecialties = async () => {
    try {
        const response = await api.get('/base-specialties/');
        return response.data;
    } catch (error) {
        console.error('Ошибка загрузки базовых специальностей:', error);
        throw error;
    }
};