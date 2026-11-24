// src/pages/Homepage/Card.jsx
import './Card.css';

const Card = ({ project }) => {
  const { title, author, rating, cost, stock } = project;

  const priceDisplay = cost === 0 ? 'Бесплатно' : `₽ ${cost}`;
  const stockDisplay = stock > 0 ? `В наличии: ${stock} шт.` : 'Нет в наличии';

  return (
    <a href="#" className="project-card-link">
      <div className="project-card">
        <div className="card-img"></div>
        <div className="card-info">
          <div className="card-author">{author}</div>
          <hr className="card-divider" />
          <div className="card-title">{title}</div>
          <div className="card-stock">{stockDisplay}</div>
          <div className="card-price-rating">
            <span className="card-price">{priceDisplay}</span>
            <span className="card-rating">★ {rating.toFixed(1)}</span>
          </div>
          <button className="card-add-to-cart">Добавить в корзину</button>
        </div>
      </div>
    </a>
  );
};

export default Card;