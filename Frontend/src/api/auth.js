// src/api/auth.js
import axios from 'axios';

const authApi = axios.create({
    baseURL: '/api',
    withCredentials: true,
    xsrfCookieName: 'csrftoken',
    xsrfHeaderName: 'X-CSRFToken',
});

function getCSRFToken() {
    const name = 'csrftoken';
    const cookies = document.cookie.split(';');
    for (let cookie of cookies) {
        const [key, value] = cookie.trim().split('=');
        if (key === name) return value;
    }
    return null;
}

authApi.interceptors.request.use(config => {
    const token = getCSRFToken();
    if (token) {
        config.headers['X-CSRFToken'] = token;
    }
    return config;
}, error => Promise.reject(error));

export const fetchCsrfToken = async () => {
    try {
        await authApi.get('/csrf/');
        console.log('CSRF-токен получен');
    } catch (error) {
        console.error('Ошибка получения CSRF-токена:', error);
        throw error;
    }
};

export const registerUser = async (email, password, displayName) => {
    try {
        const response = await authApi.post('/register/', {
            email,
            password,
            display_name: displayName,
        });
        return response.data;
    } catch (error) {
        console.error('Ошибка при регистрации:', error);
        console.error('Ответ сервера (если есть):', error.response);
        console.error('Данные ошибки:', error.response?.data);
        if (error.response && error.response.data) {
            const errorData = error.response.data;
            let message = 'Ошибка регистрации.';
            if (typeof errorData === 'string') {
                message = errorData;
            } else if (errorData.email) {
                message = `Email: ${errorData.email.join(' ')}`;
            } else if (errorData.password) {
                message = `Пароль: ${errorData.password.join(' ')}`;
            } else if (errorData.display_name) {
                message = `Имя: ${errorData.display_name.join(' ')}`;
            } else {
                message = JSON.stringify(errorData);
            }
            throw new Error(message);
        }
        throw new Error('Не удалось соединиться с сервером.');
    }
};

export const loginUser = async (email, password) => {
    await fetchCsrfToken();
    try {
        const response = await authApi.post('/login/', { email, password });
        return response.data;
    } catch (error) {
        console.error('Ошибка при входе:', error);
        console.error('Ответ сервера (если есть):', error.response);
        console.error('Данные ошибки:', error.response?.data);
        if (error.response && error.response.data) {
            const msg = error.response.data.detail || error.response.data.message || 'Ошибка входа.';
            throw new Error(msg);
        }
        throw new Error('Не удалось соединиться с сервером.');
    }
};

// Получить данные текущего пользователя (включая текущий avatar)
export const getCurrentUser = async () => {
    const response = await authApi.get('/me/');
    return response.data;
};