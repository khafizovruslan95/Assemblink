// src/pages/Homepage/Card_3dmodels.jsx
import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import './Card_3dmodels.css';

const formatNumber = (num) =>
  num > 999 ? (num / 1000).toFixed(1) + 'K' : num.toString();

const Card_3dmodels = ({ project, onToggleFavorite }) => {
  const {
    id,
    title,
    author,
    rating,
    cost,
    avatar,
    userId,
    authorId,
    downloads = 0,
    views = 0,
    isFavorite: initialFavorite = false,
    main_image,
  } = project;

  const [isFavorite, setIsFavorite] = useState(Boolean(initialFavorite));
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Получаем ID текущего пользователя из localStorage
  let currentUserId = null;
  try {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      currentUserId = JSON.parse(storedUser).id;
    }
  } catch (e) {
    console.warn('Ошибка чтения user из localStorage', e);
  }

  // Проверяем, является ли текущий пользователь автором
  const isOwner = currentUserId && Number(currentUserId) === Number(authorId);

  // Закрытие меню при клике вне его области
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };
    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMenuOpen]);

  const isFree = cost === 0;
  const priceDisplay = isFree ? 'Бесплатно' : `₽ ${cost}`;
  const btnLabel = isFree ? 'Скачать бесплатно' : 'В корзину';

  const profileId = userId ?? authorId;
  const modelId = id ?? project.modelId;
  const downloadsCount = downloads || views || 0;
  const authorInitial = (author || 'П').trim().charAt(0).toUpperCase();

  const toggleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const next = !isFavorite;
    setIsFavorite(next);
    onToggleFavorite?.(next);
  };

  const toggleMenu = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsMenuOpen((prev) => !prev);
  };

  const authorContent = (
    <>
      <div className="card-3d-avatar">
        <span className="card-3d-avatar-initial">{authorInitial}</span>
      </div>
      <span className="card-3d-author-name">{author || 'Пользователь'}</span>
    </>
  );

  // Динамический компонент для картинки: ссылка, если есть modelId
  const ImageWrapper = modelId ? Link : 'div';
  const imageWrapperProps = modelId 
    ? { to: `/product/${modelId}`, className: "card-3d-img" } 
    : { className: "card-3d-img" };

  return (
    <div className="card-3d-link">
      <div className="card-3d">
        
        {/* Блок с картинкой */}
        <ImageWrapper {...imageWrapperProps}>
          {main_image ? (
            <img 
              src={main_image} 
              alt={title} 
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} 
            />
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', color: '#fff', fontSize: '3rem' }}>
              🎨
            </div>
          )}

          {/* Кнопка меню (три точки) для автора */}
          {isOwner && (
            <div className="card-3d-menu-wrapper" ref={menuRef}>
              <button 
                type="button" 
                className="card-3d-menu-btn" 
                onClick={toggleMenu}
                title="Меню действий"
              >
                {/* Горизонтальная SVG иконка (три точки) */}
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <circle cx="5" cy="12" r="2.5" />
                  <circle cx="12" cy="12" r="2.5" />
                  <circle cx="19" cy="12" r="2.5" />
                </svg>
              </button>
              
              {isMenuOpen && (
                <div className="card-3d-dropdown">
                  <Link 
                    to={`/product/${modelId}`} 
                    className="card-3d-dropdown-item"
                    onClick={(e) => e.stopPropagation()}
                  >
                    Карточка товара
                  </Link>
                </div>
              )}
            </div>
          )}
        </ImageWrapper>
        
        <div className="card-3d-info">
          <div className="card-3d-author-row">
            {profileId ? (
              <Link to={`/profile/${profileId}`} className="card-3d-author">
                {authorContent}
              </Link>
            ) : (
              <div className="card-3d-author">{authorContent}</div>
            )}

            <div className="card-3d-metrics">
              <span className="card-3d-metric">
                <svg
                  className="card-3d-metric-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3v12" />
                  <path d="M7 11l5 5 5-5" />
                  <path d="M5 21h14" />
                </svg>
                {formatNumber(downloadsCount)}
              </span>
            </div>
          </div>

          <hr className="card-3d-divider" />

          <div className="card-3d-grid">
            <div className="card-3d-title-wrap">
              {modelId ? (
                <Link to={`/product/${modelId}`} className="card-3d-title">
                  {title}
                </Link>
              ) : (
                <div className="card-3d-title">{title}</div>
              )}
              <span className="card-3d-title-tooltip" role="tooltip">
                {title}
              </span>
            </div>

            <button
              type="button"
              className={`card-3d-fav-btn${isFavorite ? ' is-active' : ''}`}
              onClick={toggleFavorite}
              aria-label={isFavorite ? 'Удалить из избранного' : 'Добавить в избранное'}
              aria-pressed={isFavorite}
              title={isFavorite ? 'Удалить из избранного' : 'Добавить в избранное'}
            >
              <svg className="card-3d-fav-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 21s-7.5-4.8-10-9.3C.6 8.4 2.1 4.5 6 3.8c2-.4 4 .5 5 2.1 1-1.6 3-2.5 5-2.1 3.9.7 5.4 4.6 4 7.9C19.5 16.2 12 21 12 21z" />
              </svg>
            </button>

            <div className="card-3d-bottom">
              <span className="card-3d-price">{priceDisplay}</span>
              <span className="card-3d-rating">
                <span className="card-3d-rating-star">★</span>{' '}
                <span className="card-3d-rating-value">
                  {Number(rating || 0).toFixed(1)}
                </span>
              </span>
            </div>
          </div>

          <button className="card-3d-btn">{btnLabel}</button>
        </div>
      </div>
    </div>
  );
};

export default Card_3dmodels;