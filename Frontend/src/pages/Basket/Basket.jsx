// src/pages/Basket/Basket.jsx
import React, { useState, useEffect } from 'react';
import './Basket.css';

// Начальные данные товаров
const initialItems = [
  { id: 1, name: '3D-принтер Anycubic Photon', seller: 'ТехноПринт', price: 24990, emoji: '🖨️' },
  { id: 2, name: 'Набор Arduino Mega 2560', seller: 'Электроникс', price: 4590, emoji: '🔧' },
  { id: 3, name: 'Плата Raspberry Pi 4', seller: 'Компьютерный мир', price: 12990, emoji: '💻' },
  { id: 4, name: 'Паяльная станция Lukey 852D+', seller: 'Инструменты+', price: 8490, emoji: '🔌' },
];

const Basket = () => {
  const [items, setItems] = useState(
    initialItems.map(item => ({ ...item, quantity: 1, checked: true }))
  );
  const [selectAll, setSelectAll] = useState(true);
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  useEffect(() => {
    const allChecked = items.every(item => item.checked);
    setSelectAll(allChecked);
  }, [items]);

  const handleSelectAll = () => {
    const newState = !selectAll;
    setSelectAll(newState);
    setItems(items.map(item => ({ ...item, checked: newState })));
  };

  const toggleItemCheck = (id) => {
    setItems(items.map(item =>
      item.id === id ? { ...item, checked: !item.checked } : item
    ));
  };

  const changeQuantity = (id, delta) => {
    setItems(items.map(item =>
      item.id === id
        ? { ...item, quantity: Math.max(1, item.quantity + delta) }
        : item
    ));
  };

  const getTotals = () => {
    let totalItems = 0;
    let totalSum = 0;
    items.forEach(item => {
      if (item.checked) {
        totalItems += item.quantity;
        totalSum += item.price * item.quantity;
      }
    });
    return { totalItems, totalSum };
  };

  const { totalItems, totalSum } = getTotals();

  const handleCheckout = () => {
    if (totalItems === 0) return;
    const selected = items.filter(item => item.checked);
    alert(
      `✅ Заказ оформлен!\nТовары:\n${selected.map(i =>
        `${i.name} × ${i.quantity} = ${(i.price * i.quantity).toLocaleString()} ₽`
      ).join('\n')}\n\nСумма: ${totalSum.toLocaleString()} ₽`
    );
  };

  const togglePanel = () => setIsPanelOpen(!isPanelOpen);
  const closePanel = () => setIsPanelOpen(false);

  return (
    <div className="basket-page">
      {/* Панель фильтров (оставлена как есть) */}
      <div className={`slide-panel ${isPanelOpen ? 'open' : ''}`}>
        <div className="panel-header">
          <span>🔍 Фильтры</span>
          <button className="close-panel" onClick={closePanel}>✕</button>
        </div>
        <div className="panel-content">
          {/* содержимое фильтров – без изменений, см. предыдущий код */}
          <div className="filter-group">
            <label>Проекты</label>
            <div className="custom-select">
              <div className="select-trigger">Выберите Проекты</div>
              <div className="select-dropdown">
                <label className="select-option"><input type="checkbox" /> Электроника</label>
                <label className="select-option"><input type="checkbox" /> Механика</label>
                <label className="select-option"><input type="checkbox" /> Оптика</label>
                <label className="select-option"><input type="checkbox" /> Софт</label>
              </div>
            </div>
          </div>
          <div className="filter-group">
            <label>Технологии</label>
            <div className="custom-select">
              <div className="select-trigger">Выберите технологии</div>
              <div className="select-dropdown">
                <label className="select-option"><input type="checkbox" /> ИИ</label>
                <label className="select-option"><input type="checkbox" /> 3D печать</label>
                <label className="select-option"><input type="checkbox" /> IoT</label>
                <label className="select-option"><input type="checkbox" /> Робототехника</label>
              </div>
            </div>
          </div>
          <div className="filter-group">
            <label>Материалы</label>
            <div className="custom-select">
              <div className="select-trigger">Выберите материалы</div>
              <div className="select-dropdown">
                <label className="select-option"><input type="checkbox" /> Пластик</label>
                <label className="select-option"><input type="checkbox" /> Металл</label>
                <label className="select-option"><input type="checkbox" /> Композит</label>
                <label className="select-option"><input type="checkbox" /> Керамика</label>
              </div>
            </div>
          </div>
          <div className="filter-group">
            <label>Рейтинг</label>
            <select className="styled-select">
              <option value="all">Любой</option>
              <option value="4">Выше 4 звезд</option>
              <option value="4.5">Выше 4.5</option>
              <option value="top10">Топ 10</option>
            </select>
          </div>
          <div className="filter-group">
            <div className="cost-header">
              <label>Стоимость ($)</label>
              <label className="free-checkbox"><input type="checkbox" /> Бесплатно</label>
            </div>
            <div className="price-range">
              <input type="number" placeholder="от" />
              <input type="number" placeholder="до" />
            </div>
          </div>
          <div className="panel-actions">
            <button className="apply-btn">Применить</button>
            <button className="reset-btn">Сбросить</button>
          </div>
        </div>
      </div>

      {/* Строка поиска */}
      <div className="sticky-search">
        <div className="main-container">
          <div className="action-bar">
            <button className="filter-btn" onClick={togglePanel}>🧹 Фильтр</button>
            <div className="search-wrapper">
              <input type="text" placeholder="Поиск товаров, дизайнеров..." />
              <div className="category-chips">
                <button className="cat-chip active">Товары</button>
                <button className="cat-chip">3D модели</button>
                <button className="cat-chip">Люди</button>
                <button className="cat-chip">Компания</button>
              </div>
              <button>🔍</button>
            </div>
            <div className="action-icons">
              <button className="icon-btn" title="Корзина">🛒</button>
              <button className="icon-btn" title="Избранное">❤️</button>
              <button className="icon-btn" title="Заказы">📦</button>
              <a href="chat.html" className="icon-btn" title="Сообщения">💬</a>
              <button className="icon-btn" title="Уведомления">🔔</button>
            </div>
          </div>
        </div>
      </div>

      {/* Основной блок корзины */}
      <div className="basket-wrapper">
        <div className="basket-items">
          <h1 className="basket-title">Корзина</h1>
          <div className="basket-list">
            <div className="select-all-row">
              <input type="checkbox" checked={selectAll} onChange={handleSelectAll} />
              <label>Выбрать все</label>
            </div>
            {items.map(item => (
              <div className="basket-item" key={item.id}>
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() => toggleItemCheck(item.id)}
                />
                <div className="item-image">{item.emoji}</div>
                <div className="item-details">
                  <div className="item-name">{item.name}</div>
                  <div className="item-seller">Продавец: {item.seller}</div>
                  <div className="item-price">{item.price.toLocaleString()} ₽</div>
                </div>
                <div className="item-actions">
                  <div className="quantity">
                    <button onClick={() => changeQuantity(item.id, -1)}>−</button>
                    <span>{item.quantity}</span>
                    <button onClick={() => changeQuantity(item.id, 1)}>+</button>
                  </div>
                  <button
                    className="btn-write"
                    onClick={() => alert(`📨 Написать продавцу "${item.name}"`)}
                  >
                    Написать продавцу
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="basket-summary">
          <h3>Оформление заказа</h3>
          <div className="summary-row">
            <span>Товары ({totalItems})</span>
            <span>{totalSum.toLocaleString()} ₽</span>
          </div>
          <div className="summary-row total">
            <span>Итого</span>
            <span>{totalSum.toLocaleString()} ₽</span>
          </div>
          <button
            className="btn-checkout"
            disabled={totalItems === 0}
            onClick={handleCheckout}
          >
            {totalItems > 0 ? `Оформить заказ (${totalItems})` : 'Оформить заказ'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Basket;