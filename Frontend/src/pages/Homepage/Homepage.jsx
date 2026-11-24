// src/pages/Homepage/Homepage.jsx
import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { getMyServices } from '../../api/services';
import './Homepage.css';

// Импорты различных карточек
import Card from './Card';                       // общий (запасной)
import Card_production from './Card_production'; // для товаров
import Card_3dmodels from './Card_3dmodels';     // для 3D-моделей
import Card_people from './Card_people';         // для людей
import React from 'react';

// Импорты иконок (PNG)
import cartIcon from './icons/basket.png';
import favoriteIcon from './icons/favorite.png';
import ordersIcon from './icons/orders.png';
import chatIcon from './icons/chat.png';
import searchIcon from './icons/search.png';
import arrowLeftIcon from './icons/ArrowLeft.png';
import arrowRightIcon from './icons/ArrowRight.png';

// Импорт изображений для слайдера
import img1 from './images_slider/Photo1.png';
import img2 from './images_slider/Photo2.jpg';
import img3 from './images_slider/Photo3.jpg';
import img4 from './images_slider/Photo4.jpg';
import img5 from './images_slider/Photo5.jpg';

const CATEGORY_ITEMS = [
  { code: 'home_products',  key: 'products',  label: 'Товары' },
  { code: 'home_3dmodels',  key: '3dmodels',  label: '3D модели' },
  { code: 'home_people',    key: 'people',    label: 'Люди' },
  { code: 'home_companies', key: 'companies', label: 'Компании' },
];

const ALL_CATEGORY_CODES = CATEGORY_ITEMS.map((c) => c.code);

function Homepage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState(() => {
    const urlCat = searchParams.get('category');
    return CATEGORY_ITEMS.some((c) => c.key === urlCat) ? urlCat : 'products';
  });

  const [availableCodes, setAvailableCodes] = useState(ALL_CATEGORY_CODES);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    productTypes: [],
    technologies: [],
    materials: [],
    rating: 'all',
    priceMin: null,
    priceMax: null,
    free: false,
  });
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    const urlCat = searchParams.get('category');
    if (urlCat && CATEGORY_ITEMS.some((c) => c.key === urlCat)) {
      setCategory(urlCat);
    }
  }, [searchParams]);

  const slides = [
    { src: img1, alt: 'Слайд 1' },
    { src: img2, alt: 'Слайд 2' },
    { src: img3, alt: 'Слайд 3' },
    { src: img4, alt: 'Слайд 4' },
    { src: img5, alt: 'Слайд 5' },
  ];

  // ----- ГЕНЕРАЦИЯ МОК-ДАННЫХ (ТОВАРЫ + КОМПАНИИ) -----
  const generateMockProjects = () => {
    const allProjects = [];
    const productNames = ["Интеллектуальный датчик",
      "Промышленный контроллер супер пупер контроллер жи есть",
      "Эргономичный корпус",
      "Сенсорная панель",
      "Роботизированная рука",
      "Дрон-инспектор",
      "3D принтер X1",
      "Модуль связи LoRa",
      "Система видеонаблюдения",
      "Автоматический склад"];
    const companyNames = ["Инжениум", "Роботикс Лаб", "Дизайн-бюро 5.0", "Техноспектр", "Аддитивные решения", "Нейротек", "СмартСервис", "Креатив Индастри", "АйТи Парк", "Цифровая платформа"];
    const peopleNames = ["Алина Соболева", "Марат Хусаинов", "Екатерина Воронцова", "Дмитрий Белов", "София Романова", "Артём Колесников"];
    const productTypeOptions = ["electronics", "mechanics", "optics", "software"];
    const techOptions = ["ai", "3dprint", "iot", "robotics"];
    const materialOptions = ["plastic", "metal", "composite", "ceramic"];
    const ratingOptions = [3.2, 4.0, 4.3, 4.7, 4.9];
    const costOptions = [300, 800, 1500, 3000, 7000, 12000];
    
    const getRandomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const getRandomNumber = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

    let idCounter = 10000; 

    // 1. Товары (моки)
    for (let i = 0; i < 28; i++) {
      allProjects.push({
        id: idCounter++,
        category: "products",
        title: getRandomItem(productNames) + " " + (i + 1),
        author: getRandomItem(peopleNames),
        authorType: "designer",
        likes: getRandomNumber(80, 2400),
        views: getRandomNumber(300, 15000),
        imgIcon: "🔧",
        date: new Date(2025, 5, 1).toISOString(),
        productType: getRandomItem(productTypeOptions),
        technology: getRandomItem(techOptions),
        material: getRandomItem(materialOptions),
        rating: getRandomItem(ratingOptions),
        cost: getRandomItem(costOptions),
        stock: getRandomNumber(0, 20),
      });
    }

    // 2. Компании (моки)
    for (let i = 0; i < 18; i++) {
      let company = getRandomItem(companyNames);
      allProjects.push({
        id: idCounter++,
        category: "companies",
        title: `Кейс: ${company}`,
        author: company,
        authorType: "компания",
        likes: getRandomNumber(150, 3800),
        views: getRandomNumber(400, 19000),
        imgIcon: "🏢",
        date: new Date(2025, 5, 1).toISOString(),
        productType: "electronics",
        technology: "ai",
        material: "metal",
        rating: getRandomNumber(40, 50) / 10,
        cost: getRandomNumber(1, 20) * 500,
        stock: 10,
      });
    }

    return allProjects;
  };

  // ----- ЗАГРУЗКА ДОСТУПНЫХ КАТЕГОРИЙ -----
  useEffect(() => {
    getMyServices()
      .then((items) => {
        const codes = Array.isArray(items) ? items.map((i) => i.code) : [];
        const homeCodes = codes.filter((c) => ALL_CATEGORY_CODES.includes(c));
        setAvailableCodes(homeCodes.length > 0 ? homeCodes : ALL_CATEGORY_CODES);
      })
      .catch((err) => {
        console.warn('Не удалось загрузить доступные категории:', err);
        setAvailableCodes(ALL_CATEGORY_CODES);
      });
  }, []);

  useEffect(() => {
    const visibleKeys = CATEGORY_ITEMS
      .filter((c) => availableCodes.includes(c.code))
      .map((c) => c.key);

    if (visibleKeys.length === 0) return;
    if (!visibleKeys.includes(category)) setCategory(visibleKeys[0]);
  }, [availableCodes, category]);

  // ----- ЗАГРУЗКА ДАННЫХ С БЭКЕНДА -----
  useEffect(() => {
    const mockProjects = generateMockProjects();

    Promise.all([
      axios.get('/api/products/').catch(err => {
        console.warn('Ошибка загрузки 3D-моделей:', err);
        return { data: [] };
      }),
      axios.get('/api/users/').catch(err => {
        console.warn('Ошибка загрузки пользователей:', err);
        return { data: [] };
      })
    ]).then(([productsResponse, usersResponse]) => {
      
      // Маппим реальные 3D-модели с бэкенда
      const realModels = productsResponse.data.map(item => ({
        id: item.id,
        category: '3dmodels', 
        title: item.title,
        author: item.author_name || 'Автор',
        authorId: item.author_id || null, 
        rating: item.rating || 0,
        cost: Number(item.price) || 0,
        views: item.views || 0,
        likes: 0,
        main_image: item.main_image, // <-- Добавили картинку
        productType: 'electronics', 
        technology: 'ai',
        material: 'composite',
        stock: 10,
      }));

      // Маппим пользователей
      const users = usersResponse.data.map(user => ({
        id: user.id,
        category: 'people',
        title: `Портфолио: ${user.display_name}`,
        author: user.display_name,
        authorType: 'дизайнер',
        company: user.company || null,
        followers: user.followers || 0,
        rating: user.rating || 0,
        likes: user.followers || 0,
        views: 0,
        imgIcon: '👤',
        date: new Date().toISOString(),
        cost: 0,
        stock: 0,
        productType: 'software',
        technology: 'ai',
        material: 'plastic',
      }));

      setProjects([...mockProjects, ...realModels, ...users]);
      setLoading(false);
    });
  }, []);

  // ----- ФУНКЦИИ ФИЛЬТРАЦИИ -----
  const getFilteredProjects = () => {
    let filtered = projects.filter(p => p.category === category);
    if (searchQuery.trim() !== '') {
      const q = searchQuery.trim().toLowerCase();
      filtered = filtered.filter(p => p.title.toLowerCase().includes(q) || p.author.toLowerCase().includes(q));
    }
    if (filters.productTypes.length > 0) filtered = filtered.filter(p => filters.productTypes.includes(p.productType));
    if (filters.technologies.length > 0) filtered = filtered.filter(p => filters.technologies.includes(p.technology));
    if (filters.materials.length > 0) filtered = filtered.filter(p => filters.materials.includes(p.material));
    
    if (filters.rating !== 'all') {
      if (filters.rating === '4') filtered = filtered.filter(p => p.rating >= 4.0);
      else if (filters.rating === '4.5') filtered = filtered.filter(p => p.rating >= 4.5);
    }
    
    if (filters.free) {
      filtered = filtered.filter(p => p.cost === 0);
    } else {
      if (filters.priceMin !== null && !isNaN(filters.priceMin)) filtered = filtered.filter(p => p.cost >= filters.priceMin);
      if (filters.priceMax !== null && !isNaN(filters.priceMax)) filtered = filtered.filter(p => p.cost <= filters.priceMax);
    }
    filtered.sort((a, b) => b.views - a.views);
    return filtered;
  };

  const filteredProjects = getFilteredProjects();

  // ----- ОБРАБОТЧИКИ СОБЫТИЙ -----
  const handleCategoryChange = (cat) => {
    setCategory(cat);
    setSearchParams({ category: cat }, { replace: true });
  };

  const handleSearch = () => {
    const input = document.getElementById('searchInput');
    if (input) setSearchQuery(input.value);
  };
  const handleSearchKeyPress = (e) => {
    if (e.key === 'Enter') handleSearch();
  };
  const togglePanel = () => setIsPanelOpen(!isPanelOpen);
  const closePanel = () => setIsPanelOpen(false);
  const getSelectedValues = (containerId) => {
    const container = document.getElementById(containerId);
    if (!container) return [];
    const checkboxes = container.querySelectorAll('.select-dropdown input[type="checkbox"]');
    return Array.from(checkboxes).filter(cb => cb.checked).map(cb => cb.value);
  };
  
  const handleApplyFilters = () => {
    const productTypes = getSelectedValues('productTypeSelect');
    const technologies = getSelectedValues('techSelect');
    const materials = getSelectedValues('materialSelect');
    const rating = document.getElementById('filterRating')?.value || 'all';
    const freeCheckbox = document.getElementById('freeCheckbox');
    const free = freeCheckbox ? freeCheckbox.checked : false;
    const priceMinInput = document.getElementById('priceMin');
    const priceMaxInput = document.getElementById('priceMax');
    let priceMin = null;
    let priceMax = null;
    if (!free) {
      const minVal = parseFloat(priceMinInput?.value);
      const maxVal = parseFloat(priceMaxInput?.value);
      priceMin = isNaN(minVal) ? null : minVal;
      priceMax = isNaN(maxVal) ? null : maxVal;
    }
    setFilters({ productTypes, technologies, materials, rating, priceMin, priceMax, free });
    closePanel();
  };
  
  const handleResetFilters = () => {
    document.querySelectorAll('.custom-select .select-dropdown input[type="checkbox"]').forEach(cb => cb.checked = false);
    const ratingSelect = document.getElementById('filterRating');
    if (ratingSelect) ratingSelect.value = 'all';
    const freeCheckbox = document.getElementById('freeCheckbox');
    if (freeCheckbox) freeCheckbox.checked = false;
    const priceMinInput = document.getElementById('priceMin');
    const priceMaxInput = document.getElementById('priceMax');
    if (priceMinInput) { priceMinInput.value = ''; priceMinInput.disabled = false; }
    if (priceMaxInput) { priceMaxInput.value = ''; priceMaxInput.disabled = false; }
    setFilters({
      productTypes: [],
      technologies: [],
      materials: [],
      rating: 'all',
      priceMin: null,
      priceMax: null,
      free: false,
    });
    closePanel();
  };
  
  const togglePriceFields = (e) => {
    const disabled = e.target.checked;
    const priceMinInput = document.getElementById('priceMin');
    const priceMaxInput = document.getElementById('priceMax');
    if (priceMinInput) priceMinInput.disabled = disabled;
    if (priceMaxInput) priceMaxInput.disabled = disabled;
    if (disabled) {
      if (priceMinInput) priceMinInput.value = '';
      if (priceMaxInput) priceMaxInput.value = '';
    }
  };

  // ----- ЗАКРЫТИЕ ПАНЕЛИ ПО КЛИКУ ВНЕ -----
  useEffect(() => {
    const handleClickOutside = (e) => {
      const panel = document.getElementById('slidePanel');
      const filterBtn = document.getElementById('filterBtn');
      if (isPanelOpen && panel && !panel.contains(e.target) && filterBtn && !filterBtn.contains(e.target)) {
        closePanel();
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [isPanelOpen]);

  // ----- УПРАВЛЕНИЕ СЛАЙДЕРОМ -----
  const goToSlide = (index) => {
    if (index < 0) index = slides.length - 1;
    if (index >= slides.length) index = 0;
    setSlideIndex(index);
  };

  const formatNumber = (num) => num > 9999 ? (num / 1000).toFixed(1) + 'K' : num.toString();

  // ----- ВЫБОР КОМПОНЕНТА КАРТОЧКИ -----
  const getCardComponent = (category) => {
    switch (category) {
      case 'products': return Card_production;
      case '3dmodels': return Card_3dmodels;
      case 'people': return Card_people;
      case 'companies': return Card;
      default: return Card;
    }
  };

  // ----- РЕНДЕР -----
  if (loading) {
    return <div className="main-container">Загрузка...</div>;
  }

  const visibleCategories = CATEGORY_ITEMS.filter((c) =>
    availableCodes.includes(c.code)
  );

  return (
    <>
      {/* Панель фильтра */}
      <div className={`slide-panel ${isPanelOpen ? 'open' : ''}`} id="slidePanel">
        <div className="panel-header">
          <span>Фильтры</span>
          <button className="close-panel" onClick={closePanel}>✕</button>
        </div>
        <div className="panel-content">
          <div className="filter-group">
            <label>Проекты</label>
            <div className="custom-select" id="productTypeSelect">
              <div className="select-trigger">Выберите Проекты</div>
              <div className="select-dropdown">
                <label className="select-option"><input type="checkbox" value="electronics" /> Электроника</label>
                <label className="select-option"><input type="checkbox" value="mechanics" /> Механика</label>
                <label className="select-option"><input type="checkbox" value="optics" /> Оптика</label>
                <label className="select-option"><input type="checkbox" value="software" /> Софт</label>
              </div>
            </div>
          </div>
          <div className="filter-group">
            <label>Технологии</label>
            <div className="custom-select" id="techSelect">
              <div className="select-trigger">Выберите технологии</div>
              <div className="select-dropdown">
                <label className="select-option"><input type="checkbox" value="ai" /> ИИ</label>
                <label className="select-option"><input type="checkbox" value="3dprint" /> 3D печать</label>
                <label className="select-option"><input type="checkbox" value="iot" /> IoT</label>
                <label className="select-option"><input type="checkbox" value="robotics" /> Робототехника</label>
              </div>
            </div>
          </div>
          <div className="filter-group">
            <label>Материалы</label>
            <div className="custom-select" id="materialSelect">
              <div className="select-trigger">Выберите материалы</div>
              <div className="select-dropdown">
                <label className="select-option"><input type="checkbox" value="plastic" /> Пластик</label>
                <label className="select-option"><input type="checkbox" value="metal" /> Металл</label>
                <label className="select-option"><input type="checkbox" value="composite" /> Композит</label>
                <label className="select-option"><input type="checkbox" value="ceramic" /> Керамика</label>
              </div>
            </div>
          </div>
          <div className="filter-group">
            <label>Рейтинг</label>
            <select id="filterRating" className="styled-select">
              <option value="all">Любой</option>
              <option value="4">Выше 4 звезд</option>
              <option value="4.5">Выше 4.5</option>
            </select>
          </div>
          <div className="filter-group">
            <div className="cost-header">
              <label>Стоимость ($)</label>
              <label className="free-checkbox">
                <input type="checkbox" id="freeCheckbox" onChange={togglePriceFields} /> Бесплатно
              </label>
            </div>
            <div className="price-range">
              <input type="number" id="priceMin" placeholder="от" />
              <input type="number" id="priceMax" placeholder="до" />
            </div>
          </div>
          <div className="panel-actions">
            <button className="apply-btn" onClick={handleApplyFilters}>Применить</button>
            <button className="reset-btn" onClick={handleResetFilters}>Сбросить</button>
          </div>
        </div>
      </div>

      {/* Строка поиска */}
      <div className="sticky-search">
        <div className="main-container">
          <div className="action-bar">
            <button className="filter-btn" id="filterBtn" onClick={togglePanel}>Фильтр</button>
            <div className="search-wrapper">
              <input type="text" id="searchInput" placeholder="Поиск товаров, дизайнеров..." onKeyPress={handleSearchKeyPress} />
              <div className="category-chips" id="categoryChips">
                {visibleCategories.map((c) => (
                  <button
                    key={c.key}
                    className={`cat-chip ${category === c.key ? 'active' : ''}`}
                    onClick={() => handleCategoryChange(c.key)}
                  >
                    {c.label}
                  </button>
                ))}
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
              <Link to="/chat" className="icon-btn" title="Сообщения">
                <img src={chatIcon} alt="Сообщения" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Основной контент */}
      <div className={`main-content-wrapper ${isPanelOpen ? 'filter-open' : ''}`}>
        <div className="main-container">
          {/* ===== СЛАЙДЕР ===== */}
          <div className="slider-section">
            <div className="slider-container-fullwidth">
              <div className="slider-frame-fullwidth">
                <div className="slider-slide-fullwidth">
                  <img
                    src={slides[slideIndex].src}
                    alt={slides[slideIndex].alt}
                    className="slide-image-full"
                  />

                  <button
                    className="slider-arrow left"
                    onClick={() => goToSlide(slideIndex - 1)}
                    aria-label="Предыдущий слайд"
                  >
                    <img src={arrowLeftIcon} alt="Назад" />
                  </button>

                  <button
                    className="slider-arrow right"
                    onClick={() => goToSlide(slideIndex + 1)}
                    aria-label="Следующий слайд"
                  >
                    <img src={arrowRightIcon} alt="Вперёд" />
                  </button>

                  <div className="slider-dots-full">
                    {slides.map((_, idx) => (
                      <span
                        key={idx}
                        className={`dot-full ${idx === slideIndex ? 'active' : ''}`}
                        onClick={(e) => { e.stopPropagation(); goToSlide(idx); }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Сетка проектов */}
          <div className="projects-grid">
            {visibleCategories.length === 0 ? (
              <div className="no-results">Для вашей группы не настроен ни один раздел главной.</div>
            ) : filteredProjects.length === 0 ? (
              <div className="no-results">✨ Ничего не найдено. Попробуйте другие фильтры.</div>
            ) : (
              filteredProjects.map(project => {
                const CardComponent = getCardComponent(project.category);
                return <CardComponent key={project.id} project={project} formatNumber={formatNumber} />;
              })
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default Homepage;