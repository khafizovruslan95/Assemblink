import './App.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { fetchCsrfToken } from './api/auth.js'   // импорт

// Получаем CSRF-токен при загрузке приложения (один раз)
fetchCsrfToken().catch(err => console.warn('Не удалось получить CSRF-токен:', err));

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)