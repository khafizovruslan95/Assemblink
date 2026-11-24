// src/pages/Header/Header.jsx
import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import LoginModal from './LoginModal';
import { getMyServices } from '../../api/services';
import './Header.css';

// Верхнее меню (навигация по разделам сайта).
// Порядок и подписи задаёт фронт, бэк отдаёт только список кодов.
const NAV_ITEMS = [
  { code: 'news',      label: 'Новости',           to: '/news' },
  { code: 'community', label: 'Сообщество',        to: '/community' },
  { code: 'trading',   label: 'Торговая площадка', to: '/trading' },
  { code: 'partner',   label: 'Стать партнером',   to: '/partner' },
  { code: 'contacts',  label: 'Контакты',          to: '/contacts' },
];

// Пункты выпадающего меню пользователя.
// `to` может быть строкой или функцией от userId.
const DROPDOWN_ITEMS = [
  { code: 'workshop',   label: 'Моя мастерская', to: '/workshop' },
  { code: 'workgroups', label: 'Рабочие группы', to: '/workgroups' },
  { code: 'profile',    label: 'Профиль',        to: (userId) => `/profile/${userId}` },
  { code: 'finance',    label: 'Финансы',        to: '/finance' },
  { code: 'settings',   label: 'Настройки',      to: '/settings' },
  { code: 'friends',    label: 'Друзья',         to: '/friends' },
];

// Все коды обоих меню — используются как fallback, пока бэк не ответил
// (или если бэк недоступен), чтобы не терять пункты навигации.
const ALL_CODES = [
  ...NAV_ITEMS.map((item) => item.code),
  ...DROPDOWN_ITEMS.map((item) => item.code),
];

const Header = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [userId, setUserId] = useState(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Список доступных кодов сервисов (по умолчанию — все, чтобы не мигало)
  const [availableCodes, setAvailableCodes] = useState(ALL_CODES);

  const dropdownRef = useRef(null);

  const toggleDropdown = () => setIsDropdownOpen(!isDropdownOpen);
  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  // Загрузка доступных сервисов с бэка
  const loadServices = () => {
    getMyServices()
      .then((items) => {
        const codes = Array.isArray(items) ? items.map((i) => i.code) : [];
        setAvailableCodes(codes);
      })
      .catch((err) => {
        console.warn('Не удалось загрузить список сервисов:', err);
        setAvailableCodes(ALL_CODES);
      });
  };

  useEffect(() => {
    loadServices();
  }, []);

  // Восстановление сессии из localStorage
  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      try {
        const user = JSON.parse(stored);
        setDisplayName(user.displayName || 'Пользователь');
        setUserId(user.id);
        setIsLoggedIn(true);
      } catch (e) {
        console.warn('Ошибка парсинга user из localStorage');
      }
    }
  }, []);

  // Закрытие дропдауна при клике вне
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isDropdownOpen]);

  const handleLogin = (userData) => {
    setDisplayName(userData.displayName || 'Пользователь');
    setUserId(userData.id);
    setIsLoggedIn(true);
    localStorage.setItem('user', JSON.stringify({
      id: userData.id,
      displayName: userData.displayName || 'Пользователь',
      email: userData.email,
    }));
    closeModal();
    loadServices();
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setDisplayName('');
    setUserId(null);
    setIsDropdownOpen(false);
    localStorage.removeItem('user');
    loadServices();
  };

  const closeDropdown = () => setIsDropdownOpen(false);

  // Видимые пункты
  const visibleNavItems = NAV_ITEMS.filter((item) =>
    availableCodes.includes(item.code)
  );

  const visibleDropdownItems = DROPDOWN_ITEMS.filter((item) => {
    if (!availableCodes.includes(item.code)) return false;
    // Профиль без userId показывать бессмысленно — ссылка будет битая
    if (item.code === 'profile' && !userId) return false;
    return true;
  });

  return (
    <>
      <header className="header">
        <div className="header-inner">
          <Link to="/" className="logo">Assemblink</Link>
          <nav className="nav-links">
            {visibleNavItems.map((item) => (
              <Link key={item.code} to={item.to}>
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="user-area">
            {!isLoggedIn ? (
              <div className="guest-area">
                <button className="guest-login-btn" onClick={openModal}>
                  Вход/Регистрация
                </button>
              </div>
            ) : (
              <div
                className={`user-dropdown ${isDropdownOpen ? 'open' : ''}`}
                ref={dropdownRef}
              >
                <div className="user-btn" onClick={toggleDropdown}>
                  {displayName}
                </div>
                <div className="dropdown-menu">
                  <div className="action-section">
                    {visibleDropdownItems.map((item) => {
                      const to = typeof item.to === 'function'
                        ? item.to(userId)
                        : item.to;
                      return (
                        <Link key={item.code} to={to} onClick={closeDropdown}>
                          {item.label}
                        </Link>
                      );
                    })}
                    {/* «Выйти» — не сервис, показываем всегда */}
                    <a href="#" onClick={handleLogout}>
                      Выйти
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <LoginModal isOpen={isModalOpen} onClose={closeModal} onLogin={handleLogin} />
    </>
  );
};

export default Header;