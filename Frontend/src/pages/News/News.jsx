import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../Homepage/Homepage.css';
import './News.css';

// Иконки
import cartIcon from '../Homepage/icons/basket.png';
import favoriteIcon from '../Homepage/icons/favorite.png';
import ordersIcon from '../Homepage/icons/orders.png';
import chatIcon from '../Homepage/icons/chat.png';
import notificationsIcon from '../Homepage/icons/notifications.png';
import searchIcon from '../Homepage/icons/search.png';

// Демо-данные новостей
const initialNewsData = [
  {
    id: 1,
    title: "Техно-хаб открывает новый центр разработки в Иннополисе",
    excerpt: "Компания объявила о запуске центра исследований и разработок, который займется AI-решениями для промышленности. В центре будут работать 50 специалистов.",
    fullText: "Техно-хаб, ведущий маркетплейс инновационных технологий, объявил об открытии нового центра разработки в Иннополисе. Центр будет специализироваться на искусственном интеллекте для промышленности. Планируется создать 50 рабочих мест для инженеров и исследователей. Открытие запланировано на сентябрь 2025 года.",
    category: "company",
    date: "2025-05-15",
    icon: "🏭",
    views: 0,
    likes: 0,
    liked: false,
  },
  {
    id: 2,
    title: "Представлен интеллектуальный датчик X2 с поддержкой 5G",
    excerpt: "Новое устройство позволяет передавать данные в реальном времени с минимальной задержкой. Датчик уже доступен для предзаказа.",
    fullText: "Компания Техно-хаб представила новый датчик X2 с интеграцией 5G. Он обеспечивает передачу данных с задержкой менее 1 мс, что идеально для промышленного интернета вещей. Датчик имеет встроенную защиту от помех и энергопотребление на 30% ниже предыдущей модели. Предзаказ открыт с 1 июня.",
    category: "product",
    date: "2025-05-10",
    icon: "📡",
    views: 0,
    likes: 0,
    liked: false,
  },
  {
    id: 3,
    title: "Техно-хаб стал резидентом Сколково",
    excerpt: "Компания получила статус резидента инновационного центра, что откроет доступ к грантам и налоговым льготам.",
    fullText: "Техно-хаб успешно прошёл конкурсный отбор и стал резидентом инновационного центра Сколково. Это даст компании доступ к грантам на НИОКР, налоговые льготы и менторскую поддержку. Резидентство также упростит привлечение инвестиций.",
    category: "company",
    date: "2025-05-05",
    icon: "🚀",
    views: 0,
    likes: 0,
    liked: false,
  },
  {
    id: 4,
    title: "Вебинар: «Современные подходы к 3D-печати металлом»",
    excerpt: "Приглашаем инженеров и дизайнеров на бесплатный вебинар с демонстрацией реальных кейсов. Регистрация открыта.",
    fullText: "26 мая 2025 года состоится бесплатный вебинар от Техно-хаб, посвящённый металлической 3D-печати. Эксперты расскажут о выборе материалов, постобработке и экономической эффективности. Будут показаны реальные кейсы из авиации и медицины. Регистрация доступна на сайте.",
    category: "event",
    date: "2025-04-28",
    icon: "🎥",
    views: 0,
    likes: 0,
    liked: false,
  },
  {
    id: 5,
    title: "Запущена программа лояльности для партнёров",
    excerpt: "Постоянные клиенты получат дополнительные скидки и привилегии при заказе компонентов. Условия участия на сайте.",
    fullText: "Техно-хаб запускает программу лояльности для партнёров. В зависимости от объёма заказов предоставляются скидки до 15%, бесплатная доставка, а также доступ к эксклюзивным новинкам. Участники программы также получают приоритетную техническую поддержку.",
    category: "company",
    date: "2025-04-20",
    icon: "🤝",
    views: 0,
    likes: 0,
    liked: false,
  },
  {
    id: 6,
    title: "Обновление платформы: теперь с поддержкой цифровых двойников",
    excerpt: "Платформа Техно-хаб позволяет создавать виртуальные копии производственных линий для моделирования и оптимизации.",
    fullText: "На платформе Техно-хаб появился новый модуль «Цифровые двойники». Он позволяет создавать точные 3D-модели производственных линий, проводить симуляцию и оптимизацию без остановки реального производства. Функция доступна всем пользователям с премиум-подпиской.",
    category: "tech",
    date: "2025-04-15",
    icon: "💻",
    views: 0,
    likes: 0,
    liked: false,
  },
  {
    id: 7,
    title: "Участие в выставке «Иннопром-2025»",
    excerpt: "Приходите на наш стенд, чтобы увидеть новинки и обсудить сотрудничество. Ждём вас 20-23 мая.",
    fullText: "Техно-хаб примет участие в международной выставке Иннопром-2025, которая пройдёт в Екатеринбурге с 20 по 23 мая. На стенде будут представлены последние разработки в области робототехники, нейроинтерфейсов и 3D-печати. Приглашаем партнёров и клиентов для личного общения.",
    category: "event",
    date: "2025-04-10",
    icon: "📅",
    views: 0,
    likes: 0,
    liked: false,
  },
  {
    id: 8,
    title: "Новая версия мобильного приложения для управления заказами",
    excerpt: "Улучшенный интерфейс и возможность отслеживания статуса заказа в реальном времени. Обновите приложение.",
    fullText: "Вышло обновление мобильного приложения Техно-хаб до версии 3.0. Добавлен экран отслеживания заказов в реальном времени, упрощён процесс оформления, улучшена производительность. Обновление доступно в App Store и Google Play.",
    category: "product",
    date: "2025-04-05",
    icon: "📱",
    views: 0,
    likes: 0,
    liked: false,
  },
];

// Категории для фильтра
const categories = [
  { key: 'all', label: 'Все' },
  { key: 'company', label: 'Компания' },
  { key: 'product', label: 'Продукты' },
  { key: 'event', label: 'Мероприятия' },
  { key: 'tech', label: 'Технологии' },
];

// Эмодзи для слайдера
const sliderImages = ['🏭', '📡', '🚀', '🎥'];

const NewsPage = () => {
  // Состояния
  const [news, setNews] = useState(() => {
    // Загружаем данные из localStorage при первом рендере
    const saved = localStorage.getItem('newsData');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Восстанавливаем флаг liked из отдельного хранилища
        const likedMap = JSON.parse(localStorage.getItem('likedNews') || '{}');
        return parsed.map(item => ({
          ...item,
          liked: likedMap[item.id] || false,
        }));
      } catch {
        return initialNewsData;
      }
    }
    return initialNewsData;
  });

  const [currentCategory, setCurrentCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedNews, setSelectedNews] = useState(null);
  const [sliderIndex, setSliderIndex] = useState(0);
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  // Сохраняем новости в localStorage при изменении
  useEffect(() => {
    localStorage.setItem('newsData', JSON.stringify(news));
    // Сохраняем лайки отдельно
    const likedMap = {};
    news.forEach(item => {
      if (item.liked) likedMap[item.id] = true;
    });
    localStorage.setItem('likedNews', JSON.stringify(likedMap));
  }, [news]);

  // Фильтрация новостей
  const getFilteredNews = () => {
    let filtered = [...news];
    if (currentCategory !== 'all') {
      filtered = filtered.filter(n => n.category === currentCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(n =>
        n.title.toLowerCase().includes(q) ||
        n.excerpt.toLowerCase().includes(q) ||
        n.fullText.toLowerCase().includes(q)
      );
    }
    return filtered;
  };

  const filteredNews = getFilteredNews();

  // Обработчики
  const handleCategoryClick = (catKey) => {
    setCurrentCategory(catKey);
  };

  const handleSearch = () => {
    const input = document.getElementById('newsSearchInput');
    if (input) setSearchQuery(input.value);
  };

  const handleSearchKeyPress = (e) => {
    if (e.key === 'Enter') handleSearch();
  };

  const openModal = (newsItem) => {
    // Увеличиваем просмотры
    const updated = news.map(item =>
      item.id === newsItem.id ? { ...item, views: (item.views || 0) + 1 } : item
    );
    setNews(updated);
    setSelectedNews({ ...newsItem, views: (newsItem.views || 0) + 1 });
    setIsModalOpen(true);
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedNews(null);
    document.body.style.overflow = '';
  };

  const handleLike = () => {
    if (!selectedNews) return;
    const updatedNews = news.map(item => {
      if (item.id === selectedNews.id) {
        const newLiked = !item.liked;
        return {
          ...item,
          liked: newLiked,
          likes: newLiked ? (item.likes || 0) + 1 : (item.likes || 0) - 1,
        };
      }
      return item;
    });
    setNews(updatedNews);
    // Обновляем выбранную новость в модалке
    const updatedSelected = updatedNews.find(item => item.id === selectedNews.id);
    setSelectedNews(updatedSelected);
  };

  const handleFeedback = () => {
    const comment = prompt('Оставьте ваш отзыв или пожелание (отправится на почту компании):');
    if (comment && comment.trim() !== '') {
      alert('Спасибо за ваш отзыв! Он отправлен администрации.');
      // Здесь можно добавить реальный запрос к API
    } else if (comment !== null) {
      alert('Вы не ввели текст сообщения.');
    }
  };

  // Слайдер
  const goToSlide = (index) => {
    if (index < 0) index = sliderImages.length - 1;
    if (index >= sliderImages.length) index = 0;
    setSliderIndex(index);
  };

  const togglePanel = () => setIsPanelOpen(!isPanelOpen);
  const closePanel = () => setIsPanelOpen(false);

  // Форматирование даты
  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  // Получение названия категории
  const getCategoryLabel = (key) => {
    const found = categories.find(c => c.key === key);
    return found ? found.label : key;
  };

  return (
    <div className="news-page">
      {/* Строка поиска (как на главной) */}
      <div className="sticky-search">
        <div className="main-container">
          <div className="action-bar">
            <button className="filter-btn" onClick={togglePanel}>Фильтр</button>
            <div className="search-wrapper">
              <input
                type="text"
                id="newsSearchInput"
                placeholder="Поиск новостей..."
                onKeyPress={handleSearchKeyPress}
              />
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

      {/* Полноэкранный слайдер */}
      <div className="news-fullwidth-slider">
        <div className="news-slider-container">
          <div className="news-slider-arrow" onClick={() => goToSlide(sliderIndex - 1)}>◀</div>
          <div className="news-slider-frame">{sliderImages[sliderIndex]}</div>
          <div className="news-slider-arrow" onClick={() => goToSlide(sliderIndex + 1)}>▶</div>
        </div>
        <div className="news-slider-dots">
          {sliderImages.map((_, idx) => (
            <div
              key={idx}
              className={`news-dot ${idx === sliderIndex ? 'active' : ''}`}
              onClick={() => goToSlide(idx)}
            />
          ))}
        </div>
      </div>

      {/* Основной контент новостей */}
      <div className="news-content-wrapper">
        <div className="news-header">
          <h1>Новости компании</h1>
        </div>

        <div className="news-filters">
          <div className="category-chips-news">
            {categories.map(cat => (
              <button
                key={cat.key}
                className={`cat-chip-news ${currentCategory === cat.key ? 'active' : ''}`}
                onClick={() => handleCategoryClick(cat.key)}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="news-grid">
          {filteredNews.length === 0 ? (
            <div className="no-results-news">✨ Новостей не найдено. Попробуйте другие фильтры.</div>
          ) : (
            filteredNews.map(item => (
              <div
                key={item.id}
                className="news-card"
                onClick={() => openModal(item)}
              >
                <div className="news-img">{item.icon}</div>
                <div className="news-content">
                  <span className="news-category">{getCategoryLabel(item.category)}</span>
                  <div className="news-date">{formatDate(item.date)}</div>
                  <div className="news-title">{item.title}</div>
                  <div className="news-excerpt">{item.excerpt}</div>
                  <div className="read-more">Читать далее →</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Модальное окно */}
      {isModalOpen && selectedNews && (
        <div className="news-modal-overlay active" onClick={closeModal}>
          <div className="news-modal-container" onClick={(e) => e.stopPropagation()}>
            <button className="news-modal-close" onClick={closeModal}>&times;</button>
            <div className="news-modal-img">{selectedNews.icon}</div>
            <div className="news-modal-content">
              <div className="news-modal-category">{getCategoryLabel(selectedNews.category)}</div>
              <div className="news-modal-date">{formatDate(selectedNews.date)}</div>
              <div className="news-modal-title">{selectedNews.title}</div>
              <div className="news-modal-full-text">{selectedNews.fullText}</div>
              <div className="news-modal-stats">
                <div className="news-stat-item">
                  👁️ <span>{selectedNews.views || 0}</span> просмотров
                </div>
                <button
                  className={`news-like-btn ${selectedNews.liked ? 'liked' : ''}`}
                  onClick={handleLike}
                >
                  ❤️ <span>{selectedNews.likes || 0}</span>
                </button>
                <button className="news-feedback-btn" onClick={handleFeedback}>
                  📩 Обратная связь
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Панель фильтра (заглушка, можно добавить полноценный фильтр позже) */}
      <div className={`slide-panel ${isPanelOpen ? 'open' : ''}`} id="slidePanel">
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
                      onChange={() => handleCategoryClick(cat.key)}
                    />
                    {cat.label}
                  </label>
                ))}
              </div>
            </div>
          </div>
          <div className="panel-actions">
            <button className="apply-btn" onClick={() => { closePanel(); }}>Применить</button>
            <button className="reset-btn" onClick={() => { setCurrentCategory('all'); setSearchQuery(''); closePanel(); }}>Сбросить</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewsPage;