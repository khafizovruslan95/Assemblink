// src/pages/Settings/Avatar/AvatarModal.jsx
import React, { useState, useRef, useEffect } from 'react';
import './AvatarModal.css';

const AvatarModal = ({
    isOpen,
    onClose,
    avatarGallery,
    selectedIndex,
    onSelect,
    onAdd,
    onRemove,
    ITEMS_PER_PAGE = 5,
    ITEM_WIDTH = 80,
    GAP = 12,
}) => {
    const [currentPage, setCurrentPage] = useState(0);
    const sliderRef = useRef(null);
    const fileInputRef = useRef(null);

    const totalItems = avatarGallery.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
    const STEP = (ITEM_WIDTH + GAP) * ITEMS_PER_PAGE;

    useEffect(() => {
        if (totalItems > 0 && selectedIndex !== null && selectedIndex !== undefined) {
            const page = Math.floor(selectedIndex / ITEMS_PER_PAGE);
            setCurrentPage(page);
            if (sliderRef.current) {
                sliderRef.current.scrollLeft = page * STEP;
            }
        }
    }, [selectedIndex, totalItems, STEP, ITEMS_PER_PAGE]);

    const handleSliderScroll = () => {
        if (sliderRef.current) {
            const scrollLeft = sliderRef.current.scrollLeft;
            const page = Math.round(scrollLeft / STEP);
            if (page !== currentPage && page >= 0 && page < totalPages) {
                setCurrentPage(page);
            }
        }
    };

    const handleAddClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            onAdd(file);
        }
        e.target.value = '';
    };

    const handleRemove = (index) => {
        onRemove(index);
    };

    const handleSelect = (index) => {
        onSelect(index);
    };

    const handlePageChange = (pageIndex) => {
        if (sliderRef.current) {
            sliderRef.current.scrollLeft = pageIndex * STEP;
        }
    };

    if (!isOpen) return null;

    const currentAvatar = avatarGallery[selectedIndex] || null;

    return (
        <div className="avatar-modal-overlay" onClick={onClose}>
            <div className="avatar-modal" onClick={(e) => e.stopPropagation()}>
                <button
                    className="avatar-modal-close-btn"
                    onClick={onClose}
                    aria-label="Закрыть"
                >
                    ✕
                </button>
                <h3>Фотография профиля</h3>

                <div className="avatar-modal-preview-row">
                    <div className="avatar-modal-preview-item rectangle">
                        {currentAvatar ? (
                            <img src={currentAvatar} alt="Прямоугольное превью" />
                        ) : (
                            <div className="no-photo">Фото не выбрано</div>
                        )}
                    </div>
                    <div className="avatar-modal-preview-item square">
                        {currentAvatar ? (
                            <img src={currentAvatar} alt="Квадратное превью" />
                        ) : (
                            <div className="no-photo">Фото не выбрано</div>
                        )}
                    </div>
                </div>

                <div className="avatar-modal-slider-section">
                    <div className="avatar-modal-slider-row">
                        <button
                            className="avatar-modal-add-btn"
                            onClick={handleAddClick}
                            title="Добавить фото"
                        >
                            +
                        </button>
                        <div
                            className="avatar-modal-slider-container"
                            ref={sliderRef}
                            onScroll={handleSliderScroll}
                        >
                            {avatarGallery.map((img, idx) => (
                                <div
                                    key={idx}
                                    className="avatar-modal-slider-item-wrapper"
                                >
                                    <div
                                        className={`avatar-modal-slider-item ${selectedIndex === idx ? 'active' : ''}`}
                                        onClick={() => handleSelect(idx)}
                                    >
                                        <img src={img} alt={`Фото ${idx + 1}`} />
                                    </div>
                                    {avatarGallery.length > 1 && (
                                        <button
                                            className="avatar-modal-slider-remove"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleRemove(idx);
                                            }}
                                            aria-label="Удалить фото"
                                        >
                                            ✕
                                        </button>
                                    )}
                                </div>
                            ))}
                            {avatarGallery.length === 0 && (
                                <div className="avatar-modal-slider-item">
                                    <div className="slider-placeholder">Нет фото</div>
                                </div>
                            )}
                        </div>
                    </div>

                    {totalPages > 1 && (
                        <div className="avatar-modal-pagination">
                            {Array.from({ length: totalPages }).map((_, idx) => (
                                <button
                                    key={idx}
                                    className={`avatar-modal-dot ${currentPage === idx ? 'active' : ''}`}
                                    onClick={() => handlePageChange(idx)}
                                    aria-label={`Страница ${idx + 1}`}
                                />
                            ))}
                        </div>
                    )}
                </div>

                <input
                    type="file"
                    accept="image/*"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden-file-input"
                />
            </div>
        </div>
    );
};

export default AvatarModal;