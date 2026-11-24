// src/pages/Homepage/Card_people.jsx
import { Link } from 'react-router-dom';
import './Card_people.css';
import followersIcon from './icons/subscribers.png';

const Card_people = ({ project }) => {
  const { id, author, company, followers = 0, rating = 0 } = project;

  const formatNumber = (num) => num > 999 ? (num / 1000).toFixed(1) + 'K' : num.toString();

  return (
    <Link to={`/profile/${id}`} className="card-people-link">
      <div className="card-people">
        <div className="card-people-img"></div>
        <div className="card-people-info">
          <div className="card-people-name">{author || 'Пользователь'}</div>

          <hr className="card-people-divider" />

          {company ? (
            <div className="card-people-company">
              <div className="card-people-company-logo">🏢</div>
              <span className="card-people-company-name">{company}</span>
            </div>
          ) : (
            <div className="card-people-company-text">Самозанятый специалист</div>
          )}

          <div className="card-people-stats">
            <div className="card-people-followers">
              <img src={followersIcon} alt="Подписчики" className="followers-icon" />
              <span className="followers-count">{formatNumber(followers)}</span>
            </div>
            <div className="card-people-rating">
              <span className="rating-star">★</span>
              <span className="rating-value">{rating.toFixed(1)}</span>
            </div>
          </div>

          <button className="card-people-btn">Перейти в профиль</button>
        </div>
      </div>
    </Link>
  );
};

export default Card_people;