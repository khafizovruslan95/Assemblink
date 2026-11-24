// src/pages/Settings/Education/Education.jsx
import React, { useState, useRef, useEffect } from 'react';
import {
    createEducation,
    updateEducation,
    deleteEducation,
} from '../../../api/education';
import {
    getBaseInstitutions,
    getBaseSpecialties,
} from '../../../api/basic-settings';
import './Education.css';

const Education = ({
    educationList,
    setEducationList,
    baseInstitutions = [],
    baseSpecialties = [],
}) => {
    const [loadingEduId, setLoadingEduId] = useState(null);
    const [error, setError] = useState('');
    const [eduPages, setEduPages] = useState({});
    const eduSliderRefs = useRef({});
    const fileInputRefs = useRef({});
    const uploadLock = useRef({});

    const [institutionsList, setInstitutionsList] = useState(baseInstitutions);
    const [specialtiesList, setSpecialtiesList] = useState(baseSpecialties);

    const ITEMS_PER_PAGE = 5;
    const ITEM_WIDTH = 80;
    const GAP = 12;
    const STEP = (ITEM_WIDTH + GAP) * ITEMS_PER_PAGE;

    // Загрузка базовых справочников
    useEffect(() => {
        if (baseInstitutions && baseInstitutions.length > 0) {
            setInstitutionsList(baseInstitutions);
        } else {
            getBaseInstitutions()
                .then(data => setInstitutionsList(data))
                .catch(err => console.error('Ошибка загрузки базовых мест обучения:', err));
        }
    }, [baseInstitutions]);

    useEffect(() => {
        if (baseSpecialties && baseSpecialties.length > 0) {
            setSpecialtiesList(baseSpecialties);
        } else {
            getBaseSpecialties()
                .then(data => setSpecialtiesList(data))
                .catch(err => console.error('Ошибка загрузки базовых специальностей:', err));
        }
    }, [baseSpecialties]);

    // Инициализация страниц при изменении списка
    useEffect(() => {
        const initialPages = {};
        educationList.forEach(edu => {
            initialPages[edu.id] = 0;
        });
        setEduPages(initialPages);
    }, [educationList.map(edu => edu.id).join(',')]);

    // Поиск базового места обучения
    const findBaseInstitution = (name) => {
        const trimmed = (name || '').trim();
        if (!trimmed) return null;
        return institutionsList.find(
            b => b.name.toLowerCase() === trimmed.toLowerCase()
        ) || null;
    };

    // Поиск базовой специальности
    const findBaseSpecialty = (name) => {
        const trimmed = (name || '').trim();
        if (!trimmed) return null;
        return specialtiesList.find(
            s => s.name.toLowerCase() === trimmed.toLowerCase()
        ) || null;
    };

    // Добавление новой записи об образовании
    const addEducation = async () => {
        setError('');
        const newItem = {
            specialty: 'Новая специальность',
            start_date: null,
            end_date: null,
            institution: 'Не указано',
            description: '',
            images: [],
        };

        try {
            const created = await createEducation(newItem);
            const transformed = {
                ...created,
                images: (created.images || []).map((src, index) => ({
                    id: `${created.id}-img-${index}`,
                    src,
                })),
            };
            setEducationList(prev => [...prev, transformed]);
            setEduPages(prev => ({ ...prev, [created.id]: 0 }));
        } catch (err) {
            console.error('Ошибка создания образования:', err);
            let msg = 'Не удалось добавить образование';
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

    // Удаление записи
    const removeEducation = async (id) => {
        setError('');
        setLoadingEduId(id);
        try {
            await deleteEducation(id);
            setEducationList(prev => prev.filter(item => item.id !== id));
            delete eduSliderRefs.current[id];
            delete fileInputRefs.current[id];
            const newPages = { ...eduPages };
            delete newPages[id];
            setEduPages(newPages);
        } catch (err) {
            console.error('Ошибка удаления образования:', err);
            let msg = 'Не удалось удалить запись';
            if (err.response?.data?.detail) msg = err.response.data.detail;
            setError(msg);
        } finally {
            setLoadingEduId(null);
        }
    };

    // Локальное изменение полей
    const handleEducationChange = (id, field, value) => {
        setEducationList(prev =>
            prev.map(item => {
                if (item.id !== id) return item;
                let updated = { ...item, [field]: value };

                // Если изменилось поле institution — обновляем base_institution
                if (field === 'institution') {
                    const base = findBaseInstitution(value);
                    updated.base_institution = base ? base.id : null;
                }
                // Если изменилось поле specialty — обновляем base_specialty
                if (field === 'specialty') {
                    const base = findBaseSpecialty(value);
                    updated.base_specialty = base ? base.id : null;
                }
                return updated;
            })
        );
    };

    // Формирование payload
    const buildPayload = (edu) => ({
        specialty: (edu.specialty || '').trim() || 'Без названия',
        start_date: edu.start_date || null,
        end_date: edu.end_date || null,
        institution: (edu.institution || '').trim() || 'Не указано',
        description: edu.description || '',
        images: edu.images.map(img => img.src),
        base_institution: edu.base_institution || null,
        base_specialty: edu.base_specialty || null,
    });

    // Загрузка изображений
    const handleEducationImagesUpload = async (id, files) => {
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

            const edu = educationList.find(e => e.id === id);
            if (!edu) {
                uploadLock.current[id] = false;
                return;
            }

            const newImages = successfulImages.map(src => ({
                id: `temp-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
                src,
            }));

            const updatedEdu = { ...edu, images: [...edu.images, ...newImages] };
            setEducationList(prev =>
                prev.map(e => (e.id === id ? updatedEdu : e))
            );

            const payload = buildPayload(updatedEdu);
            setLoadingEduId(id);
            const response = await updateEducation(id, payload);

            const allImagesWithUrls = (response.images || []).map((url, index) => ({
                id: `${id}-img-${Date.now()}-${index}`,
                src: url,
            }));

            setEducationList(prev =>
                prev.map(e => (e.id === id ? { ...e, images: allImagesWithUrls } : e))
            );

            setTimeout(() => {
                const container = eduSliderRefs.current[id];
                if (container) {
                    const totalItems = allImagesWithUrls.length;
                    const lastPage = Math.max(0, Math.ceil(totalItems / ITEMS_PER_PAGE) - 1);
                    container.scrollLeft = lastPage * STEP;
                }
            }, 150);
        } catch (err) {
            console.error('Ошибка загрузки изображений:', err);
            setError('Не удалось загрузить изображения');
            setEducationList(prev =>
                prev.map(e =>
                    e.id === id
                        ? { ...e, images: e.images.filter(img => !img.id.startsWith('temp-')) }
                        : e
                )
            );
        } finally {
            setLoadingEduId(null);
            uploadLock.current[id] = false;
        }
    };

    // Удаление изображения
    const removeEducationImage = async (eduId, imageId) => {
        if (uploadLock.current[eduId]) {
            console.warn('Дождитесь завершения загрузки');
            return;
        }

        const edu = educationList.find(e => e.id === eduId);
        if (!edu) return;

        const updatedImages = edu.images.filter(img => img.id !== imageId);
        const updatedEdu = { ...edu, images: updatedImages };
        setEducationList(prev =>
            prev.map(e => (e.id === eduId ? updatedEdu : e))
        );

        setLoadingEduId(eduId);
        try {
            const payload = buildPayload(updatedEdu);
            const response = await updateEducation(eduId, payload);
            const allImagesWithUrls = (response.images || []).map((url, index) => ({
                id: `${eduId}-img-${Date.now()}-${index}`,
                src: url,
            }));
            setEducationList(prev =>
                prev.map(e => (e.id === eduId ? { ...e, images: allImagesWithUrls } : e))
            );
        } catch (err) {
            console.error('Ошибка удаления изображения:', err);
            setError('Не удалось удалить изображение');
            setEducationList(prev =>
                prev.map(e => (e.id === eduId ? { ...e, images: edu.images } : e))
            );
        } finally {
            setLoadingEduId(null);
        }
    };

    const handleEducationFileInputChange = (eduId, e) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            handleEducationImagesUpload(eduId, files);
        }
        e.target.value = '';
    };

    const triggerEducationFileInput = (eduId) => {
        const input = fileInputRefs.current[eduId];
        if (input) input.click();
    };

    // Пагинация слайдера
    const handleEduSliderScroll = (eduId) => {
        const container = eduSliderRefs.current[eduId];
        if (container) {
            const scrollLeft = container.scrollLeft;
            const eduItem = educationList.find(item => item.id === eduId);
            if (!eduItem) return;
            const totalItems = eduItem.images.length;
            const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
            const page = Math.round(scrollLeft / STEP);
            if (page !== eduPages[eduId] && page >= 0 && page < totalPages) {
                setEduPages(prev => ({ ...prev, [eduId]: page }));
            }
        }
    };

    const handleEduPageChange = (eduId, pageIndex) => {
        const container = eduSliderRefs.current[eduId];
        if (container) {
            container.scrollLeft = pageIndex * STEP;
            setEduPages(prev => ({ ...prev, [eduId]: pageIndex }));
        }
    };

    // Списки для автокомплита
    const institutionOptions = institutionsList.map(b => b.name);
    const specialtyOptions = specialtiesList.map(s => s.name);

    return (
        <div className="education-section">
            <div className="education-header">
                <label>Образование</label>
                <button type="button" className="add-education-btn" onClick={addEducation}>
                    + Добавить образование
                </button>
            </div>

            {error && <div className="settings-error" style={{ marginBottom: '10px' }}>{error}</div>}

            {educationList.map((edu) => {
                const totalItems = edu.images.length;
                const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
                const currentPage = eduPages[edu.id] || 0;

                return (
                    <div key={edu.id} className="education-card">
                        <div className="education-card-body">
                            <div className="specialty-header">
                                <label>Специальность</label>
                                <button
                                    type="button"
                                    className="remove-education-top-btn"
                                    onClick={() => removeEducation(edu.id)}
                                    disabled={loadingEduId === edu.id}
                                    aria-label="Удалить запись об образовании"
                                >
                                    ✕
                                </button>
                            </div>
                            <div className="form-group" style={{ marginTop: 0 }}>
                                <input
                                    type="text"
                                    value={edu.specialty}
                                    onChange={(e) => handleEducationChange(edu.id, 'specialty', e.target.value)}
                                    placeholder="Например: Инженер-конструктор"
                                    list={`edu-specialty-options-${edu.id}`}
                                    disabled={loadingEduId === edu.id}
                                />
                                <datalist id={`edu-specialty-options-${edu.id}`}>
                                    {specialtyOptions.map((option, idx) => (
                                        <option key={idx} value={option} />
                                    ))}
                                </datalist>
                            </div>

                            <div className="form-group">
                                <label>Период обучения</label>
                                <div className="date-range">
                                    <input
                                        type="date"
                                        value={edu.start_date || ''}
                                        onChange={(e) => handleEducationChange(edu.id, 'start_date', e.target.value)}
                                        disabled={loadingEduId === edu.id}
                                    />
                                    <span className="date-separator">—</span>
                                    <input
                                        type="date"
                                        value={edu.end_date || ''}
                                        onChange={(e) => handleEducationChange(edu.id, 'end_date', e.target.value)}
                                        disabled={loadingEduId === edu.id}
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Наименование места обучения</label>
                                <input
                                    type="text"
                                    value={edu.institution}
                                    onChange={(e) => handleEducationChange(edu.id, 'institution', e.target.value)}
                                    placeholder="Например: МГТУ им. Баумана"
                                    list={`edu-institution-options-${edu.id}`}
                                    disabled={loadingEduId === edu.id}
                                />
                                <datalist id={`edu-institution-options-${edu.id}`}>
                                    {institutionOptions.map((option, idx) => (
                                        <option key={idx} value={option} />
                                    ))}
                                </datalist>
                            </div>

                            <div className="form-group">
                                <label>Описание обучения</label>
                                <textarea
                                    value={edu.description}
                                    onChange={(e) => handleEducationChange(edu.id, 'description', e.target.value)}
                                    rows="2"
                                    placeholder="Краткое описание..."
                                    disabled={loadingEduId === edu.id}
                                />
                            </div>

                            {/* Слайдер файлов */}
                            <div className="form-group">
                                <div className="edu-slider-section">
                                    <div className="edu-slider-row">
                                        <button
                                            className="edu-add-btn"
                                            onClick={() => triggerEducationFileInput(edu.id)}
                                            title="Добавить изображения"
                                            disabled={loadingEduId === edu.id}
                                        >
                                            +
                                        </button>
                                        <div
                                            className="edu-slider-container"
                                            ref={(el) => {
                                                if (el) eduSliderRefs.current[edu.id] = el;
                                            }}
                                            onScroll={() => handleEduSliderScroll(edu.id)}
                                        >
                                            {edu.images.map((img) => (
                                                <div
                                                    key={img.id}
                                                    className="edu-slider-item-wrapper"
                                                >
                                                    <div className="edu-slider-item">
                                                        <img src={img.src} alt="Изображение" />
                                                    </div>
                                                    <button
                                                        className="edu-slider-remove"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            removeEducationImage(edu.id, img.id);
                                                        }}
                                                        disabled={loadingEduId === edu.id}
                                                        aria-label="Удалить изображение"
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {totalPages > 1 && (
                                        <div className="edu-pagination">
                                            {Array.from({ length: totalPages }).map((_, idx) => (
                                                <button
                                                    key={idx}
                                                    className={`edu-dot ${currentPage === idx ? 'active' : ''}`}
                                                    onClick={() => handleEduPageChange(edu.id, idx)}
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
                                        if (el) fileInputRefs.current[edu.id] = el;
                                    }}
                                    onChange={(e) => handleEducationFileInputChange(edu.id, e)}
                                    style={{ display: 'none' }}
                                    disabled={loadingEduId === edu.id}
                                />
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default Education;