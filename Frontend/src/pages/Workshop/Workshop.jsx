// src/pages/Workshop/WorkshopPage.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import '../Homepage/Homepage.css';
import './Workshop.css';

// Импорты иконок (из папки Homepage/icons)
import cartIcon from '../Homepage/icons/basket.png';
import favoriteIcon from '../Homepage/icons/favorite.png';
import ordersIcon from '../Homepage/icons/orders.png';
import chatIcon from '../Homepage/icons/chat.png';
import notificationsIcon from '../Homepage/icons/notifications.png';
import searchIcon from '../Homepage/icons/search.png';

// ---------- ДЕМО-ДАННЫЕ ----------
const workshopProjects = [
  { id: 1, title: "Интеллектуальный датчик X1", author: "Руслан Хафизов", likes: 1240, views: 8200, icon: "🔧", status: "active", statusText: "В работе", date: "2025-04-10", has3d: true },
  { id: 2, title: "Промышленный контроллер Pro", author: "Руслан Хафизов", likes: 892, views: 4500, icon: "⚙️", status: "completed", statusText: "Завершён", date: "2025-03-20", has3d: false },
  { id: 3, title: "Эргономичный корпус для IoT", author: "Руслан Хафизов", likes: 2050, views: 15000, icon: "📦", status: "active", statusText: "В работе", date: "2025-04-05", has3d: true },
  { id: 4, title: "Сенсорная панель нового поколения", author: "Руслан Хафизов", likes: 734, views: 3100, icon: "📱", status: "draft", statusText: "Черновик", date: "2025-04-12", has3d: false },
  { id: 5, title: "Роботизированная рука-манипулятор", author: "Руслан Хафизов", likes: 1670, views: 9300, icon: "🦾", status: "active", statusText: "В работе", date: "2025-04-01", has3d: true },
  { id: 6, title: "3D-принтер промышленный", author: "Руслан Хафизов", likes: 2450, views: 18700, icon: "🖨️", status: "completed", statusText: "Завершён", date: "2025-03-15", has3d: true },
  { id: 7, title: "Система видеонаблюдения AI", author: "Руслан Хафизов", likes: 560, views: 2800, icon: "📹", status: "draft", statusText: "Черновик", date: "2025-04-14", has3d: false }
];

const workshopProducts = [
  { id: 101, title: "Умная розетка Wi-Fi", author: "Руслан Хафизов", likes: 310, views: 1200, icon: "🔌", status: "active", statusText: "В продаже", price: "₽ 1 890" },
  { id: 102, title: "Датчик температуры", author: "Руслан Хафизов", likes: 890, views: 3400, icon: "🌡️", status: "active", statusText: "В продаже", price: "₽ 1 590" },
  { id: 103, title: "Контроллер умного дома", author: "Руслан Хафизов", likes: 1560, views: 6700, icon: "📱", status: "draft", statusText: "Черновик", price: "₽ 4 990" }
];

const favoritesData = [
  { id: 1, title: "Интеллектуальный датчик X1", author: "Руслан Хафизов", likes: 1240, views: 8200, icon: "🔧", status: "active", statusText: "В работе" },
  { id: 3, title: "Эргономичный корпус для IoT", author: "Руслан Хафизов", likes: 2050, views: 15000, icon: "📦", status: "active", statusText: "В работе" },
  { id: 6, title: "3D-принтер промышленный", author: "Руслан Хафизов", likes: 2450, views: 18700, icon: "🖨️", status: "completed", statusText: "Завершён" }
];

const toolsData = [
  { id: 201, name: "Отвёртка", quantity: 5, unit: "шт", price: 200, type: "tool" },
  { id: 202, name: "Паяльник", quantity: 3, unit: "шт", price: 1500, type: "tool" },
  { id: 203, name: "Мультиметр", quantity: 2, unit: "шт", price: 3000, type: "tool" },
  { id: 204, name: "Набор ключей", quantity: 1, unit: "компл", price: 4500, type: "tool" },
  { id: 205, name: "Фрезерный станок", quantity: 1, unit: "шт", price: 150000, type: "machine" },
  { id: 206, name: "Токарный станок", quantity: 1, unit: "шт", price: 120000, type: "machine" }
];

const stockData = [
  { id: 301, name: "Пластик ABS", quantity: 100, unit: "кг", price: 120, location: "Стеллаж А1", type: "material" },
  { id: 302, name: "Алюминий 6061", quantity: 50, unit: "кг", price: 350, location: "Стеллаж Б2", type: "material" },
  { id: 303, name: "Плата Arduino", quantity: 25, unit: "шт", price: 800, location: "Ящик №4", type: "material" },
  { id: 304, name: "Датчик HC-SR04", quantity: 40, unit: "шт", price: 150, location: "Ящик №7", type: "material" },
  { id: 305, name: "Умная розетка Wi-Fi", quantity: 15, unit: "шт", price: 1890, location: "Стеллаж В1", type: "product" },
  { id: 306, name: "Датчик температуры", quantity: 10, unit: "шт", price: 1590, location: "Стеллаж В2", type: "product" },
  { id: 307, name: "Контроллер умного дома", quantity: 5, unit: "шт", price: 4990, location: "Стеллаж В3", type: "product" }
];

const planData = [
  { id: 1, title: "Завершить чертёж корпуса", date: "2025-05-01", priority: "high", status: "inprogress", statusText: "В процессе", category: "development" },
  { id: 2, title: "Заказать партию пластика", date: "2025-04-28", priority: "medium", status: "completed", statusText: "Выполнено", category: "production" },
  { id: 3, title: "Протестировать прототип", date: "2025-05-05", priority: "high", status: "inprogress", statusText: "В процессе", category: "development" },
  { id: 4, title: "Обновить документацию", date: "2025-04-30", priority: "low", status: "overdue", statusText: "Просрочено", category: "other" },
  { id: 5, title: "Подготовить презентацию для инвесторов", date: "2025-05-10", priority: "high", status: "inprogress", statusText: "В процессе", category: "other" }
];

const cartData = [
  { id: 401, title: "Старый прототип датчика", author: "Руслан Хафизов", icon: "🔧", status: "deleted", statusText: "Удалён" },
  { id: 402, title: "Черновик схемы питания", author: "Руслан Хафизов", icon: "📐", status: "deleted", statusText: "Удалён" }
];

const WorkshopPage = () => {
  // ---------- СОСТОЯНИЯ ----------
  const [currentTab, setCurrentTab] = useState('stats');
  const [currentFilter, setCurrentFilter] = useState('all');
  const [currentStockFilter, setCurrentStockFilter] = useState('all');
  const [currentToolsFilter, setCurrentToolsFilter] = useState('all');
  const [currentPlanFilter, setCurrentPlanFilter] = useState('all');
  const [currentView, setCurrentView] = useState(localStorage.getItem('workshopView') || 'grid');
  const [currentSearchQuery, setCurrentSearchQuery] = useState('');
  const [searchInputValue, setSearchInputValue] = useState('');
  const [openDropdownId, setOpenDropdownId] = useState(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false); // для панели фильтров (если есть)

  const containerRef = useRef(null);

  // ---------- ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ----------
  const escapeHtml = (str) => {
    return str.replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]));
  };

  const formatNumber = (num) => {
    return num > 9999 ? (num/1000).toFixed(1) + 'K' : num.toString();
  };

  // ---------- ПОЛУЧЕНИЕ ДАННЫХ ДЛЯ ТЕКУЩЕЙ ВКЛАДКИ ----------
  const getDataForTab = (tab) => {
    if (tab === 'projects') return workshopProjects;
    if (tab === 'stock') return stockData;
    if (tab === 'products') return workshopProducts;
    if (tab === 'favorites') return favoritesData;
    if (tab === 'tools') return toolsData;
    if (tab === 'plan') return planData;
    if (tab === 'cart') return cartData;
    return [];
  };

  // ---------- ФИЛЬТРАЦИЯ И ПОИСК ----------
  const getFilteredItems = useCallback(() => {
    let items = getDataForTab(currentTab);

    if (currentTab === 'projects') {
      if (currentFilter === '3d') {
        items = items.filter(p => p.has3d === true);
      } else if (currentFilter !== 'all') {
        items = items.filter(p => p.status === currentFilter);
      }
    }

    if (currentTab === 'stock' && currentStockFilter !== 'all') {
      items = items.filter(item => item.type === currentStockFilter);
    }

    if (currentTab === 'tools' && currentToolsFilter !== 'all') {
      items = items.filter(item => item.type === currentToolsFilter);
    }

    if (currentTab === 'plan' && currentPlanFilter !== 'all') {
      items = items.filter(item => item.category === currentPlanFilter);
    }

    if (currentSearchQuery.trim()) {
      const q = currentSearchQuery.toLowerCase().trim();
      items = items.filter(item => {
        const name = (item.title || item.name || '').toLowerCase();
        return name.includes(q);
      });
    }

    return items;
  }, [currentTab, currentFilter, currentStockFilter, currentToolsFilter, currentPlanFilter, currentSearchQuery]);

  // ---------- ПОДСЧЁТ КОЛИЧЕСТВ ДЛЯ ФИЛЬТРОВ ----------
  const getFilterCounts = useCallback(() => {
    const baseItems = getDataForTab(currentTab);
    const searchQuery = currentSearchQuery.trim().toLowerCase();

    const filterBySearch = (items) => {
      if (!searchQuery) return items;
      return items.filter(item => {
        const name = (item.title || item.name || '').toLowerCase();
        return name.includes(searchQuery);
      });
    };

    const counts = {};

    if (currentTab === 'projects') {
      const filtered = filterBySearch(workshopProjects);
      counts.all = filtered.length;
      counts['3d'] = filtered.filter(p => p.has3d).length;
      counts.active = filtered.filter(p => p.status === 'active').length;
      counts.completed = filtered.filter(p => p.status === 'completed').length;
    } else if (currentTab === 'stock') {
      const filtered = filterBySearch(stockData);
      counts.all = filtered.length;
      counts.product = filtered.filter(s => s.type === 'product').length;
      counts.material = filtered.filter(s => s.type === 'material').length;
    } else if (currentTab === 'tools') {
      const filtered = filterBySearch(toolsData);
      counts.all = filtered.length;
      counts.tool = filtered.filter(t => t.type === 'tool').length;
      counts.machine = filtered.filter(t => t.type === 'machine').length;
    } else if (currentTab === 'plan') {
      const filtered = filterBySearch(planData);
      counts.all = filtered.length;
      counts.production = filtered.filter(p => p.category === 'production').length;
      counts.development = filtered.filter(p => p.category === 'development').length;
      counts.other = filtered.filter(p => p.category === 'other').length;
    }
    return counts;
  }, [currentTab, currentSearchQuery]);

  // ---------- ГЛОБАЛЬНЫЙ ПОИСК (переключение вкладки при совпадениях) ----------
  const performGlobalSearch = useCallback((query) => {
    const q = query.trim().toLowerCase();
    setCurrentSearchQuery(q);
    if (!q) return;

    const sections = {
      projects: workshopProjects,
      stock: stockData,
      products: workshopProducts,
      favorites: favoritesData,
      tools: toolsData,
      plan: planData,
      cart: cartData
    };

    let bestSection = 'projects';
    let bestCount = -1;
    const priority = ['projects', 'stock', 'products', 'favorites', 'tools', 'plan', 'cart'];

    for (const key of priority) {
      const matches = sections[key].filter(item => {
        const name = (item.title || item.name || '').toLowerCase();
        return name.includes(q);
      });
      if (matches.length > bestCount) {
        bestCount = matches.length;
        bestSection = key;
      }
    }

    if (bestCount > 0 && currentTab !== bestSection) {
      setCurrentTab(bestSection);
    }
  }, [currentTab]);

  // ---------- РЕНДЕР СТАТИСТИКИ ----------
  const renderStats = () => {
    const stats = [
      { icon: "📁", label: "Всего проектов", value: workshopProjects.length },
      { icon: "📦", label: "Товаров", value: workshopProducts.length },
      { icon: "❤️", label: "Избранных", value: favoritesData.length },
      { icon: "🛠️", label: "Инструментов", value: toolsData.length },
      { icon: "🏭", label: "Складских позиций", value: stockData.length },
      { icon: "📋", label: "Задач в плане", value: planData.length },
      { icon: "🛒", label: "В корзине", value: cartData.length },
      { icon: "👍", label: "Всего лайков", value: workshopProjects.reduce((s,p) => s + p.likes, 0) + workshopProducts.reduce((s,p) => s + p.likes, 0) + favoritesData.reduce((s,p) => s + p.likes, 0) },
      { icon: "👁️", label: "Всего просмотров", value: workshopProjects.reduce((s,p) => s + p.views, 0) + workshopProducts.reduce((s,p) => s + p.views, 0) + favoritesData.reduce((s,p) => s + p.views, 0) }
    ];

    return (
      <div className="stats-grid">
        {stats.map((stat, idx) => (
          <div className="stat-card" key={idx}>
            <div className="stat-icon">{stat.icon}</div>
            <div className="stat-number">{stat.value}</div>
            <div className="stat-label">{stat.label}</div>
          </div>
        ))}
      </div>
    );
  };

  // ---------- РЕНДЕР КАРТОЧЕК ----------
  const renderItems = () => {
    const items = getFilteredItems();
    const counts = getFilterCounts();

    if (items.length === 0) {
      return <div className="no-results-workshop">✨ Ничего не найдено</div>;
    }

    const isTools = currentTab === 'tools';
    const isStock = currentTab === 'stock';
    const isPlan = currentTab === 'plan';
    const isCart = currentTab === 'cart';

    return items.map(item => {
      const displayName = item.title || item.name || "Элемент";
      const itemId = item.id;

      const handleMenuToggle = (e) => {
        e.stopPropagation();
        setOpenDropdownId(openDropdownId === itemId ? null : itemId);
      };

      const handleMenuAction = (action, e) => {
        e.stopPropagation();
        if (action === 'copy') {
          alert(`📋 Создать копию элемента: ${displayName}`);
        } else if (action === 'delete') {
          alert(`🗑️ Удалить элемент: ${displayName}`);
        }
        setOpenDropdownId(null);
      };

      let content;
      if (isTools) {
        const typeLabel = item.type === "tool" ? "🔧 Инструмент" : "⚙️ Станок";
        content = (
          <>
            <div className="card-img-workshop" style={{ background: "#e6f0fe", fontSize: "3rem" }}>
              {item.type === "tool" ? "🛠️" : "🏭"}
            </div>
            <div className="card-info-workshop">
              <div className="card-title-workshop">{escapeHtml(item.name)}</div>
              <div className="tool-fields">
                <span>Кол-во: {item.quantity}</span>
                <span>Ед.: {item.unit}</span>
                <span>Цена: {item.price} ₽</span>
                <span>{typeLabel}</span>
              </div>
            </div>
          </>
        );
      } else if (isStock) {
        content = (
          <>
            <div className="card-img-workshop" style={{ background: "#e6f0fe", fontSize: "3rem" }}>📦</div>
            <div className="card-info-workshop">
              <div className="card-title-workshop">{escapeHtml(item.name)}</div>
              <div className="stock-fields">
                <span>Кол-во: {item.quantity}</span>
                <span>Ед.: {item.unit}</span>
                <span>Цена: {item.price} ₽</span>
                <span>📍 {escapeHtml(item.location)}</span>
                <span>{item.type === 'product' ? 'Товар' : 'Материал'}</span>
              </div>
            </div>
          </>
        );
      } else if (isPlan) {
        let statusClass = "";
        if (item.status === "completed") statusClass = "status-completed";
        else if (item.status === "inprogress") statusClass = "status-inprogress";
        else if (item.status === "overdue") statusClass = "status-overdue";
        let priorityClass = "";
        if (item.priority === "high") priorityClass = "high";
        else if (item.priority === "medium") priorityClass = "medium";
        else if (item.priority === "low") priorityClass = "low";
        const categoryLabel = item.category === "production" ? "🏭 Производство" :
                             item.category === "development" ? "💻 Разработка" : "📌 Другое";

        content = (
          <>
            <div className="card-img-workshop" style={{ background: "#e6f0fe", fontSize: "2.5rem" }}>📋</div>
            <div className="card-info-workshop">
              <div className="card-title-workshop">{escapeHtml(item.title)}</div>
              <div className="card-stats-workshop">
                <span>📅 {item.date}</span>
                <span className={`card-status ${statusClass}`}>{item.statusText}</span>
                <span className={`plan-priority ${priorityClass}`}>{item.priority}</span>
                <span>{categoryLabel}</span>
              </div>
            </div>
          </>
        );
      } else if (isCart) {
        content = (
          <>
            <div className="card-img-workshop" style={{ background: "#e6f0fe", fontSize: "3rem" }}>🛒</div>
            <div className="card-info-workshop">
              <div className="card-title-workshop">{escapeHtml(item.title)}</div>
              <div className="card-creator-workshop">by {escapeHtml(item.author)}</div>
              <div><span className="card-status">{item.statusText}</span></div>
            </div>
          </>
        );
      } else {
        let statusClass = "";
        if (item.status === "active") statusClass = "status-active";
        else if (item.status === "completed") statusClass = "status-completed";
        else if (item.status === "draft") statusClass = "status-draft";

        const favIcon = currentTab === "favorites" ? "❤️ " : "";
        let extraHtml = null;
        if (currentTab === "projects" && item.status === "completed") {
          extraHtml = (
            <div className="project-actions-row">
              <input type="number" value="1" min="1" className="project-quantity-input" data-item-id={item.id} />
              <button className="send-to-production-btn" data-item-id={item.id} onClick={(e) => {
                e.stopPropagation();
                const qty = e.currentTarget.parentElement.querySelector('.project-quantity-input').value;
                alert(`🚀 Отправка на производство\nПроект: ${item.title}\nКоличество: ${qty}`);
              }}>
                Отправить на производство
              </button>
            </div>
          );
        }

        content = (
          <>
            <div className="card-img-workshop" style={{ background: "#e6f0fe", fontSize: "3rem" }}>{item.icon}</div>
            <div className="card-info-workshop">
              <div className="card-title-workshop">{favIcon}{escapeHtml(item.title)}</div>
              <div className="card-creator-workshop">by {escapeHtml(item.author)}</div>
              <div className="card-stats-workshop"><span>❤️ {formatNumber(item.likes)}</span><span>👁️ {formatNumber(item.views)}</span></div>
              {currentTab === "products" ? <div><span>💰 {item.price}</span></div> : null}
              <div><span className={`card-status ${statusClass}`}>{item.statusText}</span></div>
              {extraHtml}
            </div>
          </>
        );
      }

      return (
        <div
          key={itemId}
          className="project-card-workshop"
          onClick={(e) => {
            if (e.target.closest('.card-menu-btn') || e.target.closest('.card-menu-dropdown') || e.target.closest('.send-to-production-btn') || e.target.closest('.project-quantity-input')) return;
            alert(`Открыть: ${displayName}`);
          }}
        >
          <button className="card-menu-btn" onClick={handleMenuToggle}>⋯</button>
          <div className={`card-menu-dropdown ${openDropdownId === itemId ? 'show' : ''}`}>
            <div className="card-menu-item" onClick={(e) => handleMenuAction('copy', e)}>📋 Создать копию</div>
            <div className="card-menu-item danger" onClick={(e) => handleMenuAction('delete', e)}>🗑️ Удалить</div>
          </div>
          {content}
        </div>
      );
    });
  };

  // ---------- ЭФФЕКТЫ ДЛЯ ЗАКРЫТИЯ ДРОПДАУНОВ ПРИ КЛИКЕ СНАРУЖИ ----------
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.card-menu-dropdown') && !e.target.closest('.card-menu-btn')) {
        setOpenDropdownId(null);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  // ---------- ЭФФЕКТ ДЛЯ ОБНОВЛЕНИЯ ВИДА (сохранение в localStorage) ----------
  useEffect(() => {
    localStorage.setItem('workshopView', currentView);
  }, [currentView]);

  // ---------- ОБРАБОТЧИКИ ----------
  const handleTabChange = (tab) => {
    if (currentTab === tab) return;
    setCurrentTab(tab);
    if (tab === 'stats') {
      setCurrentSearchQuery('');
      setSearchInputValue('');
    }
  };

  const handleViewChange = (view) => {
    setCurrentView(view);
  };

  const handleSearchInput = (e) => {
    const value = e.target.value;
    setSearchInputValue(value);
    clearTimeout(window.searchTimeout);
    window.searchTimeout = setTimeout(() => {
      performGlobalSearch(value);
    }, 300);
  };

  const handleSearchSubmit = () => {
    performGlobalSearch(searchInputValue);
  };

  const handleCreateProject = () => {
    alert("Функция создания проекта (будет реализована позже)");
  };

  const togglePanel = () => setIsPanelOpen(!isPanelOpen);
  const closePanel = () => setIsPanelOpen(false);

  // ---------- РЕНДЕР ФИЛЬТРОВ ----------
  const renderFilters = () => {
    const counts = getFilterCounts();

    if (currentTab === 'projects') {
      return (
        <div className="workshop-filters" id="projectFilters">
          <button className={`filter-chip-workshop ${currentFilter === 'all' ? 'active' : ''}`} onClick={() => setCurrentFilter('all')}>
            Все ({counts.all || 0})
          </button>
          <button className={`filter-chip-workshop ${currentFilter === '3d' ? 'active' : ''}`} onClick={() => setCurrentFilter('3d')}>
            Технические файлы ({counts['3d'] || 0})
          </button>
          <button className={`filter-chip-workshop ${currentFilter === 'active' ? 'active' : ''}`} onClick={() => setCurrentFilter('active')}>
            В работе ({counts.active || 0})
          </button>
          <button className={`filter-chip-workshop ${currentFilter === 'completed' ? 'active' : ''}`} onClick={() => setCurrentFilter('completed')}>
            Завершённые ({counts.completed || 0})
          </button>
        </div>
      );
    }

    if (currentTab === 'stock') {
      return (
        <div className="workshop-filters" id="stockFilters">
          <button className={`filter-chip-workshop ${currentStockFilter === 'all' ? 'active' : ''}`} onClick={() => setCurrentStockFilter('all')}>
            Все ({counts.all || 0})
          </button>
          <button className={`filter-chip-workshop ${currentStockFilter === 'product' ? 'active' : ''}`} onClick={() => setCurrentStockFilter('product')}>
            Мои товары ({counts.product || 0})
          </button>
          <button className={`filter-chip-workshop ${currentStockFilter === 'material' ? 'active' : ''}`} onClick={() => setCurrentStockFilter('material')}>
            Материалы ({counts.material || 0})
          </button>
        </div>
      );
    }

    if (currentTab === 'tools') {
      return (
        <div className="workshop-filters" id="toolsFilters">
          <button className={`filter-chip-workshop ${currentToolsFilter === 'all' ? 'active' : ''}`} onClick={() => setCurrentToolsFilter('all')}>
            Все ({counts.all || 0})
          </button>
          <button className={`filter-chip-workshop ${currentToolsFilter === 'tool' ? 'active' : ''}`} onClick={() => setCurrentToolsFilter('tool')}>
            Инструменты ({counts.tool || 0})
          </button>
          <button className={`filter-chip-workshop ${currentToolsFilter === 'machine' ? 'active' : ''}`} onClick={() => setCurrentToolsFilter('machine')}>
            Станки ({counts.machine || 0})
          </button>
        </div>
      );
    }

    if (currentTab === 'plan') {
      return (
        <div className="workshop-filters" id="planFilters">
          <button className={`filter-chip-workshop ${currentPlanFilter === 'all' ? 'active' : ''}`} onClick={() => setCurrentPlanFilter('all')}>
            Все ({counts.all || 0})
          </button>
          <button className={`filter-chip-workshop ${currentPlanFilter === 'production' ? 'active' : ''}`} onClick={() => setCurrentPlanFilter('production')}>
            Производство ({counts.production || 0})
          </button>
          <button className={`filter-chip-workshop ${currentPlanFilter === 'development' ? 'active' : ''}`} onClick={() => setCurrentPlanFilter('development')}>
            Разработка ({counts.development || 0})
          </button>
          <button className={`filter-chip-workshop ${currentPlanFilter === 'other' ? 'active' : ''}`} onClick={() => setCurrentPlanFilter('other')}>
            Другое ({counts.other || 0})
          </button>
        </div>
      );
    }

    return null;
  };

  // ---------- РЕНДЕР ВКЛАДОК ----------
  const renderTabs = () => {
    const tabs = [
      { key: 'stats', label: 'Моя статистика' },
      { key: 'projects', label: 'Мои проекты' },
      { key: 'stock', label: 'Мой склад' },
      { key: 'products', label: 'Мои товары' },
      { key: 'favorites', label: 'Избранное' },
      { key: 'tools', label: 'Инструменты' },
      { key: 'plan', label: 'План работ' },
      { key: 'cart', label: 'Корзина' }
    ];

    return tabs.map(tab => (
      <button
        key={tab.key}
        className={`workshop-tab ${currentTab === tab.key ? 'active' : ''}`}
        onClick={() => handleTabChange(tab.key)}
      >
        {tab.label}
      </button>
    ));
  };

  // ---------- ОСНОВНОЙ РЕНДЕР ----------
  return (
    <div className="workshop-page">
      {/* Строка поиска и иконки */}
      <div className="sticky-search">
        <div className="main-container">
          <div className="action-bar">
            <button className="filter-btn" onClick={togglePanel}>Фильтр</button>
            <div className="search-wrapper">
              <input
                type="text"
                id="searchInput"
                placeholder="Поиск в мастерской..."
                value={searchInputValue}
                onChange={handleSearchInput}
                onKeyPress={(e) => e.key === 'Enter' && handleSearchSubmit()}
              />
              <button id="searchBtn" onClick={handleSearchSubmit}>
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

      {/* Основное содержимое мастерской */}
      <div className="main-container">
        <div className="workshop-top-bar">
          <div className="workshop-tabs-wrapper">
            <div className="view-icons">
              <button
                className={`view-icon-btn ${currentView === 'grid' ? 'active' : ''}`}
                onClick={() => handleViewChange('grid')}
                title="Плитка"
              >
                📱
              </button>
              <button
                className={`view-icon-btn ${currentView === 'list' ? 'active' : ''}`}
                onClick={() => handleViewChange('list')}
                title="Строки"
              >
                📄
              </button>
            </div>
            <div className="workshop-tabs">
              {renderTabs()}
            </div>
          </div>
          <button className="create-project-btn" onClick={handleCreateProject}>
            ➕ Создать проект
          </button>
        </div>

        {renderFilters()}

        <div className={`projects-grid-workshop ${currentView === 'list' ? 'list-view' : 'grid-view'}`} ref={containerRef}>
          {currentTab === 'stats' ? renderStats() : renderItems()}
        </div>
      </div>
    </div>
  );
};

export default WorkshopPage;