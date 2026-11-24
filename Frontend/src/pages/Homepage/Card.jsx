// src/pages/Homepage/Card.jsx
import './Card.css';

const Card = ({ project }) => {
  const { title, author, rating, cost, stock } = project;

  const priceDisplay = cost === 0 ? 'Р‘РµСЃРїР»Р°С‚РЅРѕ' : `в‚Ѕ ${cost}`;
  const stockDisplay = stock > 0 ? `Р’ РЅР°Р»РёС‡РёРё: ${stock} С€С‚.` : 'РќРµС‚ РІ РЅР°Р»РёС‡РёРё';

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
            <span className="card-rating">в… {rating.toFixed(1)}</span>
          </div>
          <button className="card-add-to-cart">Р”РѕР±Р°РІРёС‚СЊ РІ РєРѕСЂР·РёРЅСѓ</button>
        </div>
      </div>
    </a>
  );
};

export default Card;

