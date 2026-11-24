import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import '../Homepage/Homepage.css';
import './Trading.css';

// Иконки
import cartIcon from '../Homepage/icons/basket.png';
import favoriteIcon from '../Homepage/icons/favorite.png';
import ordersIcon from '../Homepage/icons/orders.png';
import chatIcon from '../Homepage/icons/chat.png';
import notificationsIcon from '../Homepage/icons/notifications.png';
import searchIcon from '../Homepage/icons/search.png';

// Демо-данные для торговой площадки
const allItems = [
  { id: 1, title: "Консультация по схемотехнике", desc: "Помощь в разработке электронных устройств", icon: "🔧", category: "development" },
  { id: 2, title: "Разработка ПО для IoT", desc: "Создание прошивок и облачных решений", icon: "💻", category: "development" },
  { id: 3, title: "Дизайн корпусов под заказ", desc: "3D-моделирование и подготовка к печати", icon: "🎨", category: "development" },
  { id: 4, title: "Сборка плат под ключ", desc: "Монтаж компонентов", icon: "🔌", category: "development" },
  { id: 5, title: "Композитные пластики", desc: "Углепластик, стеклопластик, листы", icon: "🧪", category: "materials" },
  { id: 6, title: "Металлопрокат", desc: "Сталь, алюминий, титан", icon: "⚙️", category: "materials" },
  { id: 7, title: "3D-пластик PLA/ABS", desc: "Филиамент для 3D-печати", icon: "🖨️", category: "materials" },
  { id: 8, title: "Стеклопластик листовой", desc: "Размеры до 2x3 м", icon: "🧪", category: "materials" },
  { id: 9, title: "Лазерная резка металла", desc: "Высокая точность, любые формы", icon: "🔦", category: "production" },
  { id: 10, title: "Фрезеровка деталей", desc: "3-х и 5-осевая обработка", icon: "🔩", category: "production" },
  { id: 11, title: "3D-печать прототипов", desc: "FDM, SLA, SLS технологии", icon: "📦", category: "production" },
  { id: 12, title: "Линейное производство", desc: "Серийный выпуск деталей", icon: "🏭", category: "production" },
  { id: 13, title: "Экспресс-доставка по РФ", desc: "От 1 дня, отслеживание", icon: "🚚", category: "delivery" },
  { id: 14, title: "Международная доставка", desc: "Таможенное оформление", icon: "✈️", category: "delivery" },
  { id: 15, title: "Складское хранение", desc: "Ответственное хранение", icon: "🏪", category: "delivery" }
];

const categories = [
  { key: 'all', label: 'Все' },
  { key: 'development', label: 'Разработка' },
  { key: 'materials', label: 'Материалы' },
  { key: 'production', label: 'Производство' },
  { key: 'delivery', label: 'Доставка' },
];

const Trading = () => {
  const [items] = useState(allItems);
  const [currentCategory, setCurrentCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  // Фильтрация
  const getFilteredItems = () => {
    let filtered = [...items];
    if (currentCategory !== 'all') {
      filtered = filtered.filter(item => item.category === currentCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(item =>
        item.title.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q)
      );
    }
    return filtered;
  };

  const filteredItems = getFilteredItems();

  // Обработчики
  const handleCategoryChange = (catKey) => setCurrentCategory(catKey);
  const handleSearch = () => {
    const input = document.getElementById('tradingSearchInput');
    if (input) setSearchQuery(input.value);
  };
  const handleSearchKeyPress = (e) => {
    if (e.key === 'Enter') handleSearch();
  };
  const togglePanel = () => setIsPanelOpen(!isPanelOpen);
  const closePanel = () => setIsPanelOpen(false);

  const handleCardClick = (item, e) => {
    if (e.target.tagName !== 'BUTTON') {
      alert(`Открыть карточку: ${item.title}\n(страница в разработке)`);
    } else {
      alert(`Переход к заказу услуги: ${item.title}`);
    }
  };

  return (
    <div className="trading-page">
      {/* Строка поиска */}
      <div className="sticky-search">
        <div className="main-container">
          <div className="action-bar">
            <button className="filter-btn" onClick={togglePanel}>Фильтр</button>
            <div className="search-wrapper">
              <input
                type="text"
                id="tradingSearchInput"
                placeholder="Поиск услуг и предложений..."
                onKeyPress={handleSearchKeyPress}
              />
              <div className="category-chips">
                <button className="cat-chip active">Все услуги</button>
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
      <div className="trading-content">
        <div className="trading-tabs">
          {categories.map(cat => (
            <button
              key={cat.key}
              className={`trading-tab ${currentCategory === cat.key ? 'active' : ''}`}
              onClick={() => handleCategoryChange(cat.key)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="trading-list">
          {filteredItems.length === 0 ? (
            <div className="no-results-trading">✨ Ничего не найдено. Попробуйте другие фильтры.</div>
          ) : (
            filteredItems.map(item => (
              <div
                key={item.id}
                className="trading-card"
                onClick={(e) => handleCardClick(item, e)}
              >
                <div className="trading-card-icon">{item.icon}</div>
                <div className="trading-card-info">
                  <div className="trading-card-title">{item.title}</div>
                  <div className="trading-card-desc">{item.desc}</div>
                </div>
                <div className="trading-card-action">
                  <button className="trading-card-btn">Подробнее</button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Панель фильтра (заглушка) */}
      <div className={`slide-panel ${isPanelOpen ? 'open' : ''}`}>
        <div className="panel-header">
          <span>Фильтры</span>
          <button className="close-panel" onClick={closePanel}>✕</button>
        </div>
        <div className="panel-content">
          <div className="filter-group">
            <label>Категория</label>
            <div className="custom-select">
              <div className="select-trigger">Выберите категорию</div>
              <div className="select-dropdown">
                {categories.map(cat => (
                  <label key={cat.key} className="select-option">
                    <input
                      type="checkbox"
                      checked={currentCategory === cat.key}
                      onChange={() => handleCategoryChange(cat.key)}
                    />
                    {cat.label}
                  </label>
                ))}
              </div>
            </div>
          </div>
          <div className="panel-actions">
            <button className="apply-btn" onClick={closePanel}>Применить</button>
            <button className="reset-btn" onClick={() => { setCurrentCategory('all'); setSearchQuery(''); closePanel(); }}>Сбросить</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Trading;