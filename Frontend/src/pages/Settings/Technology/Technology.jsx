// src/pages/Settings/Technology/Technology.jsx
import React, { useState, useRef, useEffect } from 'react';
import {
    createTechnology,
    updateTechnology,
    deleteTechnology,
    getBaseImplementations,
} from '../../../api/technology';
import './Technology.css';

const Technology = ({ technologyList, setTechnologyList, baseTechnologies = [] }) => {
    const [loadingTechId, setLoadingTechId] = useState(null);
    const [error, setError] = useState('');
    const [techPages, setTechPages] = useState({});
    const sliderRefs = useRef({});
    const fileInputRefs = useRef({});
    const uploadLock = useRef({});
    const [baseImplementations, setBaseImplementations] = useState([]);

    const ITEMS_PER_PAGE = 5;
    const ITEM_WIDTH = 80;
    const GAP = 12;
    const STEP = (ITEM_WIDTH + GAP) * ITEMS_PER_PAGE;

    // Загрузка базовых реализаций при монтировании
    useEffect(() => {
        const loadImplementations = async () => {
            try {
                const data = await getBaseImplementations();
                setBaseImplementations(data);
            } catch (err) {
                console.error('Ошибка загрузки базовых реализаций:', err);
            }
        };
        loadImplementations();
    }, []);

    // Инициализация страниц для пагинации слайдера
    useEffect(() => {
        const initialPages = {};
        technologyList.forEach(tech => {
            initialPages[tech.id] = 0;
        });
        setTechPages(initialPages);
    }, [technologyList.map(tech => tech.id).join(',')]);

    // Функция поиска базовой технологии по имени (регистронезависимо)
    const findBaseTechnology = (name) => {
        const trimmed = name.trim();
        if (!trimmed) return null;
        return baseTechnologies.find(
            b => b.name.toLowerCase() === trimmed.toLowerCase()
        ) || null;
    };

    // Добавление новой технологии
    const addTechnology = async () => {
        setError('');
        const newTech = {
            name: 'Новая технология',
            level: 50,
            description: '',
            implementations: [],
            images: [],
            base_technology: null,
        };

        try {
            const created = await createTechnology(newTech);
            const transformed = {
                ...created,
                images: (created.images || []).map((src, index) => ({
                    id: `${created.id}-img-${index}`,
                    src,
                })),
            };
            setTechnologyList(prev => [...prev, transformed]);
            setTechPages(prev => ({ ...prev, [created.id]: 0 }));
        } catch (err) {
            console.error('Ошибка создания технологии:', err);
            let msg = 'Не удалось добавить технологию';
            if (err.response) {
                if (err.response.status === 401) msg = 'Не авторизован. Войдите заново.';
                else if (err.response.status === 403) msg = 'Доступ запрещён (CSRF?).';
                else if (err.response.data?.detail) msg = err.response.data.detail;
                if (err.response.data) {
                    console.error('Детали ошибки:', err.response.data);
                }
            } else if (err.message === 'Network Error') {
                msg = 'Сервер недоступен. Проверьте запущен ли Django.';
            }
            setError(msg);
        }
    };

    // Удаление технологии
    const removeTechnology = async (id) => {
        setError('');
        setLoadingTechId(id);
        try {
            await deleteTechnology(id);
            setTechnologyList(prev => prev.filter(item => item.id !== id));
            delete sliderRefs.current[id];
            delete fileInputRefs.current[id];
            const newPages = { ...techPages };
            delete newPages[id];
            setTechPages(newPages);
        } catch (err) {
            console.error('Ошибка удаления технологии:', err);
            let msg = 'Не удалось удалить технологию';
            if (err.response?.data?.detail) msg = err.response.data.detail;
            setError(msg);
        } finally {
            setLoadingTechId(null);
        }
    };

    // Локальное изменение полей (без отправки на сервер)
    const handleTechnologyChange = (id, field, value) => {
        setTechnologyList(prev =>
            prev.map(item => {
                if (item.id !== id) return item;
                let updated = { ...item, [field]: value };
                if (field === 'name') {
                    const base = findBaseTechnology(value);
                    updated.base_technology = base ? base.id : null;
                }
                if (field === 'level') {
                    updated.level = Math.round(parseInt(value, 10) / 5) * 5;
                }
                return updated;
            })
        );
    };

    // Работа с реализациями
    const addImplementation = (techId) => {
        setTechnologyList(prev =>
            prev.map(item =>
                item.id === techId
                    ? { ...item, implementations: [...item.implementations, ''] }
                    : item
            )
        );
    };

    const handleImplementationChange = (techId, index, value) => {
        setTechnologyList(prev =>
            prev.map(item =>
                item.id === techId
                    ? {
                        ...item,
                        implementations: item.implementations.map((impl, i) =>
                            i === index ? value : impl
                        ),
                    }
                    : item
            )
        );
    };

    const removeImplementation = (techId, index) => {
        setTechnologyList(prev =>
            prev.map(item =>
                item.id === techId
                    ? {
                        ...item,
                        implementations: item.implementations.filter((_, i) => i !== index),
                    }
                    : item
            )
        );
    };

    // Формирование payload для отправки на сервер
    const buildPayload = (tech) => ({
        name: tech.name.trim() || 'Без названия',
        level: tech.level,
        description: tech.description || '',
        implementations: tech.implementations || [],
        images: tech.images.map(img => img.src),
        base_technology: tech.base_technology || null,
    });

    // Загрузка изображений (отправляется сразу на сервер)
    const handleImagesUpload = async (techId, files) => {
        if (!files || files.length === 0) return;
        if (uploadLock.current[techId]) {
            console.warn('Загрузка уже выполняется');
            return;
        }
        uploadLock.current[techId] = true;

        const fileArray = Array.from(files);
        const readers = fileArray.map(file => {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = (e) => resolve(e.target.result);
                reader.onerror = (e) => reject(e.target.error);
                reader.readAsDataURL(file);
            });
        });

        try {
            const results = await Promise.allSettled(readers);
            const successfulImages = results
                .filter(result => result.status === 'fulfilled')
                .map(result => result.value);

            if (successfulImages.length === 0) {
                console.warn('Не удалось прочитать ни одного файла');
                uploadLock.current[techId] = false;
                return;
            }

            const tech = technologyList.find(t => t.id === techId);
            if (!tech) {
                uploadLock.current[techId] = false;
                return;
            }

            const newImages = successfulImages.map(src => ({
                id: `temp-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
                src,
            }));

            const updatedTech = { ...tech, images: [...tech.images, ...newImages] };
            setTechnologyList(prev =>
                prev.map(t =>
                    t.id === techId ? updatedTech : t
                )
            );

            const payload = buildPayload(updatedTech);
            setLoadingTechId(techId);
            const response = await updateTechnology(techId, payload);

            const allImagesWithUrls = (response.images || []).map((url, index) => ({
                id: `${techId}-img-${Date.now()}-${index}`,
                src: url,
            }));

            setTechnologyList(prev =>
                prev.map(t =>
                    t.id === techId ? { ...t, images: allImagesWithUrls } : t
                )
            );

            setTimeout(() => {
                const container = sliderRefs.current[techId];
                if (container) {
                    const totalItems = allImagesWithUrls.length;
                    const lastPage = Math.max(0, Math.ceil(totalItems / ITEMS_PER_PAGE) - 1);
                    container.scrollLeft = lastPage * STEP;
                }
            }, 150);

        } catch (err) {
            console.error('Ошибка загрузки изображений:', err);
            setError('Не удалось загрузить изображения');
            setTechnologyList(prev =>
                prev.map(t =>
                    t.id === techId
                        ? { ...t, images: t.images.filter(img => !img.id.startsWith('temp-')) }
                        : t
                )
            );
        } finally {
            setLoadingTechId(null);
            uploadLock.current[techId] = false;
        }
    };

    // Удаление изображения (отправляется сразу на сервер)
    const removeImage = async (techId, imageId) => {
        if (uploadLock.current[techId]) {
            console.warn('Дождитесь завершения загрузки');
            return;
        }

        const tech = technologyList.find(t => t.id === techId);
        if (!tech) return;

        const updatedImages = tech.images.filter(img => img.id !== imageId);
        const updatedTech = { ...tech, images: updatedImages };
        setTechnologyList(prev =>
            prev.map(t =>
                t.id === techId ? updatedTech : t
            )
        );

        setLoadingTechId(techId);
        try {
            const payload = buildPayload(updatedTech);
            const response = await updateTechnology(techId, payload);
            const allImagesWithUrls = (response.images || []).map((url, index) => ({
                id: `${techId}-img-${Date.now()}-${index}`,
                src: url,
            }));
            setTechnologyList(prev =>
                prev.map(t =>
                    t.id === techId ? { ...t, images: allImagesWithUrls } : t
                )
            );
        } catch (err) {
            console.error('Ошибка удаления изображения:', err);
            setError('Не удалось удалить изображение');
            setTechnologyList(prev =>
                prev.map(t =>
                    t.id === techId ? { ...t, images: tech.images } : t
                )
            );
        } finally {
            setLoadingTechId(null);
        }
    };

    const triggerFileInput = (techId) => {
        const input = fileInputRefs.current[techId];
        if (input) input.click();
    };

    const handleFileInputChange = (techId, e) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            handleImagesUpload(techId, files);
        }
        e.target.value = '';
    };

    // Пагинация слайдера
    const handleSliderScroll = (techId) => {
        const container = sliderRefs.current[techId];
        if (container) {
            const scrollLeft = container.scrollLeft;
            const techItem = technologyList.find(item => item.id === techId);
            if (!techItem) return;
            const totalItems = techItem.images.length;
            const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
            const page = Math.round(scrollLeft / STEP);
            if (page !== techPages[techId] && page >= 0 && page < totalPages) {
                setTechPages(prev => ({ ...prev, [techId]: page }));
            }
        }
    };

    const handlePageChange = (techId, pageIndex) => {
        const container = sliderRefs.current[techId];
        if (container) {
            container.scrollLeft = pageIndex * STEP;
            setTechPages(prev => ({ ...prev, [techId]: pageIndex }));
        }
    };

    // Список опций для автокомплита названия – только базовые технологии
    const allOptions = baseTechnologies.map(b => b.name);

    // Список опций для автокомплита реализаций – базовые реализации
    const implementationOptions = baseImplementations.map(b => b.name);

    return (
        <div className="technology-section">
            <div className="technology-header">
                <label>Технологии</label>
                <button type="button" className="add-technology-btn" onClick={addTechnology}>
                    + Добавить технологию
                </button>
            </div>

            {error && <div className="settings-error" style={{ marginBottom: '10px' }}>{error}</div>}

            {technologyList.map((tech) => {
                const totalItems = tech.images.length;
                const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
                const currentPage = techPages[tech.id] || 0;

                return (
                    <div key={tech.id} className="technology-card">
                        <div className="technology-card-body">
                            {/* Строка: Название + Уровень */}
                            <div className="technology-header-row">
                                <div className="tech-name-level">
                                    <input
                                        type="text"
                                        className="tech-name-input"
                                        value={tech.name}
                                        onChange={(e) => handleTechnologyChange(tech.id, 'name', e.target.value)}
                                        placeholder="Название технологии"
                                        list={`tech-options-${tech.id}`}
                                        disabled={loadingTechId === tech.id}
                                    />
                                    <datalist id={`tech-options-${tech.id}`}>
                                        {allOptions.map((option, idx) => (
                                            <option key={idx} value={option} />
                                        ))}
                                    </datalist>

                                    <div className="tech-level-wrapper">
                                        <input
                                            type="range"
                                            className="tech-level-slider"
                                            min="0"
                                            max="100"
                                            step="5"
                                            value={tech.level}
                                            onChange={(e) => handleTechnologyChange(tech.id, 'level', parseInt(e.target.value, 10))}
                                            disabled={loadingTechId === tech.id}
                                        />
                                        <span className="tech-level-value">{tech.level}%</span>
                                    </div>
                                </div>
                                <button
                                    className="remove-technology-btn"
                                    onClick={() => removeTechnology(tech.id)}
                                    disabled={loadingTechId === tech.id}
                                    aria-label="Удалить технологию"
                                >
                                    ✕
                                </button>
                            </div>

                            {/* Реализации */}
                            <div className="form-group implementations-group">
                                <div className="implementations-header">
                                    <label>Реализация технологии</label>
                                    <button
                                        type="button"
                                        className="add-implementation-btn"
                                        onClick={() => addImplementation(tech.id)}
                                        disabled={loadingTechId === tech.id}
                                    >
                                        + Добавить
                                    </button>
                                </div>

                                {tech.implementations && tech.implementations.length > 0 ? (
                                    <div className="implementations-list">
                                        {tech.implementations.map((impl, idx) => (
                                            <div key={idx} className="implementation-item">
                                                <input
                                                    type="text"
                                                    className="implementation-input"
                                                    value={impl}
                                                    onChange={(e) =>
                                                        handleImplementationChange(tech.id, idx, e.target.value)
                                                    }
                                                    placeholder="Например: CAD, CAM; 3D печать (Cura)..."
                                                    list={`impl-options-${tech.id}`}
                                                    disabled={loadingTechId === tech.id}
                                                />
                                                <datalist id={`impl-options-${tech.id}`}>
                                                    {implementationOptions.map((option, i) => (
                                                        <option key={i} value={option} />
                                                    ))}
                                                </datalist>
                                                <button
                                                    type="button"
                                                    className="remove-implementation-btn"
                                                    onClick={() => removeImplementation(tech.id, idx)}
                                                    disabled={loadingTechId === tech.id}
                                                    aria-label="Удалить реализацию"
                                                >
                                                    ✕
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="implementations-empty">Нет добавленных реализаций</div>
                                )}
                            </div>

                            {/* Описание */}
                            <div className="form-group">
                                <label>Описание</label>
                                <textarea
                                    className="tech-description-textarea"
                                    value={tech.description}
                                    onChange={(e) => handleTechnologyChange(tech.id, 'description', e.target.value)}
                                    rows="3"
                                    placeholder="Опишите технологию, её особенности, применяемые материалы..."
                                    disabled={loadingTechId === tech.id}
                                />
                            </div>

                            {/* Слайдер изображений (без заголовка) */}
                            <div className="form-group">
                                {/* <label>Файлы</label> — УДАЛЁН */}
                                <div className="tech-slider-section">
                                    <div className="tech-slider-row">
                                        <button
                                            className="tech-add-btn"
                                            onClick={() => triggerFileInput(tech.id)}
                                            title="Добавить изображения"
                                            disabled={loadingTechId === tech.id}
                                        >
                                            +
                                        </button>
                                        <div
                                            className="tech-slider-container"
                                            ref={(el) => {
                                                if (el) sliderRefs.current[tech.id] = el;
                                            }}
                                            onScroll={() => handleSliderScroll(tech.id)}
                                        >
                                            {tech.images.map((img) => (
                                                <div
                                                    key={img.id}
                                                    className="tech-slider-item-wrapper"
                                                >
                                                    <div className="tech-slider-item">
                                                        <img src={img.src} alt="Изображение" />
                                                    </div>
                                                    <button
                                                        className="tech-slider-remove"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            removeImage(tech.id, img.id);
                                                        }}
                                                        disabled={loadingTechId === tech.id}
                                                        aria-label="Удалить изображение"
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            ))}
                                            {tech.images.length === 0 && (
                                                <div style={{ padding: '8px', color: '#8ba3c2' }}>Нет изображений</div>
                                            )}
                                        </div>
                                    </div>

                                    {totalPages > 1 && (
                                        <div className="tech-pagination">
                                            {Array.from({ length: totalPages }).map((_, idx) => (
                                                <button
                                                    key={idx}
                                                    className={`tech-dot ${currentPage === idx ? 'active' : ''}`}
                                                    onClick={() => handlePageChange(tech.id, idx)}
                                                    aria-label={`Страница ${idx + 1}`}
                                                />
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <input
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    ref={(el) => {
                                        if (el) fileInputRefs.current[tech.id] = el;
                                    }}
                                    onChange={(e) => handleFileInputChange(tech.id, e)}
                                    style={{ display: 'none' }}
                                    disabled={loadingTechId === tech.id}
                                />
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default Technology;