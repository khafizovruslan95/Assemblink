// src/pages/Settings/Skills/Skills.jsx
import React, { useState, useRef } from 'react';
import { createSkill, updateSkill, deleteSkill } from '../../../api/skills';
import './Skills.css';

const Skills = ({ skillsList, setSkillsList }) => {
    const [loadingSkillId, setLoadingSkillId] = useState(null);
    const [error, setError] = useState('');
    const sliderRefs = useRef({});
    const fileInputRefs = useRef({});
    const uploadLock = useRef({});

    const ITEMS_PER_PAGE = 5;
    const ITEM_WIDTH = 80;
    const GAP = 12;
    const STEP = (ITEM_WIDTH + GAP) * ITEMS_PER_PAGE;

    const addSkill = async () => {
        setError('');
        const newSkill = {
            name: 'Новый навык',
            level: 50,
            description: '',
            images: [],
        };

        try {
            const created = await createSkill(newSkill);
            const transformed = {
                ...created,
                images: (created.images || []).map((src, index) => ({
                    id: `${created.id}-img-${index}`,
                    src: src,
                })),
            };
            setSkillsList(prev => [...prev, transformed]);
        } catch (err) {
            console.error('Ошибка создания навыка:', err);
            let msg = 'Не удалось добавить навык';
            if (err.response) {
                if (err.response.status === 401) msg = 'Не авторизован. Войдите заново.';
                else if (err.response.status === 403) msg = 'Доступ запрещён (CSRF?).';
                else if (err.response.data?.detail) msg = err.response.data.detail;
                else if (err.response.data?.name) msg = `Ошибка: ${err.response.data.name.join(' ')}`;
            } else if (err.message === 'Network Error') {
                msg = 'Сервер недоступен. Проверьте запущен ли Django (127.0.0.1:8000).';
            }
            setError(msg);
        }
    };

    const removeSkill = async (id) => {
        setError('');
        setLoadingSkillId(id);
        try {
            await deleteSkill(id);
            setSkillsList(prev => prev.filter(skill => skill.id !== id));
            delete sliderRefs.current[id];
            delete fileInputRefs.current[id];
        } catch (err) {
            console.error('Ошибка удаления навыка:', err);
            let msg = 'Не удалось удалить навык';
            if (err.response?.data?.detail) msg = err.response.data.detail;
            setError(msg);
        } finally {
            setLoadingSkillId(null);
        }
    };

    const handleSkillChange = (id, field, value) => {
        setSkillsList(prev =>
            prev.map(skill =>
                skill.id === id
                    ? {
                        ...skill,
                        [field]: field === 'level'
                            ? Math.round(parseInt(value, 10) / 5) * 5
                            : value,
                    }
                    : skill
            )
        );
    };

    const buildPayload = (skill) => ({
        name: skill.name.trim() || 'Без названия',
        level: skill.level,
        description: skill.description || '',
        images: skill.images.map(img => img.src),
    });

    const handleImagesUpload = async (skillId, files) => {
        if (!files || files.length === 0) return;
        if (uploadLock.current[skillId]) {
            console.warn('Загрузка уже выполняется');
            return;
        }
        uploadLock.current[skillId] = true;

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
                uploadLock.current[skillId] = false;
                return;
            }

            const skill = skillsList.find(s => s.id === skillId);
            if (!skill) {
                uploadLock.current[skillId] = false;
                return;
            }

            const newImages = successfulImages.map(src => ({
                id: `temp-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
                src,
            }));

            const updatedSkill = { ...skill, images: [...skill.images, ...newImages] };
            setSkillsList(prev =>
                prev.map(s =>
                    s.id === skillId ? updatedSkill : s
                )
            );

            const payload = buildPayload(updatedSkill);
            setLoadingSkillId(skillId);
            const response = await updateSkill(skillId, payload);

            const allImagesWithUrls = (response.images || []).map((url, index) => ({
                id: `${skillId}-img-${Date.now()}-${index}`,
                src: url,
            }));

            setSkillsList(prev =>
                prev.map(s =>
                    s.id === skillId ? { ...s, images: allImagesWithUrls } : s
                )
            );

            setTimeout(() => {
                const container = sliderRefs.current[skillId];
                if (container) {
                    const totalItems = allImagesWithUrls.length;
                    const lastPage = Math.max(0, Math.ceil(totalItems / ITEMS_PER_PAGE) - 1);
                    container.scrollLeft = lastPage * STEP;
                }
            }, 150);

        } catch (err) {
            console.error('Ошибка загрузки изображений:', err);
            setError('Не удалось загрузить изображения');
            setSkillsList(prev =>
                prev.map(s =>
                    s.id === skillId ? { ...s, images: s.images.filter(img => !img.id.startsWith('temp-')) } : s
                )
            );
        } finally {
            setLoadingSkillId(null);
            uploadLock.current[skillId] = false;
        }
    };

    const removeImage = async (skillId, imageId) => {
        if (uploadLock.current[skillId]) {
            console.warn('Дождитесь завершения загрузки');
            return;
        }

        const skill = skillsList.find(s => s.id === skillId);
        if (!skill) return;

        const updatedImages = skill.images.filter(img => img.id !== imageId);
        const updatedSkill = { ...skill, images: updatedImages };
        setSkillsList(prev =>
            prev.map(s =>
                s.id === skillId ? updatedSkill : s
            )
        );

        setLoadingSkillId(skillId);
        try {
            const payload = buildPayload(updatedSkill);
            const response = await updateSkill(skillId, payload);
            const allImagesWithUrls = (response.images || []).map((url, index) => ({
                id: `${skillId}-img-${Date.now()}-${index}`,
                src: url,
            }));
            setSkillsList(prev =>
                prev.map(s =>
                    s.id === skillId ? { ...s, images: allImagesWithUrls } : s
                )
            );
        } catch (err) {
            console.error('Ошибка удаления изображения:', err);
            setError('Не удалось удалить изображение');
            setSkillsList(prev =>
                prev.map(s =>
                    s.id === skillId ? { ...s, images: skill.images } : s
                )
            );
        } finally {
            setLoadingSkillId(null);
        }
    };

    const triggerFileInput = (skillId) => {
        const input = fileInputRefs.current[skillId];
        if (input) input.click();
    };

    const handleFileInputChange = (skillId, e) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            handleImagesUpload(skillId, files);
        }
        e.target.value = '';
    };

    // Отладочный вывод: проверяем, что изображения есть
    console.log('Skills render, skillsList:', skillsList);

    return (
        <div className="skills-container">
            <div className="skills-header">
                <label>Навыки</label>
                <button className="add-skill-btn" onClick={addSkill}>
                    + Добавить навык
                </button>
            </div>

            {error && <div className="settings-error" style={{ marginBottom: '10px' }}>{error}</div>}

            {skillsList.map((skill) => {
                // Отладка: проверяем изображения для каждого навыка
                console.log(`Skill ${skill.id} images:`, skill.images);
                return (
                    <div key={skill.id} className="skill-card">
                        <div className="skill-card-header">
                            <div className="skill-name-level">
                                <input
                                    type="text"
                                    className="skill-name-input"
                                    value={skill.name}
                                    onChange={(e) => handleSkillChange(skill.id, 'name', e.target.value)}
                                    placeholder="Название навыка"
                                    disabled={loadingSkillId === skill.id}
                                />
                                <div className="skill-level-wrapper">
                                    <input
                                        type="range"
                                        className="skill-level-slider"
                                        min="0"
                                        max="100"
                                        step="5"
                                        value={skill.level}
                                        onChange={(e) => handleSkillChange(skill.id, 'level', parseInt(e.target.value, 10))}
                                        disabled={loadingSkillId === skill.id}
                                    />
                                    <span className="skill-level-value">{skill.level}%</span>
                                </div>
                            </div>
                            <button
                                className="remove-skill-btn"
                                onClick={() => removeSkill(skill.id)}
                                disabled={loadingSkillId === skill.id}
                                aria-label="Удалить навык"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="skill-description">
                            <textarea
                                className="skill-description-textarea"
                                value={skill.description}
                                onChange={(e) => handleSkillChange(skill.id, 'description', e.target.value)}
                                placeholder="Описание навыка..."
                                rows="3"
                                disabled={loadingSkillId === skill.id}
                            />
                        </div>

                        <div className="skill-gallery-section">
                            <div className="skill-gallery-row">
                                <button
                                    className="skill-add-image-btn"
                                    onClick={() => triggerFileInput(skill.id)}
                                    title="Добавить изображения"
                                    disabled={loadingSkillId === skill.id}
                                >
                                    +
                                </button>
                                <div
                                    className="skill-gallery-container"
                                    ref={(el) => {
                                        if (el) sliderRefs.current[skill.id] = el;
                                    }}
                                >
                                    {skill.images.length === 0 ? (
                                        <div style={{ padding: '8px', color: '#8ba3c2' }}>Нет изображений</div>
                                    ) : (
                                        skill.images.map((img) => (
                                            <div key={img.id} className="skill-gallery-item-wrapper">
                                                <div className="skill-gallery-item">
                                                    <img src={img.src} alt="Изображение" />
                                                </div>
                                                <button
                                                    className="skill-gallery-remove"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        removeImage(skill.id, img.id);
                                                    }}
                                                    disabled={loadingSkillId === skill.id}
                                                    aria-label="Удалить изображение"
                                                >
                                                    ✕
                                                </button>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>

                            <input
                                type="file"
                                accept="image/*"
                                multiple
                                ref={(el) => {
                                    if (el) fileInputRefs.current[skill.id] = el;
                                }}
                                onChange={(e) => handleFileInputChange(skill.id, e)}
                                style={{ display: 'none' }}
                                disabled={loadingSkillId === skill.id}
                            />
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default Skills;