// @refresh reset
import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import '../Homepage/Homepage.css';
import './Profile_user.css';

// API
import { getUserPublicProfile } from '../../api/profile';

// Иконки
import cartIcon from '../Homepage/icons/basket.png';
import favoriteIcon from '../Homepage/icons/favorite.png';
import ordersIcon from '../Homepage/icons/orders.png';
import chatIcon from '../Homepage/icons/chat.png';
import searchIcon from '../Homepage/icons/search.png';

// ===== МОК-ДАННЫЕ =====
const articlesData = [
  { id: 1, title: 'Проектирование эргономичной рукоятки для электроинструмента', date: '15 марта 2026 · 8 мин чтения', tags: ['Промдизайн', 'Топоптимизация', '3D-печать'], slides: ['🛠️', '🔧', '⚙️'] },
  { id: 2, title: 'Сравнение SLA и SLS для мелкосерийного производства', date: '2 февраля 2026 · 12 мин чтения', tags: ['Аддитивные технологии', 'SLA', 'SLS', 'Материалы'], slides: ['📊', '🔬', '🧪'] },
  { id: 3, title: 'Интеграция датчиков в пластиковые корпуса: кейс умной лопаты', date: '10 января 2026 · 6 мин чтения', tags: ['IoT', 'Встраиваемые системы', 'Прототипирование'], slides: ['📡', '🧠', '💡'] },
  { id: 4, title: '5 ошибок при подготовке моделей для FDM-печати', date: '25 декабря 2025 · 4 мин чтения', tags: ['FDM', 'Советы', '3D-моделирование'], slides: ['🖨️', '⚠️', '📐'] },
];

const blogData = [
  { id: 1, title: 'Как я создал свой первый 3D-принтер с нуля', icon: '🔧' },
  { id: 2, title: 'Обзор лучших материалов для FDM-печати в 2026 году', icon: '🧪' },
  { id: 3, title: 'Мой путь в промышленный дизайн: от хобби до профессии', icon: '🎨' },
  { id: 4, title: 'Как я автоматизировал свой склад с помощью Arduino', icon: '🤖' },
];

// ===== Утилита: формирование строки периода =====
const formatPeriod = (startDate, endDate, isCurrent = false) => {
  const getYear = (d) => (d ? String(d).slice(0, 4) : '');
  const startYear = getYear(startDate);
  const endYear = getYear(endDate);

  if (startYear && endYear) {
    if (startYear === endYear) return startYear;
    return `${startYear} – ${endYear}`;
  }
  if (startYear) {
    if (isCurrent) return `${startYear} – настоящее время`;
    return startYear;
  }
  if (endYear) return `до ${endYear}`;
  return '';
};

// ===== Утилита: статус пользователя =====
// ЗАГЛУШКА: пока last_seen не приходит с бэкенда — всегда "Онлайн".
// Когда на бэкенде появится поле last_seen, раскомментируйте рабочий блок.
const getOnlineStatus = (lastSeen) => {
  if (!lastSeen) {
    return { text: 'Онлайн', isOnline: true };
  }

  // === РАБОЧАЯ ЛОГИКА (включить, когда появится last_seen) ===
  // const last = new Date(lastSeen);
  // const diffMin = Math.floor((new Date() - last) / 60000);
  // if (diffMin < 2) return { text: 'Онлайн', isOnline: true };
  // if (diffMin < 60) return { text: `Был(а) ${diffMin} мин назад`, isOnline: false };
  // const diffHours = Math.floor(diffMin / 60);
  // if (diffHours < 24) return { text: `Был(а) ${diffHours} ч назад`, isOnline: false };
  // const diffDays = Math.floor(diffHours / 24);
  // if (diffDays === 1) return { text: 'Был(а) вчера', isOnline: false };
  // if (diffDays < 7) return { text: `Был(а) ${diffDays} дн назад`, isOnline: false };
  // return { text: 'Давно не в сети', isOnline: false };

  return { text: 'Онлайн', isOnline: true };
};

// Компонент слайдера для статей
const ArticleSlider = ({ slides }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const total = slides.length;

  const goTo = (index) => {
    if (index < 0) index = total - 1;
    if (index >= total) index = 0;
    setCurrentIndex(index);
  };

  return (
    <div className="slider-container">
      <div className="slides" style={{ transform: `translateX(-${currentIndex * 100}%)` }}>
        {slides.map((icon, idx) => (
          <div key={idx} className="slide-icon">{icon}</div>
        ))}
      </div>
      <button className="slider-btn prev" onClick={() => goTo(currentIndex - 1)}>‹</button>
      <button className="slider-btn next" onClick={() => goTo(currentIndex + 1)}>›</button>
      <div className="slider-dots">
        {slides.map((_, idx) => (
          <button
            key={idx}
            className={`slider-dot ${idx === currentIndex ? 'active' : ''}`}
            onClick={() => goTo(idx)}
          />
        ))}
      </div>
    </div>
  );
};

// Основной компонент
const ProfileUser = () => {
  const { userId } = useParams();
  const [userData, setUserData] = useState(null);
  const [skillsList, setSkillsList] = useState([]);
  const [technologyList, setTechnologyList] = useState([]);
  const [educationList, setEducationList] = useState([]);
  const [experienceList, setExperienceList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadProfileData = async () => {
      setLoading(true);
      setError('');
      try {
        const profile = await getUserPublicProfile(userId);

        setUserData({
          id: profile.id,
          display_name: profile.display_name || profile.email,
          email: profile.email,
          company: profile.company || 'Не указана',
          about: '',
          avatar: profile.avatar || null,
          followers: profile.followers || 0,
          rating: profile.rating || 0,
          // last_seen: profile.last_seen || null,  // раскомментировать, когда появится на бэкенде
        });

        setSkillsList(profile.skills || []);
        setTechnologyList(profile.technologies || []);
        setEducationList(profile.educations || []);
        setExperienceList(profile.experiences || []);
      } catch (err) {
        console.error('Ошибка загрузки профиля:', err);
        setError('Не удалось загрузить профиль пользователя');
        setUserData(null);
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      loadProfileData();
    }
  }, [userId]);

  const [currentTab, setCurrentTab] = useState('main');
  const [viewMode, setViewMode] = useState('grid');
  const [category, setCategory] = useState('products');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModalItem, setSelectedModalItem] = useState(null);
  const [educationPage, setEducationPage] = useState(0);
  const [skillsPage, setSkillsPage] = useState(0);
  const [experiencePage, setExperiencePage] = useState(0);

  const handleCategoryChange = (cat) => setCategory(cat);
  const handleSearch = () => {
    const input = document.getElementById('searchInput');
    if (input) setSearchQuery(input.value);
  };
  const handleSearchKeyPress = (e) => {
    if (e.key === 'Enter') handleSearch();
  };
  const handleTabChange = (tab) => setCurrentTab(tab);
  const handleViewChange = (mode) => setViewMode(mode);
  const openModal = (item) => setSelectedModalItem(item);
  const closeModal = () => setSelectedModalItem(null);

  // Пагинация навыков
  const itemsPerPageSkills = 8;
  const totalSkillsPages = Math.ceil(skillsList.length / itemsPerPageSkills);
  const startSkillsIndex = skillsPage * itemsPerPageSkills;
  const endSkillsIndex = Math.min(startSkillsIndex + itemsPerPageSkills, skillsList.length);
  const currentSkillsItems = skillsList.slice(startSkillsIndex, endSkillsIndex);
  const goToSkillsPage = (pageIndex) => {
    if (pageIndex >= 0 && pageIndex < totalSkillsPages) setSkillsPage(pageIndex);
  };
  const emptySlotsSkills = itemsPerPageSkills - currentSkillsItems.length;

  // Пагинация образования
  const itemsPerPageEducation = 4;
  const totalEducationPages = Math.ceil(educationList.length / itemsPerPageEducation) || 1;
  const startEduIndex = educationPage * itemsPerPageEducation;
  const endEduIndex = Math.min(startEduIndex + itemsPerPageEducation, educationList.length);
  const currentEducationItems = educationList.slice(startEduIndex, endEduIndex);
  const goToEducationPage = (pageIndex) => {
    if (pageIndex >= 0 && pageIndex < totalEducationPages) setEducationPage(pageIndex);
  };
  const emptySlotsEdu = itemsPerPageEducation - currentEducationItems.length;

  // Пагинация опыта
  const itemsPerPageExperience = 5;
  const totalExperiencePages = Math.ceil(experienceList.length / itemsPerPageExperience) || 1;
  const startExpIndex = experiencePage * itemsPerPageExperience;
  const endExpIndex = Math.min(startExpIndex + itemsPerPageExperience, experienceList.length);
  const currentExperienceItems = experienceList.slice(startExpIndex, endExpIndex);
  const goToExperiencePage = (pageIndex) => {
    if (pageIndex >= 0 && pageIndex < totalExperiencePages) setExperiencePage(pageIndex);
  };
  const emptySlotsExp = itemsPerPageExperience - currentExperienceItems.length;

  const renderContent = () => {
    if (!userData) return null;
    switch (currentTab) {
      case 'main':
        return (
          <div id="mainContent">
            <div className="info-card">
              <h3 className="section-title">О себе</h3>
              <div className="info-text">{userData.about || 'Информация не заполнена'}</div>
            </div>

            <div className="education-skills-tech-tools-row">
              {/* ОБРАЗОВАНИЕ */}
              <div className="education-block">
                <div className="education-title">Образование</div>
                <div className="education-pagination-wrapper">
                  <div className="education-items-container">
                    {currentEducationItems.length > 0 ? (
                      currentEducationItems.map((edu) => (
                        <div
                          key={edu.id}
                          className="education-item education-clickable"
                          onClick={() => openModal({
                            title: edu.specialty,
                            subtitle: edu.institution,
                            year: formatPeriod(edu.start_date, edu.end_date),
                            description: edu.description || 'Описание отсутствует',
                            images: edu.images || []
                          })}
                        >
                          <div className="edu-degree">{edu.specialty}</div>
                          <div className="edu-institution">{edu.institution}</div>
                          <div className="edu-year">{formatPeriod(edu.start_date, edu.end_date)}</div>
                        </div>
                      ))
                    ) : (
                      <div style={{ padding: '8px 0', color: '#8ba3c2' }}>Нет добавленного образования</div>
                    )}
                    {Array.from({ length: Math.max(0, emptySlotsEdu) }).map((_, idx) => (
                      <div key={`edu-placeholder-${idx}`} className="education-placeholder"></div>
                    ))}
                  </div>
                  {totalEducationPages > 1 && (
                    <div className="education-pagination-dots">
                      {Array.from({ length: totalEducationPages }).map((_, idx) => (
                        <button
                          key={idx}
                          className={`edu-page-dot ${idx === educationPage ? 'active' : ''}`}
                          onClick={() => goToEducationPage(idx)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* НАВЫКИ */}
              <div className="skills-block">
                <div className="skills-title">Навыки</div>
                <div className="skills-pagination-wrapper">
                  <div className="skills-items-container">
                    {currentSkillsItems.length > 0 ? (
                      currentSkillsItems.map((skill) => (
                        <div
                          key={skill.id}
                          className="skill-item skill-clickable"
                          onClick={() => openModal({
                            title: skill.name,
                            subtitle: `Уровень: ${skill.level}%`,
                            year: null,
                            description: skill.description || 'Описание отсутствует',
                            images: skill.images || []
                          })}
                        >
                          <div className="skill-name">
                            <span>{skill.name}</span>
                            <span className="skill-percent">{skill.level}%</span>
                          </div>
                          <div className="skill-bar">
                            <div className="skill-bar-fill" style={{ width: `${skill.level}%` }}></div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div style={{ padding: '8px 0', color: '#8ba3c2' }}>Нет добавленных навыков</div>
                    )}
                    {Array.from({ length: Math.max(0, emptySlotsSkills) }).map((_, idx) => (
                      <div key={`skill-placeholder-${idx}`} className="skill-placeholder"></div>
                    ))}
                  </div>
                  {totalSkillsPages > 1 && (
                    <div className="skills-pagination-dots">
                      {Array.from({ length: totalSkillsPages }).map((_, idx) => (
                        <button
                          key={idx}
                          className={`skills-page-dot ${idx === skillsPage ? 'active' : ''}`}
                          onClick={() => goToSkillsPage(idx)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* ТЕХНОЛОГИИ */}
              <div className="tech-block">
                <div className="tech-title">Технологии</div>
                <div className="tech-list">
                  {technologyList.length > 0 ? (
                    technologyList.map((tech) => (
                      <div key={tech.id} className="tech-item">
                        <span className="tech-name">{tech.name}</span>
                        <span className="tech-level">{tech.level}%</span>
                      </div>
                    ))
                  ) : (
                    <div style={{ padding: '8px 0', color: '#8ba3c2' }}>Нет добавленных технологий</div>
                  )}
                </div>
              </div>

              {/* ОПЫТ РАБОТЫ */}
              <div className="experience-block">
                <div className="experience-title">Опыт работы</div>
                <div className="experience-pagination-wrapper">
                  <div className="experience-items-container">
                    {currentExperienceItems.length > 0 ? (
                      currentExperienceItems.map((exp) => (
                        <div
                          key={exp.id}
                          className="experience-item experience-clickable"
                          onClick={() => openModal({
                            title: exp.position,
                            subtitle: exp.company,
                            year: formatPeriod(exp.start_date, exp.end_date, exp.is_current),
                            description: exp.description || 'Описание отсутствует',
                            images: exp.images || []
                          })}
                        >
                          <div className="exp-position">{exp.position}</div>
                          <div className="exp-company">{exp.company}</div>
                          <div className="exp-period">
                            {formatPeriod(exp.start_date, exp.end_date, exp.is_current)}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div style={{ padding: '8px 0', color: '#8ba3c2' }}>Нет добавленного опыта</div>
                    )}
                    {Array.from({ length: Math.max(0, emptySlotsExp) }).map((_, idx) => (
                      <div key={`exp-placeholder-${idx}`} className="experience-placeholder"></div>
                    ))}
                  </div>
                  {totalExperiencePages > 1 && (
                    <div className="experience-pagination-dots">
                      {Array.from({ length: totalExperiencePages }).map((_, idx) => (
                        <button
                          key={idx}
                          className={`exp-page-dot ${idx === experiencePage ? 'active' : ''}`}
                          onClick={() => goToExperiencePage(idx)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      case 'projects':
        return <div id="projectsContainer" className="projects-grid"><div className="empty-message">Здесь будут ваши проекты</div></div>;
      case 'articles':
        return (
          <div id="profileTabs">
            <div className="tab-pane active">
              <div className={`blog-grid ${viewMode === 'list' ? 'list-view' : ''}`}>
                {articlesData.map((article) => (
                  <div className="blog-card" key={article.id}>
                    <ArticleSlider slides={article.slides} />
                    <div className="card-content">
                      <h4>{article.title}</h4>
                      <div className="blog-meta">{article.date}</div>
                      <div className="blog-tags">
                        {article.tags.map((tag, idx) => <span key={idx}>{tag}</span>)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      case 'blog':
        return (
          <div id="profileTabs">
            <div className="tab-pane active">
              <div className="blog-grid">
                {blogData.map((item) => (
                  <div className="blog-card" key={item.id}>
                    <div className="blog-image">
                      <span>{item.icon}</span>
                      <div className="blog-info">
                        <div className="blog-title">{item.title}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  if (loading) {
    return <div className="profile-page"><div className="main-container">Загрузка профиля...</div></div>;
  }

  if (error || !userData) {
    return <div className="profile-page"><div className="main-container">{error || 'Пользователь не найден'}</div></div>;
  }

  const onlineStatus = getOnlineStatus(userData.last_seen);

  return (
    <div className="profile-page">
      <div className="sticky-search">
        <div className="main-container">
          <div className="action-bar">
            <div className="search-wrapper" style={{ flex: 2 }}>
              <input type="text" id="searchInput" placeholder="Поиск товаров, дизайнеров..." onKeyPress={handleSearchKeyPress} />
              <div className="category-chips">
                <button className={`cat-chip ${category === 'products' ? 'active' : ''}`} onClick={() => handleCategoryChange('products')}>Товары</button>
                <button className={`cat-chip ${category === '3dmodels' ? 'active' : ''}`} onClick={() => handleCategoryChange('3dmodels')}>3D модели</button>
                <button className={`cat-chip ${category === 'people' ? 'active' : ''}`} onClick={() => handleCategoryChange('people')}>Люди</button>
                <button className={`cat-chip ${category === 'companies' ? 'active' : ''}`} onClick={() => handleCategoryChange('companies')}>Компания</button>
              </div>
              <button id="searchBtn" onClick={handleSearch}><img src={searchIcon} alt="Поиск" /></button>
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
        <div className="profile-layout">
          <div className="profile-left">
            <div className="profile-user-tabs-wrapper">
              <div className="profile-user-tabs">
                <button className={`profile-user-tab ${currentTab === 'main' ? 'active' : ''}`} onClick={() => handleTabChange('main')}>Главная</button>
                <button className={`profile-user-tab ${currentTab === 'projects' ? 'active' : ''}`} onClick={() => handleTabChange('projects')}>Проекты</button>
                <button className={`profile-user-tab ${currentTab === 'articles' ? 'active' : ''}`} onClick={() => handleTabChange('articles')}>Статьи</button>
                <button className={`profile-user-tab ${currentTab === 'blog' ? 'active' : ''}`} onClick={() => handleTabChange('blog')}>Блог</button>
                {currentTab === 'articles' && (
                  <div className="profile-user-view-toggle">
                    <button className={`profile-user-view-btn ${viewMode === 'grid' ? 'active' : ''}`} onClick={() => handleViewChange('grid')}>▦</button>
                    <button className={`profile-user-view-btn ${viewMode === 'list' ? 'active' : ''}`} onClick={() => handleViewChange('list')}>☰</button>
                  </div>
                )}
              </div>
              <div className="profile-user-content">
                {renderContent()}
              </div>
            </div>
          </div>

          <div className="profile-right">
            {/* АВАТАР С ХОВЕР-СТАТУСОМ */}
            <div className={`profile-photo-wrapper ${onlineStatus.isOnline ? 'is-online' : 'is-offline'}`}>
              <div className="profile-photo">
                {userData.avatar ? (
                  <img src={userData.avatar} alt="Аватар" />
                ) : (
                  <div className="photo-placeholder">👤</div>
                )}
                <div className="profile-status-overlay">
                  <span className="status-text">{onlineStatus.text}</span>
                </div>
              </div>
            </div>

            <div className="profile-name">{userData.display_name}</div>

            <div className="profile-company">
              <div className="company-logo">🏢</div>
              <span className="company-name">{userData.company}</span>
            </div>
            <button className="chat-btn">Написать в чат</button>
          </div>
        </div>
      </div>

      {selectedModalItem && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeModal}>✕</button>
            <h2 className="modal-title">{selectedModalItem.title}</h2>
            {selectedModalItem.subtitle && <p className="modal-subtitle">{selectedModalItem.subtitle}</p>}
            {selectedModalItem.year && <p className="modal-year">{selectedModalItem.year}</p>}

            <p className="modal-description">{selectedModalItem.description}</p>

            {selectedModalItem.images && selectedModalItem.images.length > 0 && (
              <div className="modal-slider-container">
                <div className="modal-slider-track">
                  {selectedModalItem.images.map((url, idx) => (
                    <a key={idx} href={url} target="_blank" rel="noopener noreferrer" className="modal-slide-item">
                      <img src={url} alt={`Изображение ${idx+1}`} />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

if (import.meta.hot) {
  import.meta.hot.accept();
}

export default ProfileUser;