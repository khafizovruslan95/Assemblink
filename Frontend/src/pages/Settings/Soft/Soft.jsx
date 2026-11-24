// src/pages/Settings/Soft/Soft.jsx
import React, { useState, useEffect } from 'react';
import './Soft.css';

const Soft = () => {
    const [softwareList, setSoftwareList] = useState([]);

    // Загрузка из localStorage при монтировании
    useEffect(() => {
        const stored = localStorage.getItem('softwareList');
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                setSoftwareList(parsed);
            } catch (e) {
                console.error('Ошибка загрузки softwareList:', e);
            }
        }
    }, []);

    // Сохранение в localStorage при изменении
    useEffect(() => {
        if (softwareList.length > 0) {
            localStorage.setItem('softwareList', JSON.stringify(softwareList));
        } else {
            localStorage.removeItem('softwareList');
        }
    }, [softwareList]);

    // Добавление новой карточки
    const addSoftware = () => {
        const newItem = {
            id: Date.now() + '-' + Math.random().toString(36).slice(2, 9),
            name: '',
        };
        setSoftwareList(prev => [...prev, newItem]);
    };

    // Удаление карточки
    const removeSoftware = (id) => {
        setSoftwareList(prev => prev.filter(item => item.id !== id));
    };

    // Изменение названия
    const handleNameChange = (id, value) => {
        setSoftwareList(prev =>
            prev.map(item =>
                item.id === id ? { ...item, name: value } : item
            )
        );
    };

    return (
        <div className="soft-section">
            <div className="soft-header">
                <label>Программное обеспечение</label>
                <button className="add-soft-btn" onClick={addSoftware}>
                    + Добавить
                </button>
            </div>

            {softwareList.map((item) => (
                <div key={item.id} className="soft-card">
                    <div className="soft-card-content">
                        <input
                            type="text"
                            className="soft-name-input"
                            value={item.name}
                            onChange={(e) => handleNameChange(item.id, e.target.value)}
                            placeholder="Наименование ПО"
                        />
                    </div>
                    <button
                        className="remove-soft-btn"
                        onClick={() => removeSoftware(item.id)}
                        aria-label="Удалить"
                    >
                        ✕
                    </button>
                </div>
            ))}

            {softwareList.length === 0 && (
                <div style={{ color: '#8ba3c2', padding: '16px 0' }}>
                    Нет добавленного ПО
                </div>
            )}
        </div>
    );
};

export default Soft;