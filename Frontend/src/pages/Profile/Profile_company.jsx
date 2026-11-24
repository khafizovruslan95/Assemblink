// src/pages/Profile/profile_company.jsx
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import '../Homepage/Homepage.css';
import './Profile_company.css';

// Компонент карточки товара
import Card from '../Homepage/Card_production';

// Иконки (переиспользуем иконки из главной)
import cartIcon from '../Homepage/icons/basket.png';
import favoriteIcon from '../Homepage/icons/favorite.png';
import ordersIcon from '../Homepage/icons/orders.png';
import chatIcon from '../Homepage/icons/chat.png';
import searchIcon from '../Homepage/icons/search.png';

// ===== МОК-ДАННЫЕ =====
const COMPANY = {
  id: 1,
  name: 'ООО «ТехноПром»',
  status: 'Группа компаний', // Единомышленники | Компания | Группа компаний
  industry: 'Машиностроение · Металлообработка',
  logo: null,
  about:
    'Полный цикл металлообработки: от расчёта и проектирования до серийного производства. ' +
    'Работаем с промышленными заказчиками с 2012 года. Собственный конструкторский отдел, ' +
    'современный станочный парк с ЧПУ, аттестованная сварка.',
  rating: 4.8,
  reviews: 128,
  followers: 1240,
  contacts: {
    address: 'г. Москва, ул. Промышленная, 15, стр. 2',
    phone: '+7 (495) 123-45-67',
    email: 'info@technoprom.ru',
    website: 'technoprom.ru',
  },
};

// Технологии: наименование + количество выполненных проектов
const TECHNOLOGIES = [
  { id: 1, name: 'Металлообработка',    count: 42 },
  { id: 2, name: 'ЧПУ-фрезеровка',      count: 28 },
  { id: 3, name: 'Лазерная резка',      count: 35 },
  { id: 4, name: 'Сварка',              count: 51 },
  { id: 5, name: 'Гибка металла',       count: 24 },
  { id: 6, name: 'Порошковая покраска', count: 19 },
];

// Статистика компании
const STATISTICS = [
  { id: 1, value: '1 240',  label: 'Выполненных заказов' },
  { id: 2, value: '98%',    label: 'Заказов в срок' },
  { id: 3, value: '128',    label: 'Отзывов клиентов' },
  { id: 4, value: '62%',    label: 'Повторных обращений' },
  { id: 5, value: '14 лет', label: 'На рынке' },
  { id: 6, value: '4.8',    label: 'Средний рейтинг' },
];

// Изображения для слайдера (пока плейсхолдеры-эмодзи;
// позже сюда придут реальные URL из медиа)
const GALLERY_SLIDES = [
  { id: 1, icon: '🏭', caption: 'Производственный цех' },
  { id: 2, icon: '⚙️', caption: 'Станок с ЧПУ' },
  { id: 3, icon: '🔧', caption: 'Сборочный участок' },
  { id: 4, icon: '🚚', caption: 'Отгрузка готовой партии' },
];

// Категории услуг — только кнопки
const SERVICE_CATEGORIES = [
  { id: 'production',  label: 'Производство' },
  { id: 'development', label: 'Разработка' },
  { id: 'processing',  label: 'Обработка' },
  { id: 'coating',     label: 'Покраска' },
  { id: 'assembly',    label: 'Сборка' },
  { id: 'design',      label: 'Проектирование' },
  { id: 'repair',      label: 'Ремонт' },
  { id: 'testing',     label: 'Испытания' },
];

const PRODUCTS = [
  { id: 1,  name: 'Кронштейн усиленный К-200',   price: 890,   category: 'Металлоконструкции' },
  { id: 2,  name: 'Профиль П-образный, 2 м',     price: 1450,  category: 'Профиль' },
  { id: 3,  name: 'Фланец DN50',                 price: 620,   category: 'Фланцы' },
  { id: 4,  name: 'Опора регулируемая М12',      price: 310,   category: 'Крепёж' },
  { id: 5,  name: 'Кожух защитный 400×300',      price: 3400,  category: 'Кожухи' },
  { id: 6,  name: 'Рама сварная под мотор',      price: 8900,  category: 'Рамы' },
  { id: 7,  name: 'Уголок 50×50, 3 м',           price: 540,   category: 'Профиль' },
  { id: 8,  name: 'Пластина усиливающая 8 мм',   price: 420,   category: 'Металлоконструкции' },
  { id: 9,  name: 'Шпилька М16, 500 мм',         price: 260,   category: 'Крепёж' },
  { id: 10, name: 'Кольцо стопорное Ø60',        price: 180,   category: 'Крепёж' },
  { id: 11, name: 'Фланец DN80',                 price: 780,   category: 'Фланцы' },
  { id: 12, name: 'Кожух вентиляционный 600×400', price: 4200, category: 'Кожухи' },
  { id: 13, name: 'Балка двутавровая, 1 м',      price: 2600,  category: 'Профиль' },
  { id: 14, name: 'Кронштейн Г-образный К-150',  price: 740,   category: 'Металлоконструкции' },
  { id: 15, name: 'Площадка монтажная 200×200',  price: 1120,  category: 'Металлоконструкции' },
  { id: 16, name: 'Рама под редуктор',           price: 7400,  category: 'Рамы' },
];

const TEAM = [
  { id: 1, name: 'Иван Петров',     role: 'Генеральный директор' },
  { id: 2, name: 'Анна Смирнова',   role: 'Коммерческий директор' },
  { id: 3, name: 'Олег Кузнецов',   role: 'Главный инженер' },
  { id: 4, name: 'Мария Волкова',   role: 'Руководитель конструкторского отдела' },
  { id: 5, name: 'Дмитрий Соколов', role: 'Начальник цеха' },
  { id: 6, name: 'Елена Новикова',  role: 'Бухгалтер' },
];

const ARTICLES = [
  { id: 1, title: 'Как выбрать материал для серийной металлообработки', date: '15 марта 2026 · 8 мин', tags: ['Материалы', 'Производство'] },
  { id: 2, title: 'ЧПУ-фрезеровка против литья: что выгоднее для мелкой серии', date: '2 февраля 2026 · 12 мин', tags: ['ЧПУ', 'Технологии', 'Сравнение'] },
  { id: 3, title: 'Сварка алюминия: нюансы и типичные ошибки', date: '10 января 2026 · 6 мин', tags: ['Сварка', 'Алюминий'] },
  { id: 4, title: 'Как мы сократили сроки производства на 30%', date: '25 декабря 2025 · 5 мин', tags: ['Кейс', 'Оптимизация'] },
];

const STATUS_CLASS = {
  'Единомышленники': 'likeminded',
  'Компания': 'company',
  'Группа компаний': 'group',
};

// ===== Компонент слайдера =====
const GallerySlider = ({ slides }) => {
  const [index, setIndex] = useState(0);
  const total = slides.length;

  const goTo = (i) => {
    if (i < 0) i = total - 1;
    if (i >= total) i = 0;
    setIndex(i);
  };

  if (total === 0) return null;

  return (
    <div className="company-gallery-slider">
      <div className="company-gallery-viewport">
        <div
          className="company-gallery-track"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {slides.map((s) => (
            <div key={s.id} className="company-gallery-slide">
              <div className="company-gallery-icon">{s.icon}</div>
              {s.caption && (
                <div className="company-gallery-caption">{s.caption}</div>
              )}
            </div>
          ))}
        </div>

        {total > 1 && (
          <>
            <button
              type="button"
              className="company-gallery-nav prev"
              onClick={() => goTo(index - 1)}
              aria-label="Предыдущее изображение"
            >
              ‹
            </button>
            <button
              type="button"
              className="company-gallery-nav next"
              onClick={() => goTo(index + 1)}
              aria-label="Следующее изображение"
            >
              ›
            </button>
          </>
        )}
      </div>

      {total > 1 && (
        <div className="company-gallery-dots">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              className={`company-gallery-dot ${i === index ? 'active' : ''}`}
              onClick={() => goTo(i)}
              aria-label={`Перейти к изображению ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// Основной компонент
const ProfileCompany = () => {
  const { companyId } = useParams();

  const [currentTab, setCurrentTab] = useState('main');
  const [viewMode, setViewMode] = useState('grid');
  const [category, setCategory] = useState('companies');
  const [searchQuery, setSearchQuery] = useState('');
  const [isFollowing, setIsFollowing] = useState(false);
  const [activeService, setActiveService] = useState(null);

  void companyId;

  const handleCategoryChange = (cat) => setCategory(cat);
  const handleSearch = () => {
    const input = document.getElementById('searchInputCompany');
    if (input) setSearchQuery(input.value);
  };
  const handleSearchKeyPress = (e) => {
    if (e.key === 'Enter') handleSearch();
  };
  const handleTabChange = (tab) => setCurrentTab(tab);
  const handleViewChange = (mode) => setViewMode(mode);
  const handleFollowToggle = () => setIsFollowing((v) => !v);
  const handleWriteChat = () => console.log('Открыть чат с компанией', COMPANY.name);
  const handleServiceClick = (id) => {
    setActiveService((prev) => (prev === id ? null : id));
  };

  const statusSlug = STATUS_CLASS[COMPANY.status] || 'default';

  const productCards = PRODUCTS.map((p) => ({
    id: p.id,
    title: p.name,
    author: COMPANY.name,
    rating: 4.7,
    cost: p.price,
    stock: 10 + (p.id % 5),
  }));

  const renderMainTab = () => (
    <div id="companyMainContent">
      {/* О компании */}
      <div className="info-card">
        <h3 className="section-title">О компании</h3>
        <div className="info-text">{COMPANY.about}</div>
      </div>

      {/* Ряд блоков: Слайдер | Статистика | Технологии | Услуги */}
      <div className="company-main-row">
        {/* Слайдер с изображениями — первый слева, без заголовка */}
        <div className="company-info-block">
          <GallerySlider slides={GALLERY_SLIDES} />
        </div>

        {/* Статистика: сначала название, потом показатель */}
        <div className="company-info-block">
          <div className="company-info-title">Статистика</div>
          <ul className="company-stats-list">
            {STATISTICS.map((s) => (
              <li key={s.id} className="company-stats-item">
                <span className="company-stats-label">{s.label}</span>
                <span className="company-stats-value">{s.value}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Технологии */}
        <div className="company-info-block">
          <div className="company-info-title">Технологии</div>
          <ul className="company-tech-list">
            {TECHNOLOGIES.map((t) => (
              <li key={t.id} className="company-tech-item">
                <span className="company-tech-name">{t.name}</span>
                <span className="company-tech-count">{t.count} проектов</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Услуги — только кнопки */}
        <div className="company-info-block">
          <div className="company-info-title">Услуги</div>
          <div className="company-services-buttons">
            {SERVICE_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`company-services-btn ${activeService === c.id ? 'active' : ''}`}
                onClick={() => handleServiceClick(c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderProductsTab = () => (
    <div className="company-products-grid">
      {productCards.map((p) => (
        <Card key={p.id} project={p} />
      ))}
    </div>
  );

  const renderArticlesTab = () => (
    <div className={`company-articles-grid ${viewMode === 'list' ? 'list-view' : ''}`}>
      {ARTICLES.map((a) => (
        <article key={a.id} className="company-article-card">
          <h4 className="company-article-title">{a.title}</h4>
          <div className="company-article-meta">{a.date}</div>
          <div className="company-article-tags">
            {a.tags.map((t, i) => (
              <span key={i} className="company-tag">{t}</span>
            ))}
          </div>
        </article>
      ))}
    </div>
  );

  const renderTeamTab = () => (
    <div className="company-team-grid">
      {TEAM.map((m) => (
        <div key={m.id} className="company-team-card">
          <div className="company-team-avatar">{m.name.charAt(0)}</div>
          <div className="company-team-name">{m.name}</div>
          <div className="company-team-role">{m.role}</div>
        </div>
      ))}
    </div>
  );

  const renderContactsTab = () => (
    <div id="companyContactsContent">
      <div className="company-info-block">
        <div className="company-info-title">Контакты</div>
        <ul className="company-contacts-list">
          <li><span className="company-contact-key">Адрес</span>{COMPANY.contacts.address}</li>
          <li><span className="company-contact-key">Телефон</span>{COMPANY.contacts.phone}</li>
          <li><span className="company-contact-key">Email</span>{COMPANY.contacts.email}</li>
          <li><span className="company-contact-key">Сайт</span>{COMPANY.contacts.website}</li>
        </ul>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (currentTab) {
      case 'main':     return renderMainTab();
      case 'products': return renderProductsTab();
      case 'articles': return renderArticlesTab();
      case 'team':     return renderTeamTab();
      case 'contacts': return renderContactsTab();
      default:         return null;
    }
  };

  return (
    <div className="company-page">
      <div className="sticky-search">
        <div className="main-container">
          <div className="action-bar">
            <div className="search-wrapper" style={{ flex: 2 }}>
              <input
                type="text"
                id="searchInputCompany"
                placeholder="Поиск товаров, дизайнеров..."
                onKeyPress={handleSearchKeyPress}
              />
              <div className="category-chips">
                <button className={`cat-chip ${category === 'products' ? 'active' : ''}`} onClick={() => handleCategoryChange('products')}>Товары</button>
                <button className={`cat-chip ${category === '3dmodels' ? 'active' : ''}`} onClick={() => handleCategoryChange('3dmodels')}>3D модели</button>
                <button className={`cat-chip ${category === 'people' ? 'active' : ''}`} onClick={() => handleCategoryChange('people')}>Люди</button>
                <button className={`cat-chip ${category === 'companies' ? 'active' : ''}`} onClick={() => handleCategoryChange('companies')}>Компания</button>
              </div>
              <button id="searchBtnCompany" onClick={handleSearch}><img src={searchIcon} alt="Поиск" /></button>
            </div>
            <div className="action-icons">
              <Link to="/basket" className="icon-btn"><img src={cartIcon} alt="Корзина" /></Link>
              <button className="icon-btn"><img src={favoriteIcon} alt="Избранное" /></button>
              <button className="icon-btn"><img src={ordersIcon} alt="Заказы" /></button>
              <Link to="/chat" className="icon-btn"><img src={chatIcon} alt="Сообщения" /></Link>
            </div>
          </div>
        </div>
      </div>

      <div className="main-container">
        <div className="company-layout">
          {/* ЛЕВАЯ КОЛОНКА */}
          <div className="company-left">
            <div className="company-tabs-wrapper">
              <div className="company-tabs">
                <button className={`company-tab ${currentTab === 'main' ? 'active' : ''}`} onClick={() => handleTabChange('main')}>Главная</button>
                <button className={`company-tab ${currentTab === 'products' ? 'active' : ''}`} onClick={() => handleTabChange('products')}>Товары</button>
                <button className={`company-tab ${currentTab === 'articles' ? 'active' : ''}`} onClick={() => handleTabChange('articles')}>Статьи</button>
                <button className={`company-tab ${currentTab === 'team' ? 'active' : ''}`} onClick={() => handleTabChange('team')}>Команда</button>
                <button className={`company-tab ${currentTab === 'contacts' ? 'active' : ''}`} onClick={() => handleTabChange('contacts')}>Контакты</button>

                {currentTab === 'articles' && (
                  <div className="company-view-toggle">
                    <button className={`company-view-btn ${viewMode === 'grid' ? 'active' : ''}`} onClick={() => handleViewChange('grid')}>▦</button>
                    <button className={`company-view-btn ${viewMode === 'list' ? 'active' : ''}`} onClick={() => handleViewChange('list')}>☰</button>
                  </div>
                )}
              </div>

              <div className="company-content">
                {renderContent()}
              </div>
            </div>
          </div>

          {/* ПРАВАЯ КОЛОНКА */}
          <div className="company-right">
            <div className="company-logo-wrapper">
              <div className="company-logo-square">
                {COMPANY.logo ? (
                  <img src={COMPANY.logo} alt={COMPANY.name} />
                ) : (
                  <span className="company-logo-placeholder">🏢</span>
                )}
              </div>
            </div>

            <div className="company-name">{COMPANY.name}</div>

            <span className={`company-status company-status-${statusSlug}`}>
              {COMPANY.status}
            </span>

            <div className="company-industry">{COMPANY.industry}</div>

            <div className="company-metrics">
              <div className="company-metric">
                <div className="company-metric-value">★ {COMPANY.rating}</div>
                <div className="company-metric-label">{COMPANY.reviews} отзывов</div>
              </div>
              <div className="company-metric">
                <div className="company-metric-value">{COMPANY.followers}</div>
                <div className="company-metric-label">подписчиков</div>
              </div>
            </div>

            <button className="company-chat-btn" onClick={handleWriteChat}>Написать в чат</button>
            <button
              className={`company-follow-btn ${isFollowing ? 'active' : ''}`}
              onClick={handleFollowToggle}
            >
              {isFollowing ? 'Вы подписаны' : 'Подписаться'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileCompany;