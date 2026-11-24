import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import '../Homepage/Homepage.css';
import './Community.css';

// Иконки
import cartIcon from '../Homepage/icons/basket.png';
import favoriteIcon from '../Homepage/icons/favorite.png';
import ordersIcon from '../Homepage/icons/orders.png';
import chatIcon from '../Homepage/icons/chat.png';
import notificationsIcon from '../Homepage/icons/notifications.png';
import searchIcon from '../Homepage/icons/search.png';

// Демо-данные участников сообщества (люди и компании)
const initialMembers = [
  // Люди
  {
    id: 1,
    type: 'person',
    name: 'Алина Соболева',
    avatar: '👩‍💻',
    specialization: 'Промышленный дизайнер',
    followers: 1240,
    projects: 18,
    rating: 4.8,
    isFollowed: false,
  },
  {
    id: 2,
    type: 'person',
    name: 'Марат Хусаинов',
    avatar: '👨‍🔧',
    specialization: 'Инженер-робототехник',
    followers: 850,
    projects: 12,
    rating: 4.6,
    isFollowed: true,
  },
  {
    id: 3,
    type: 'person',
    name: 'Екатерина Воронцова',
    avatar: '👩‍🎨',
    specialization: '3D-художник',
    followers: 2100,
    projects: 25,
    rating: 4.9,
    isFollowed: false,
  },
  {
    id: 4,
    type: 'person',
    name: 'Дмитрий Белов',
    avatar: '👨‍💻',
    specialization: 'Разработчик ПО',
    followers: 560,
    projects: 8,
    rating: 4.3,
    isFollowed: false,
  },
  {
    id: 5,
    type: 'person',
    name: 'София Романова',
    avatar: '👩‍🔬',
    specialization: 'Материаловед',
    followers: 320,
    projects: 6,
    rating: 4.2,
    isFollowed: false,
  },
  {
    id: 6,
    type: 'person',
    name: 'Артём Колесников',
    avatar: '🧑‍🏫',
    specialization: 'Преподаватель CAD',
    followers: 980,
    projects: 10,
    rating: 4.7,
    isFollowed: false,
  },
  // Компании
  {
    id: 7,
    type: 'company',
    name: 'Инжениум',
    avatar: '🏢',
    specialization: 'Разработка промышленного оборудования',
    followers: 3450,
    projects: 45,
    rating: 4.9,
    isFollowed: false,
  },
  {
    id: 8,
    type: 'company',
    name: 'Роботикс Лаб',
    avatar: '🤖',
    specialization: 'Робототехника и автоматизация',
    followers: 2800,
    projects: 32,
    rating: 4.7,
    isFollowed: true,
  },
  {
    id: 9,
    type: 'company',
    name: 'Дизайн-бюро 5.0',
    avatar: '🎨',
    specialization: 'Промышленный дизайн и прототипирование',
    followers: 1900,
    projects: 22,
    rating: 4.6,
    isFollowed: false,
  },
  {
    id: 10,
    type: 'company',
    name: 'Техноспектр',
    avatar: '🔬',
    specialization: 'Оптические системы и сенсоры',
    followers: 1200,
    projects: 15,
    rating: 4.4,
    isFollowed: false,
  },
  {
    id: 11,
    type: 'company',
    name: 'Аддитивные решения',
    avatar: '🖨️',
    specialization: '3D-печать и аддитивные технологии',
    followers: 2200,
    projects: 28,
    rating: 4.8,
    isFollowed: false,
  },
  {
    id: 12,
    type: 'company',
    name: 'Нейротек',
    avatar: '🧠',
    specialization: 'Нейроинтерфейсы и ИИ',
    followers: 1600,
    projects: 20,
    rating: 4.5,
    isFollowed: false,
  },
];

const Community = () => {
  const [members, setMembers] = useState(initialMembers);
  const [category, setCategory] = useState('all'); // 'all', 'people', 'companies'
  const [searchQuery, setSearchQuery] = useState('');
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  // Фильтрация участников
  const getFilteredMembers = () => {
    let filtered = [...members];
    if (category === 'people') {
      filtered = filtered.filter(m => m.type === 'person');
    } else if (category === 'companies') {
      filtered = filtered.filter(m => m.type === 'company');
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(m =>
        m.name.toLowerCase().includes(q) ||
        m.specialization.toLowerCase().includes(q)
      );
    }
    return filtered;
  };

  const filteredMembers = getFilteredMembers();

  // Обработчики
  const handleCategoryChange = (cat) => setCategory(cat);
  const handleSearch = () => {
    const input = document.getElementById('communitySearchInput');
    if (input) setSearchQuery(input.value);
  };
  const handleSearchKeyPress = (e) => {
    if (e.key === 'Enter') handleSearch();
  };
  const togglePanel = () => setIsPanelOpen(!isPanelOpen);
  const closePanel = () => setIsPanelOpen(false);

  const handleFollow = (id) => {
    setMembers(prev =>
      prev.map(m =>
        m.id === id ? { ...m, isFollowed: !m.isFollowed } : m
      )
    );
  };

  const formatNumber = (num) => {
    return num > 9999 ? (num/1000).toFixed(1) + 'K' : num.toString();
  };

  return (
    <div className="community-page">
      {/* Строка поиска */}
      <div className="sticky-search">
        <div className="main-container">
          <div className="action-bar">
            <button className="filter-btn" onClick={togglePanel}>Фильтр</button>
            <div className="search-wrapper">
              <input
                type="text"
                id="communitySearchInput"
                placeholder="Поиск участников..."
                onKeyPress={handleSearchKeyPress}
              />
              <div className="category-chips" id="categoryChips">
                <button
                  className={`cat-chip ${category === 'all' ? 'active' : ''}`}
                  onClick={() => handleCategoryChange('all')}
                >
                  Все
                </button>
                <button
                  className={`cat-chip ${category === 'people' ? 'active' : ''}`}
                  onClick={() => handleCategoryChange('people')}
                >
                  Люди
                </button>
                <button
                  className={`cat-chip ${category === 'companies' ? 'active' : ''}`}
                  onClick={() => handleCategoryChange('companies')}
                >
                  Компании
                </button>
              </div>
              <button id="searchBtn" onClick={handleSearch}>
                <img src={searchIcon} alt="Поиск" />
              </button>
            </div>
            <div className="action-icons">
              <Link to="/basket" className="icon-btn" title="Корзина">
                <img src={cartIcon} alt="Корзина" />
              </Link>
              <button className="icon-btn" title="Избранное">
                <img src={favoriteIcon} alt="Избранное" />
              </button>
              <button className="icon-btn" title="Заказы">
                <img src={ordersIcon} alt="Заказы" />
              </button>
              <button className="icon-btn" title="Сообщения">
                <img src={chatIcon} alt="Сообщения" />
              </button>
              <button className="icon-btn" title="Уведомления">
                <img src={notificationsIcon} alt="Уведомления" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Основной контент */}
      <div className="main-container">
        <div className="main-content-row">
          <div className="content-wrapper" id="contentWrapper">
            <div className="community-grid" id="communityGrid">
              {filteredMembers.length === 0 ? (
                <div className="no-results-community">✨ Участников не найдено. Попробуйте другие фильтры.</div>
              ) : (
                filteredMembers.map(member => (
                  <div key={member.id} className="community-card">
                    <div className="community-avatar">{member.avatar}</div>
                    <div className="community-info">
                      <div className="community-name">
                        {member.name}
                        {member.type === 'company' && <span className="company-badge">Компания</span>}
                      </div>
                      <div className="community-specialization">{member.specialization}</div>
                      <div className="community-stats">
                        <span>👥 {formatNumber(member.followers)}</span>
                        <span>📁 {member.projects} проектов</span>
                        <span>⭐ {member.rating}</span>
                      </div>
                      <div className="community-actions">
                        <button
                          className={`follow-btn ${member.isFollowed ? 'following' : ''}`}
                          onClick={() => handleFollow(member.id)}
                        >
                          {member.isFollowed ? '✔️ Подписан' : '➕ Подписаться'}
                        </button>
                        <button className="chat-btn-small" title="Написать">💬</button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Боковая панель с рекламой */}
          <div className="ad-sidebar">
            <div className="ad-title">Реклама</div>
            <div className="ad-banner">
              <span>🚀</span>
              <div className="ad-text">Продвижение вашего стартапа<br />на Техно-хаб</div>
              <button className="ad-button">Узнать больше</button>
            </div>
            <div className="ad-banner">
              <span>💡</span>
              <div className="ad-text">Курсы по 3D моделированию<br />скидка 20%</div>
              <button className="ad-button">Записаться</button>
            </div>
          </div>
        </div>
      </div>

      {/* Панель фильтра (заглушка) */}
      <div className={`slide-panel ${isPanelOpen ? 'open' : ''}`} id="slidePanel">
        <div className="panel-header">
          <span>Фильтры</span>
          <button className="close-panel" onClick={closePanel}>✕</button>
        </div>
        <div className="panel-content">
          <div className="filter-group">
            <label>Тип участника</label>
            <div className="custom-select">
              <div className="select-trigger">Выберите тип</div>
              <div className="select-dropdown">
                <label className="select-option"><input type="checkbox" checked={category === 'all'} onChange={() => handleCategoryChange('all')} /> Все</label>
                <label className="select-option"><input type="checkbox" checked={category === 'people'} onChange={() => handleCategoryChange('people')} /> Люди</label>
                <label className="select-option"><input type="checkbox" checked={category === 'companies'} onChange={() => handleCategoryChange('companies')} /> Компании</label>
              </div>
            </div>
          </div>
          <div className="panel-actions">
            <button className="apply-btn" onClick={closePanel}>Применить</button>
            <button className="reset-btn" onClick={() => { setCategory('all'); setSearchQuery(''); closePanel(); }}>Сбросить</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Community;