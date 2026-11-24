// src/pages/Product_page/3d_product_page.jsx
import { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getMyServices } from '../../api/services';
import './3d_product_page.css';

// Иконки (PNG) — те же, что на Homepage
import cartIcon from '../Homepage/icons/basket.png';
import favoriteIcon from '../Homepage/icons/favorite.png';
import ordersIcon from '../Homepage/icons/orders.png';
import chatIcon from '../Homepage/icons/chat.png';
import searchIcon from '../Homepage/icons/search.png';

// ---------- Категории поиска (привязка к кодам сервисов) ----------
const CATEGORY_CHIPS = [
  { key: 'products',  label: 'Товары',    code: 'home_products' },
  { key: '3dmodels',  label: '3D модели', code: 'home_3dmodels' },
  { key: 'people',    label: 'Люди',      code: 'home_people' },
  { key: 'companies', label: 'Компании',  code: 'home_companies' },
];
const ALL_CHIP_CODES = CATEGORY_CHIPS.map((c) => c.code);

// ---------- Моковые данные товара ----------
const THUMBS = [
  { icon: '🔧', alt: 'Основной вид' },
  { icon: '⚙️', alt: 'Механизм' },
  { icon: '📡', alt: 'Антенна' },
  { icon: '🔋', alt: 'Питание' },
  { icon: '💡', alt: 'Индикатор' },
  { icon: '📦', alt: 'Упаковка' },
  { icon: '🔌', alt: 'Разъем' },
  { icon: '🛠️', alt: 'Инструмент' },
  { icon: '📏', alt: 'Размеры' },
  { icon: '🏷️', alt: 'Бирка' },
];

const SPECS_FULL = [
  { label: 'Тип датчика',          value: 'Мультисенсор (температура, влажность, движение, освещённость)' },
  { label: 'Протоколы связи',      value: 'Wi-Fi 2.4GHz, Zigbee 3.0, LoRaWAN 1.0.4' },
  { label: 'Напряжение питания',   value: '5-24V DC или 2×AA (до 2 лет работы)' },
  { label: 'Рабочая температура',  value: '-20°C … +60°C' },
  { label: 'Габариты (мм)',        value: '70×70×28' },
  { label: 'Степень защиты',       value: 'IP67' },
];

const QUESTIONS = [
  { question: 'Подходит ли датчик для уличного использования?', answer: 'Да, корпус имеет степень защиты IP67, выдерживает дождь и пыль.' },
  { question: 'Можно ли подключить к Home Assistant?',          answer: 'Да, поддерживается интеграция через Zigbee и MQTT.' },
  { question: 'Какова гарантия?',                                answer: '12 месяцев официальной гарантии.' },
  { question: 'Батарейки идут в комплекте?',                     answer: 'Нет, батарейки нужно приобрести отдельно.' },
  { question: 'Есть ли приложение для настройки?',               answer: 'Да, доступно приложение для iOS и Android.' },
  { question: 'Поддерживает ли датчик работу без интернета?',     answer: 'Да, все вычисления производятся локально, облако не требуется.' },
  { question: 'Как часто нужно менять батарейки?',               answer: 'При заявленном энергопотреблении – до 2 лет.' },
];

const SIMILAR_PRODUCTS = [
  { id: 1, name: 'Датчик движения Zigbee', price: 2990, icon: '🔍' },
  { id: 2, name: 'Умная розетка Wi-Fi',    price: 1890, icon: '🔌' },
  { id: 3, name: 'Температурный датчик',   price: 1590, icon: '🌡️' },
  { id: 4, name: 'Контроллер умного дома', price: 5990, icon: '📱' },
];

const SELLER_NAME = 'Руслан Хафизов';
const SELLER_INITIAL = SELLER_NAME.charAt(0).toUpperCase();

// ---------- Генерация моковых отзывов ----------
function generateReviews() {
  const authors = ['Анна С.', 'Дмитрий К.', 'Елена В.', 'Максим П.', 'Ольга Т.', 'Игорь Н.', 'Светлана М.', 'Алексей Д.', 'Наталья Р.', 'Владимир С.'];
  const texts = [
    'Отличный датчик, работает стабильно. Приложение удобное.',
    'Уже месяц в использовании – полет нормальный. Батареи держат долго.',
    'Немного сложная настройка, но после разбора всё работает.',
    'Рекомендую, соотношение цена/качество отличное.',
    'Датчик хороший, но инструкция на английском, пришлось искать перевод.',
    'Закончились батарейки быстрее заявленного (1.5 года вместо 2).',
    'Отличная интеграция с Home Assistant через Zigbee.',
    'Корпус герметичный, поставил на улицу – пережил дожди.',
    'Датчик движения иногда срабатывает ложно, но можно настроить чувствительность.',
    'Очень доволен, куплю ещё.',
    'Поддержка быстрая, помогли с подключением к LoRaWAN.',
    'Маленький, лёгкий, работает отлично.',
    'Не пожалел о покупке, советую друзьям.',
    'Качество сборки на высоте, всё аккуратно.',
    'Единственный минус – нет встроенного GPS.',
  ];

  const result = [];
  for (let i = 0; i < 30; i++) {
    let rating;
    if (i < 5) rating = 5;
    else if (i < 10) rating = 4;
    else if (i < 15) rating = 3;
    else if (i < 20) rating = 2;
    else rating = 1;

    result.push({
      id: i,
      author: authors[i % authors.length] + (Math.floor(i / authors.length) + 1),
      rating,
      text: texts[i % texts.length],
      photos: Math.random() > 0.7 ? ['📸'] : [],
    });
  }

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const VISIBLE_THUMBS = 6;

const ProductPage3d = () => {
  const navigate = useNavigate();

  const [imageIndex, setImageIndex] = useState(0);
  const [thumbOffset, setThumbOffset] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('reviews');
  const [reviewsLimit, setReviewsLimit] = useState(10);
  const [questionsLimit, setQuestionsLimit] = useState(5);
  const [currentFilterRating, setCurrentFilterRating] = useState('all');
  const [isFavorite, setIsFavorite] = useState(false);

  const [availableCodes, setAvailableCodes] = useState(ALL_CHIP_CODES);
  const [allReviews] = useState(generateReviews);
  const descSpecsRef = useRef(null);

  useEffect(() => {
    getMyServices()
      .then((items) => {
        const codes = Array.isArray(items) ? items.map((i) => i.code) : [];
        setAvailableCodes(codes.length ? codes : ALL_CHIP_CODES);
      })
      .catch((err) => {
        console.warn('Не удалось загрузить список сервисов:', err);
        setAvailableCodes(ALL_CHIP_CODES);
      });
  }, []);

  // Фильтрация доступных вкладок по сервисам (без стейта activeCategory)
  const visibleCategories = useMemo(() => {
    const filtered = CATEGORY_CHIPS.filter((c) => availableCodes.includes(c.code));
    return filtered.length ? filtered : CATEGORY_CHIPS;
  }, [availableCodes]);

  const ratingCounts = useMemo(() => {
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    allReviews.forEach((r) => { counts[r.rating] += 1; });
    return counts;
  }, [allReviews]);

  const filteredReviews = useMemo(() => {
    return currentFilterRating === 'all'
      ? allReviews
      : allReviews.filter((r) => r.rating === currentFilterRating);
  }, [allReviews, currentFilterRating]);

  // ---------- Галерея ----------
  const goToImage = (idx) => {
    const n = THUMBS.length;
    const newIdx = ((idx % n) + n) % n;
    setImageIndex(newIdx);

    setThumbOffset((prevOffset) => {
      if (newIdx < prevOffset) return newIdx;
      if (newIdx >= prevOffset + VISIBLE_THUMBS) return newIdx - VISIBLE_THUMBS + 1;
      return prevOffset;
    });
  };

  const setRatingFilter = (value) => {
    setCurrentFilterRating(value);
    setReviewsLimit(10);
  };

  const switchTab = (tab) => {
    setActiveTab(tab);
  };

  const showLoadMore = activeTab === 'reviews'
    ? reviewsLimit < filteredReviews.length
    : questionsLimit < QUESTIONS.length;

  const loadMore = () => {
    if (activeTab === 'reviews') {
      if (reviewsLimit < filteredReviews.length) setReviewsLimit(reviewsLimit + 10);
    } else if (questionsLimit < QUESTIONS.length) {
      setQuestionsLimit(questionsLimit + 5);
    }
  };

  // ---------- Обработчики ----------
  const handleCart = () => {
    alert('Товар добавлен в корзину (демо)');
  };
  const handleBuyNow = () => {
    alert('Переход к оформлению заказа (демо)');
  };
  const handleToggleFavorite = () => {
    setIsFavorite((v) => !v);
  };
  
  const handleShowStores = () => {
    alert('Показываем список магазинов, где продается товар (демо)');
  };

  const handleSearch = () => {
    console.log('Поиск:', { query: searchQuery });
  };

  const starsString = (rating) => '★'.repeat(rating) + '☆'.repeat(5 - rating);

  const visibleThumbnails = THUMBS.slice(thumbOffset, thumbOffset + VISIBLE_THUMBS);

  return (
    <div className="project-card-page">
      {/* ===== Sticky-поиск ===== */}
      <div className="sticky-search">
        <div className="main-container">
          <div className="action-bar">
            <button className="filter-btn" type="button">Фильтр</button>

            <div className="search-wrapper">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Поиск товаров, дизайнеров..."
                onKeyDown={(e) => { if (e.key === 'Enter') handleSearch(); }}
              />
              <div className="category-chips">
                {visibleCategories.map((cat) => (
                  <button
                    key={cat.key}
                    type="button"
                    className="cat-chip"
                    onClick={() => navigate(`/?category=${cat.key}`)}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
              <button type="button" onClick={handleSearch} title="Поиск">
                <img src={searchIcon} alt="Поиск" />
              </button>
            </div>

            <div className="action-icons">
              <Link to="/basket" className="icon-btn" title="Корзина">
                <img src={cartIcon} alt="Корзина" />
              </Link>
              <button className="icon-btn" type="button" title="Избранное">
                <img src={favoriteIcon} alt="Избранное" />
              </button>
              <button className="icon-btn" type="button" title="Заказы">
                <img src={ordersIcon} alt="Заказы" />
              </button>
              <Link to="/chat" className="icon-btn" title="Сообщения">
                <img src={chatIcon} alt="Сообщения" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ===== Контент карточки ===== */}
      <div className="product-page">
        {/* Верхняя часть */}
        <div className="product-grid">
          
          {/* Карточка товара (Слева) */}
          <div className="product-main-card">
            <div className="product-title-row">
              <div className="product-title">Интеллектуальный датчик X1</div>
              <button
                className={`btn-heart ${isFavorite ? 'active' : ''}`}
                onClick={handleToggleFavorite}
                aria-label={isFavorite ? 'Удалить из избранного' : 'Добавить в избранное'}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 21s-7.5-4.8-10-9.3C.6 8.4 2.1 4.5 6 3.8c2-.4 4 .5 5 2.1 1-1.6 3-2.5 5-2.1 3.9.7 5.4 4.6 4 7.9C19.5 16.2 12 21 12 21z" />
                </svg>
              </button>
            </div>

            <div className="product-main-top">
              <div className="main-image">{THUMBS[imageIndex].icon}</div>

              <div className="product-thumbnails-vertical">
                <div className="thumb-arrow" onClick={() => goToImage(imageIndex - 1)} role="button" aria-label="Предыдущее фото">▲</div>
                
                <div className="thumbnail-scroll-vertical">
                  {visibleThumbnails.map((thumb, idx) => {
                    const absoluteIdx = thumbOffset + idx;
                    return (
                      <div
                        key={absoluteIdx}
                        className={`thumbnail ${absoluteIdx === imageIndex ? 'active' : ''}`}
                        onClick={() => goToImage(absoluteIdx)}
                        title={thumb.alt}
                      >
                        {thumb.icon}
                      </div>
                    );
                  })}
                </div>

                <div className="thumb-arrow" onClick={() => goToImage(imageIndex + 1)} role="button" aria-label="Следующее фото">▼</div>
              </div>
            </div>
          </div>

          {/* Блок покупки и данные (Справа) */}
          <div className="product-actions">
            <div className="price">₽ 4 990</div>
            <button className="btn-cart" type="button" onClick={handleCart}>В корзину</button>
            <button className="btn-buy-now" type="button" onClick={handleBuyNow}>Купить сейчас</button>

            <div className="product-details-moved">
              <div className="seller-profile">
                <div className="seller-avatar">
                  <span className="seller-avatar-initial">{SELLER_INITIAL}</span>
                </div>
                <div className="seller-name">{SELLER_NAME}</div>
              </div>

              <div className="publish-date">Опубликовано: 12 октября 2024</div>

              <div className="rating">
                <span className="stars">★★★★☆</span>
                <span>4.2 · 156 отзывов</span>
              </div>

              <button className="btn-stores" type="button" onClick={handleShowStores}>
                📍 Товар в магазинах
              </button>
            </div>
          </div>

        </div>

        {/* Комбинированный блок (Описание и характеристики) */}
        <div className="combined-block">
          <div className="desc-specs" ref={descSpecsRef}>
            <div className="section-title">Описание и характеристики</div>
            <div className="desc-text">
              Интеллектуальный датчик X1 предназначен для сбора и анализа данных в системах
              «умный дом» и промышленной автоматизации. Поддерживает протоколы Wi-Fi, Zigbee,
              LoRaWAN. Встроенный ИИ-чип позволяет обрабатывать данные на месте без отправки
              в облако. Корпус из ударопрочного композита (IP67). Питание от батареи до 2 лет
              или внешнего источника 5-24V.
            </div>
            <div className="specs-full">
              {SPECS_FULL.map((s, idx) => (
                <div className="spec-full-item" key={idx}>
                  <div className="spec-full-label">{s.label}</div>
                  <div className="spec-full-value">{s.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Вкладки */}
        <div className="detail-section">
          <div className="tabs-header">
            <div className="tabs-left">
              <button
                className={`tab-btn ${activeTab === 'reviews' ? 'active' : ''}`}
                type="button"
                onClick={() => switchTab('reviews')}
              >
                Отзывы (<span>{allReviews.length}</span>)
              </button>
              <button
                className={`tab-btn ${activeTab === 'questions' ? 'active' : ''}`}
                type="button"
                onClick={() => switchTab('questions')}
              >
                Вопросы ({QUESTIONS.length})
              </button>
            </div>
            <div className="tabs-right">
              <div className="product-rating-summary">
                <span className="product-rating-stars">★★★★☆</span>
                <span className="product-rating-value">4.2</span>
                <span>⭐</span>
              </div>
              <div className="filter-stars">
                <button
                  className={`star-filter-btn ${currentFilterRating === 'all' ? 'active' : ''}`}
                  type="button"
                  onClick={() => setRatingFilter('all')}
                >
                  Все ({allReviews.length})
                </button>
                {[5, 4, 3, 2, 1].map((r) => {
                  if (ratingCounts[r] === 0) return null;
                  return (
                    <button
                      key={r}
                      type="button"
                      className={`star-filter-btn ${currentFilterRating === r ? 'active' : ''}`}
                      onClick={() => setRatingFilter(r)}
                    >
                      {r} ★ ({ratingCounts[r]})
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {activeTab === 'reviews' ? (
            <div>
              {filteredReviews.slice(0, reviewsLimit).map((rev) => (
                <div className="review-item" key={rev.id}>
                  <div className="review-avatar">👤</div>
                  <div className="review-content">
                    <div className="review-author">{rev.author}</div>
                    <div className="review-rating">{starsString(rev.rating)}</div>
                    <div className="review-text">{rev.text}</div>
                    {rev.photos.length > 0 && (
                      <div className="review-photos">
                        {rev.photos.map((p, i) => (
                          <div className="review-photo" key={i}>{p}</div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div>
              {QUESTIONS.slice(0, questionsLimit).map((qa, idx) => (
                <div className="qa-item" key={idx}>
                  <div className="question">❓ {qa.question}</div>
                  <div className="answer">📌 {qa.answer}</div>
                </div>
              ))}
            </div>
          )}

          {showLoadMore && (
            <button className="load-more-btn" type="button" onClick={loadMore}>
              {activeTab === 'reviews' ? 'Ещё отзывы' : 'Ещё вопросы'}
            </button>
          )}
        </div>

        {/* Похожие товары */}
        <div className="detail-section">
          <div className="section-title">Похожие товары</div>
          <div className="similar-grid">
            {SIMILAR_PRODUCTS.map((prod) => (
              <div
                className="similar-card"
                key={prod.id}
                onClick={() => alert(`Переход на карточку товара: ${prod.name}`)}
              >
                <div className="similar-img">{prod.icon}</div>
                <div className="similar-info">
                  <div className="similar-title">{prod.name}</div>
                  <div className="similar-price">₽ {prod.price}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductPage3d;