// src/pages/Settings/Experience/Experience.jsx
import React, { useState, useRef, useEffect } from 'react';
import {
    createExperience,
    updateExperience,
    deleteExperience,
} from '../../../api/experience';
import {
    getBasePositions,
    getBaseCompanies,
} from '../../../api/basic-settings';
import './Experience.css';

const Experience = ({
    experienceList,
    setExperienceList,
    basePositions = [],
    baseCompanies = [],
}) => {
    const [loadingExpId, setLoadingExpId] = useState(null);
    const [error, setError] = useState('');
    const [expPages, setExpPages] = useState({});
    const expSliderRefs = useRef({});
    const fileInputRefs = useRef({});
    const uploadLock = useRef({});

    const [positionsList, setPositionsList] = useState(basePositions);
    const [companiesList, setCompaniesList] = useState(baseCompanies);

    const ITEMS_PER_PAGE = 5;
    const ITEM_WIDTH = 80;
    const GAP = 12;
    const STEP = (ITEM_WIDTH + GAP) * ITEMS_PER_PAGE;

    // Загрузка базовых справочников (если не передали с родителя)
    useEffect(() => {
        if (basePositions && basePositions.length > 0) {
            setPositionsList(basePositions);
        } else {
            getBasePositions()
                .then(data => setPositionsList(data))
                .catch(err => console.error('Ошибка загрузки базовых должностей:', err));
        }
    }, [basePositions]);

    useEffect(() => {
        if (baseCompanies && baseCompanies.length > 0) {
            setCompaniesList(baseCompanies);
        } else {
            getBaseCompanies()
                .then(data => setCompaniesList(data))
                .catch(err => console.error('Ошибка загрузки базовых компаний:', err));
        }
    }, [baseCompanies]);

    // Инициализация страниц при изменении списка
    useEffect(() => {
        const initialPages = {};
        experienceList.forEach(exp => {
            initialPages[exp.id] = 0;
        });
        setExpPages(initialPages);
    }, [experienceList.map(exp => exp.id).join(',')]);

    // Поиск базовой должности по имени
    const findBasePosition = (name) => {
        const trimmed = (name || '').trim();
        if (!trimmed) return null;
        return positionsList.find(
            p => p.name.toLowerCase() === trimmed.toLowerCase()
        ) || null;
    };

    // Поиск базовой компании по имени
    const findBaseCompany = (name) => {
        const trimmed = (name || '').trim();
        if (!trimmed) return null;
        return companiesList.find(
            c => c.name.toLowerCase() === trimmed.toLowerCase()
        ) || null;
    };

    // Добавление нового опыта
    const addExperience = async () => {
        setError('');
        const newItem = {
            company: 'Новая компания',
            position: 'Новая должность',
            start_date: null,
            end_date: null,
            is_current: false,
            description: '',
            images: [],
        };

        try {
            const created = await createExperience(newItem);
            const transformed = {
                ...created,
                images: (created.images || []).map((src, index) => ({
                    id: `${created.id}-img-${index}`,
                    src,
                })),
            };
            setExperienceList(prev => [...prev, transformed]);
            setExpPages(prev => ({ ...prev, [created.id]: 0 }));
        } catch (err) {
            console.error('Ошибка создания опыта:', err);
            let msg = 'Не удалось добавить опыт';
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

    // Удаление опыта
    const removeExperience = async (id) => {
        setError('');
        setLoadingExpId(id);
        try {
            await deleteExperience(id);
            setExperienceList(prev => prev.filter(item => item.id !== id));
            delete expSliderRefs.current[id];
            delete fileInputRefs.current[id];
            const newPages = { ...expPages };
            delete newPages[id];
            setExpPages(newPages);
        } catch (err) {
            console.error('Ошибка удаления опыта:', err);
            let msg = 'Не удалось удалить запись';
            if (err.response?.data?.detail) msg = err.response.data.detail;
            setError(msg);
        } finally {
            setLoadingExpId(null);
        }
    };

    // Локальное изменение полей
    const handleExperienceChange = (id, field, value) => {
        setExperienceList(prev =>
            prev.map(item => {
                if (item.id !== id) return item;
                let updated = { ...item, [field]: value };

                // Если изменилась должность — обновляем base_position
                if (field === 'position') {
                    const base = findBasePosition(value);
                    updated.base_position = base ? base.id : null;
                }
                // Если изменилась компания — обновляем base_company
                if (field === 'company') {
                    const base = findBaseCompany(value);
                    updated.base_company = base ? base.id : null;
                }
                return updated;
            })
        );
    };

    // Обработка переключения чекбокса «Моя текущая работа»
    const handleCurrentJobToggle = (id, checked) => {
        setExperienceList(prev =>
            prev.map(item => {
                if (item.id !== id) return item;
                return {
                    ...item,
                    is_current: checked,
                    end_date: checked ? null : item.end_date,
                };
            })
        );
    };

    // Формирование payload
    const buildPayload = (exp) => ({
        company: (exp.company || '').trim() || 'Не указано',
        position: (exp.position || '').trim() || 'Не указано',
        start_date: exp.start_date || null,
        end_date: exp.is_current ? null : (exp.end_date || null),
        is_current: !!exp.is_current,
        description: exp.description || '',
        images: exp.images.map(img => img.src),
        base_position: exp.base_position || null,
        base_company: exp.base_company || null,
    });

    // Загрузка изображений
    const handleExperienceImagesUpload = async (id, files) => {
        if (!files || files.length === 0) return;
        if (uploadLock.current[id]) {
            console.warn('Загрузка уже выполняется');
            return;
        }
        uploadLock.current[id] = true;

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
                uploadLock.current[id] = false;
                return;
            }

            const exp = experienceList.find(e => e.id === id);
            if (!exp) {
                uploadLock.current[id] = false;
                return;
            }

            const newImages = successfulImages.map(src => ({
                id: `temp-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
                src,
            }));

            const updatedExp = { ...exp, images: [...exp.images, ...newImages] };
            setExperienceList(prev =>
                prev.map(e => (e.id === id ? updatedExp : e))
            );

            const payload = buildPayload(updatedExp);
            setLoadingExpId(id);
            const response = await updateExperience(id, payload);

            const allImagesWithUrls = (response.images || []).map((url, index) => ({
                id: `${id}-img-${Date.now()}-${index}`,
                src: url,
            }));

            setExperienceList(prev =>
                prev.map(e => (e.id === id ? { ...e, images: allImagesWithUrls } : e))
            );

            setTimeout(() => {
                const container = expSliderRefs.current[id];
                if (container) {
                    const totalItems = allImagesWithUrls.length;
                    const lastPage = Math.max(0, Math.ceil(totalItems / ITEMS_PER_PAGE) - 1);
                    container.scrollLeft = lastPage * STEP;
                }
            }, 150);
        } catch (err) {
            console.error('Ошибка загрузки изображений:', err);
            setError('Не удалось загрузить изображения');
            setExperienceList(prev =>
                prev.map(e =>
                    e.id === id
                        ? { ...e, images: e.images.filter(img => !img.id.startsWith('temp-')) }
                        : e
                )
            );
        } finally {
            setLoadingExpId(null);
            uploadLock.current[id] = false;
        }
    };

    // Удаление изображения
    const removeExperienceImage = async (expId, imageId) => {
        if (uploadLock.current[expId]) {
            console.warn('Дождитесь завершения загрузки');
            return;
        }

        const exp = experienceList.find(e => e.id === expId);
        if (!exp) return;

        const updatedImages = exp.images.filter(img => img.id !== imageId);
        const updatedExp = { ...exp, images: updatedImages };
        setExperienceList(prev =>
            prev.map(e => (e.id === expId ? updatedExp : e))
        );

        setLoadingExpId(expId);
        try {
            const payload = buildPayload(updatedExp);
            const response = await updateExperience(expId, payload);
            const allImagesWithUrls = (response.images || []).map((url, index) => ({
                id: `${expId}-img-${Date.now()}-${index}`,
                src: url,
            }));
            setExperienceList(prev =>
                prev.map(e => (e.id === expId ? { ...e, images: allImagesWithUrls } : e))
            );
        } catch (err) {
            console.error('Ошибка удаления изображения:', err);
            setError('Не удалось удалить изображение');
            setExperienceList(prev =>
                prev.map(e => (e.id === expId ? { ...e, images: exp.images } : e))
            );
        } finally {
            setLoadingExpId(null);
        }
    };

    const triggerExperienceFileInput = (expId) => {
        const input = fileInputRefs.current[expId];
        if (input) input.click();
    };

    const handleExperienceFileInputChange = (expId, e) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            handleExperienceImagesUpload(expId, files);
        }
        e.target.value = '';
    };

    // Пагинация
    const handleExpSliderScroll = (expId) => {
        const container = expSliderRefs.current[expId];
        if (container) {
            const scrollLeft = container.scrollLeft;
            const expItem = experienceList.find(item => item.id === expId);
            if (!expItem) return;
            const totalItems = expItem.images.length;
            const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
            const page = Math.round(scrollLeft / STEP);
            if (page !== expPages[expId] && page >= 0 && page < totalPages) {
                setExpPages(prev => ({ ...prev, [expId]: page }));
            }
        }
    };

    const handleExpPageChange = (expId, pageIndex) => {
        const container = expSliderRefs.current[expId];
        if (container) {
            container.scrollLeft = pageIndex * STEP;
            setExpPages(prev => ({ ...prev, [expId]: pageIndex }));
        }
    };

    // Списки для автокомплита
    const positionOptions = positionsList.map(p => p.name);
    const companyOptions = companiesList.map(c => c.name);

    return (
        <div className="experience-section">
            <div className="experience-header">
                <label>Опыт работы</label>
                <button type="button" className="add-experience-btn" onClick={addExperience}>
                    + Добавить опыт
                </button>
            </div>

            {error && <div className="settings-error" style={{ marginBottom: '10px' }}>{error}</div>}

            {experienceList.map((exp) => {
                const totalItems = exp.images.length;
                const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
                const currentPage = expPages[exp.id] || 0;

                return (
                    <div key={exp.id} className="experience-card">
                        <div className="experience-card-body">
                            <div className="experience-header-row">
                                <label>Компания</label>
                                <button
                                    type="button"
                                    className="remove-experience-btn"
                                    onClick={() => removeExperience(exp.id)}
                                    disabled={loadingExpId === exp.id}
                                    aria-label="Удалить запись об опыте"
                                >
                                    ✕
                                </button>
                            </div>
                            <div className="form-group" style={{ marginTop: 0 }}>
                                <input
                                    type="text"
                                    value={exp.company}
                                    onChange={(e) => handleExperienceChange(exp.id, 'company', e.target.value)}
                                    placeholder="Название компании"
                                    list={`company-options-${exp.id}`}
                                    disabled={loadingExpId === exp.id}
                                />
                                <datalist id={`company-options-${exp.id}`}>
                                    {companyOptions.map((option, idx) => (
                                        <option key={idx} value={option} />
                                    ))}
                                </datalist>
                            </div>

                            <div className="form-group">
                                <label>Должность</label>
                                <input
                                    type="text"
                                    value={exp.position}
                                    onChange={(e) => handleExperienceChange(exp.id, 'position', e.target.value)}
                                    placeholder="Ваша должность"
                                    list={`position-options-${exp.id}`}
                                    disabled={loadingExpId === exp.id}
                                />
                                <datalist id={`position-options-${exp.id}`}>
                                    {positionOptions.map((option, idx) => (
                                        <option key={idx} value={option} />
                                    ))}
                                </datalist>
                            </div>

                            <div className="form-group">
                                <label>Период работы</label>
                                <div className="exp-period-row">
                                    <div className="date-range">
                                        <input
                                            type="date"
                                            value={exp.start_date || ''}
                                            onChange={(e) => handleExperienceChange(exp.id, 'start_date', e.target.value)}
                                            disabled={loadingExpId === exp.id}
                                        />
                                        <span className="date-separator">—</span>
                                        <input
                                            type="date"
                                            value={exp.end_date || ''}
                                            onChange={(e) => handleExperienceChange(exp.id, 'end_date', e.target.value)}
                                            disabled={exp.is_current || loadingExpId === exp.id}
                                            className={exp.is_current ? 'readonly' : ''}
                                        />
                                    </div>
                                    <label className="current-job-checkbox">
                                        <input
                                            type="checkbox"
                                            checked={exp.is_current || false}
                                            onChange={(e) => handleCurrentJobToggle(exp.id, e.target.checked)}
                                            disabled={loadingExpId === exp.id}
                                        />
                                        <span>Моя текущая работа</span>
                                    </label>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Описание</label>
                                <textarea
                                    value={exp.description}
                                    onChange={(e) => handleExperienceChange(exp.id, 'description', e.target.value)}
                                    rows="3"
                                    placeholder="Опишите ваши обязанности и достижения..."
                                    disabled={loadingExpId === exp.id}
                                />
                            </div>

                            {/* Слайдер файлов */}
                            <div className="form-group">
                                <label>Файлы</label>
                                <div className="exp-slider-section">
                                    <div className="exp-slider-row">
                                        <button
                                            className="exp-add-btn"
                                            onClick={() => triggerExperienceFileInput(exp.id)}
                                            title="Добавить файлы"
                                            disabled={loadingExpId === exp.id}
                                        >
                                            +
                                        </button>
                                        <div
                                            className="exp-slider-container"
                                            ref={(el) => {
                                                if (el) expSliderRefs.current[exp.id] = el;
                                            }}
                                            onScroll={() => handleExpSliderScroll(exp.id)}
                                        >
                                            {exp.images.map((img) => (
                                                <div
                                                    key={img.id}
                                                    className="exp-slider-item-wrapper"
                                                >
                                                    <div className="exp-slider-item">
                                                        <img src={img.src} alt="Файл" />
                                                    </div>
                                                    <button
                                                        className="exp-slider-remove"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            removeExperienceImage(exp.id, img.id);
                                                        }}
                                                        disabled={loadingExpId === exp.id}
                                                        aria-label="Удалить файл"
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {totalPages > 1 && (
                                        <div className="exp-pagination">
                                            {Array.from({ length: totalPages }).map((_, idx) => (
                                                <button
                                                    key={idx}
                                                    className={`exp-dot ${currentPage === idx ? 'active' : ''}`}
                                                    onClick={() => handleExpPageChange(exp.id, idx)}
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
                                        if (el) fileInputRefs.current[exp.id] = el;
                                    }}
                                    onChange={(e) => handleExperienceFileInputChange(exp.id, e)}
                                    style={{ display: 'none' }}
                                    disabled={loadingExpId === exp.id}
                                />
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default Experience;