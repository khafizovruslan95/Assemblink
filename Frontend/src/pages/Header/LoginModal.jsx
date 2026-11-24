// src/components/LoginModal.jsx
import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { registerUser, loginUser } from '../../api/auth'; // импорт обеих функций
import './LoginModal.css';

const LoginModal = ({ isOpen, onClose, onLogin }) => {
  const [mode, setMode] = useState('login'); // 'login' или 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const modalRef = useRef(null);

  // Сброс формы при открытии/закрытии
  useEffect(() => {
    if (!isOpen) {
      setEmail('');
      setPassword('');
      setDisplayName('');
      setError('');
      setMode('login');
      setIsLoading(false);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Валидация
    if (!email.trim() || !password.trim()) {
      setError('Заполните все поля.');
      setIsLoading(false);
      return;
    }
    if (mode === 'register' && !displayName.trim()) {
      setError('Укажите отображаемое имя.');
      setIsLoading(false);
      return;
    }

    try {
      if (mode === 'register') {
        // Регистрация
        const userData = await registerUser(email, password, displayName);
        onLogin({
          email: userData.email,
          displayName: userData.display_name,
          id: userData.id,
        });
        onClose();
      } else {
        // Вход (теперь реальный)
        const userData = await loginUser(email, password);
        onLogin({
          email: userData.email,
          displayName: userData.display_name,
          id: userData.id,
        });
        onClose();
      }
    } catch (err) {
      setError(err.message || 'Произошла ошибка. Попробуйте позже.');
    } finally {
      setIsLoading(false);
    }
  };

  const switchMode = (newMode) => {
    setMode(newMode);
    setError('');
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-window" ref={modalRef}>
        <button className="modal-close" onClick={onClose} aria-label="Закрыть">
          ×
        </button>
        <h2 className="modal-title">
          {mode === 'login' ? 'Вход в Assemblink' : 'Регистрация в Assemblink'}
        </h2>
        <form className="modal-form" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div className="form-group">
              <label htmlFor="displayName">Отображаемое имя</label>
              <input
                type="text"
                id="displayName"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Иван Петров"
                required
              />
            </div>
          )}
          <div className="form-group">
            <label htmlFor="email">Электронная почта</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@mail.ru"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Пароль</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          {error && <div className="modal-error">{error}</div>}
          <button type="submit" className="modal-submit-btn" disabled={isLoading}>
            {isLoading ? 'Подождите...' : mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
          </button>
        </form>
        <div className="modal-footer">
          {mode === 'login' ? (
            <>
              <a href="#" className="modal-link" onClick={(e) => { e.preventDefault(); switchMode('register'); }}>
                Нет аккаунта? Зарегистрироваться
              </a>
              <span className="modal-divider">|</span>
              <a href="#" className="modal-link">Забыли пароль?</a>
            </>
          ) : (
            <>
              <a href="#" className="modal-link" onClick={(e) => { e.preventDefault(); switchMode('login'); }}>
                Уже есть аккаунт? Войти
              </a>
            </>
          )}
        </div>
      </div>
    </div>,
    document.getElementById('modal-root') || document.body
  );
};

export default LoginModal;