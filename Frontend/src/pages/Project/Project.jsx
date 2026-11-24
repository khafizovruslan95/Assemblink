// src/pages/Project/Project.jsx
import { useState } from 'react';
import './Project.css';

// ===== Вспомогательный компонент: Блок операции =====
const OperationBlock = ({ opNumber, initialData, onDelete }) => {
  const [opType, setOpType] = useState(initialData.op || '');
  const [prodType, setProdType] = useState(initialData.prod || '');
  const [activeTab, setActiveTab] = useState('description');

  const getActionBtnText = () => {
    if (activeTab === 'files') return 'Выбрать файл';
    if (activeTab === 'materials') return 'Выбрать материал';
    if (activeTab === 'tools') return 'Выбрать инструмент';
    return '';
  };

  const showActionBtn = ['files', 'materials', 'tools'].includes(activeTab);

  return (
    <div className="operation-block">
      <div className="op-body">
        <div className="op-left">
          <div className="op-left-row">
            <span className="op-number">{opNumber}</span>
            <select 
              className="op-select-op" 
              value={opType} 
              onChange={(e) => setOpType(e.target.value)}
            >
              <option value="">Выберите операцию</option>
              <option value="Фрезеровка">Фрезеровка</option>
              <option value="Сварка">Сварка</option>
              <option value="Пайка">Пайка</option>
              <option value="Сборка">Сборка</option>
              <option value="Тестирование">Тестирование</option>
              <option value="Окраска">Окраска</option>
              <option value="Контроль качества">Контроль качества</option>
              <option value="3D печать">3D печать</option>
            </select>
          </div>
          <div className="op-left-row">
            <select 
              className="op-select-prod"
              value={prodType}
              onChange={(e) => setProdType(e.target.value)}
            >
              <option value="">Выбрать производство</option>
              <option value="Цех 1">Цех 1</option>
              <option value="Цех 2">Цех 2</option>
              <option value="Участок сборки">Участок сборки</option>
              <option value="Сборочный цех">Сборочный цех</option>
              <option value="Тестовый стенд">Тестовый стенд</option>
            </select>
          </div>
        </div>
        
        <div className="op-right">
          <div className="op-tabs-wrapper">
            <div className="op-tabs">
              <button className={`op-tab ${activeTab === 'description' ? 'active' : ''}`} onClick={() => setActiveTab('description')}>Описание</button>
              <button className={`op-tab ${activeTab === 'config' ? 'active' : ''}`} onClick={() => setActiveTab('config')}>Настроить операцию</button>
              <button className={`op-tab ${activeTab === 'files' ? 'active' : ''}`} onClick={() => setActiveTab('files')}>Файлы</button>
              <button className={`op-tab ${activeTab === 'materials' ? 'active' : ''}`} onClick={() => setActiveTab('materials')}>Материалы</button>
              <button className={`op-tab ${activeTab === 'tools' ? 'active' : ''}`} onClick={() => setActiveTab('tools')}>Инструменты</button>
            </div>
            <div className="op-actions">
              {showActionBtn && (
                <button className="select-resource-btn" onClick={() => alert('Заглушка: Выбор ресурса')}>
                  {getActionBtnText()}
                </button>
              )}
              <button className="delete-op-btn" title="Удалить операцию" onClick={onDelete}>✕</button>
            </div>
          </div>

          <div className="op-panels">
            <div className={`op-panel ${activeTab === 'description' ? 'active' : ''}`}>
              <div className="op-desc" contentEditable="true" suppressContentEditableWarning>
                {initialData.desc}
              </div>
            </div>
            <div className={`op-panel ${activeTab === 'config' ? 'active' : ''}`}>
              {opType === '3D печать' ? (
                <div className="print-settings" style={{ marginTop: '8px' }}>
                  <label style={{ fontSize: '13px', fontWeight: '600', display: 'block', marginBottom: '4px' }}>Вид 3D печати</label>
                  <select className="print-type-select" style={{ fontSize: '13px', padding: '4px 8px', border: '1px solid #ced4da', borderRadius: '20px', fontWeight: '500', minWidth: '180px', cursor: 'pointer' }}>
                    <option value="FDM">FDM (FFF)</option>
                    <option value="SLA">SLA (стереолитография)</option>
                    <option value="SLS">SLS (селективное лазерное спекание)</option>
                    <option value="DLP">DLP (цифровая световая обработка)</option>
                    <option value="MJF">MJF (Multi Jet Fusion)</option>
                    <option value="EBM">EBM (электронно-лучевая плавка)</option>
                    <option value="LOM">LOM (ламинирование)</option>
                    <option value="MJP">MJP (Material Jetting)</option>
                  </select>
                </div>
              ) : (
                <div className="other-config" style={{ marginTop: '8px' }}>Здесь будут настройки операции.</div>
              )}
            </div>
            <div className={`op-panel ${activeTab === 'files' ? 'active' : ''}`}>
              <div className="card-grid">
                <div className="card-item type-doc"><span className="icon">📄</span><div className="title">Спецификация</div><div className="sub">PDF, 1.2 MB</div></div>
                <div className="card-item type-doc"><span className="icon">📐</span><div className="title">Чертеж сборки</div><div className="sub">DWG, 4.5 MB</div></div>
                <div className="card-item type-doc"><span className="icon">📘</span><div className="title">Инструкция</div><div className="sub">DOCX, 0.7 MB</div></div>
              </div>
            </div>
            <div className={`op-panel ${activeTab === 'materials' ? 'active' : ''}`}>
              <div className="card-grid">
                <div className="card-item type-image"><span className="icon">🧪</span><div className="title">Пластик ABS</div><div className="sub">2.5 кг, 1500 руб/кг</div></div>
                <div className="card-item type-image"><span className="icon">⚙️</span><div className="title">Металл сталь 45</div><div className="sub">1.2 кг, 800 руб/кг</div></div>
                <div className="card-item type-image"><span className="icon">🧊</span><div className="title">Композит углерод</div><div className="sub">0.8 кг, 3200 руб/кг</div></div>
              </div>
            </div>
            <div className={`op-panel ${activeTab === 'tools' ? 'active' : ''}`}>
              <div className="card-grid">
                <div className="card-item type-tool"><span className="icon">🔧</span><div className="title">Дрель аккумуляторная</div><div className="sub">Модель: DCD791, 20В</div></div>
                <div className="card-item type-tool"><span className="icon">⚡</span><div className="title">Сварочный аппарат</div><div className="sub">Модель: MMA-200, 220В</div></div>
                <div className="card-item type-tool"><span className="icon">📏</span><div className="title">Измерительный прибор</div><div className="sub">Штангенциркуль 0-150 мм</div></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ===== Основной компонент =====
const Project = () => {
  // Состояние для деталей (свернуть/развернуть)
  const [isDetailHidden, setIsDetailHidden] = useState(false);

  // Состояние для вертикального слайдера
  const images = ['🖼️', '🚀', '⚙️', '🔧', '📡', '💡', '🔬', '🧪'];
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Состояние для вкладок
  const [activeTab, setActiveTab] = useState('all');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' или 'list'

  // Состояние для шагов
  const [steps, setSteps] = useState([
    {
      id: 1,
      title: 'Подготовка материалов',
      operations: [
        { id: 1, op: 'Сборка', prod: 'Сборочный цех', desc: 'Сборка комплектующих.' },
        { id: 2, op: 'Контроль качества', prod: 'Цех 1', desc: 'Проверка качества материалов.' }
      ]
    }
  ]);
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  // Слайдер (Стрелки)
  const handlePrevImage = () => {
    setCurrentImageIndex(prev => (prev === 0 ? images.length - 1 : prev - 1));
  };
  const handleNextImage = () => {
    setCurrentImageIndex(prev => (prev === images.length - 1 ? 0 : prev + 1));
  };

  // Добавление шага
  const handleAddStep = () => {
    const newStep = {
      id: Date.now(),
      title: 'Новый шаг',
      operations: [{ id: Date.now() + 1, op: 'Сборка', prod: 'Сборочный цех', desc: 'Описание операции.' }]
    };
    setSteps([...steps, newStep]);
    setActiveStepIndex(steps.length);
  };

  // Удаление шага
  const handleDeleteStep = (index) => {
    if (window.confirm('Действительно удалить?')) {
      const newSteps = steps.filter((_, i) => i !== index);
      setSteps(newSteps);
      setActiveStepIndex(Math.max(0, index - 1));
    }
  };

  // Обновление заголовка шага (для contenteditable)
  const handleStepTitleChange = (index, newTitle) => {
    const newSteps = [...steps];
    newSteps[index].title = newTitle;
    setSteps(newSteps);
  };

  // Добавление операции
  const handleAddOperation = (stepIndex) => {
    const newSteps = [...steps];
    newSteps[stepIndex].operations.push({
      id: Date.now(),
      op: 'Сборка',
      prod: 'Сборочный цех',
      desc: 'Новая операция'
    });
    setSteps(newSteps);
  };

  // Удаление операции
  const handleDeleteOperation = (stepIndex, opIndex) => {
    if (window.confirm('Действительно удалить?')) {
      const newSteps = [...steps];
      newSteps[stepIndex].operations.splice(opIndex, 1);
      setSteps(newSteps);
    }
  };

  return (
    <div className="project-page">
      {/* Строка поиска (как в HTML) */}
      <div className="sticky-search">
        <div className="main-container">
          <div className="action-bar">
            <div className="search-wrapper">
              <input type="text" placeholder="Поиск товаров, дизайнеров..." />
              <button>🔍</button>
            </div>
            <div className="action-icons">
              <a href="/basket" className="icon-btn" title="Корзина">🛒</a>
              <button className="icon-btn" title="Избранное">❤️</button>
              <button className="icon-btn" title="Заказы">📦</button>
              <a href="/chat" className="icon-btn" title="Сообщения">💬</a>
              <button className="icon-btn" title="Уведомления">🔔</button>
            </div>
          </div>
        </div>
      </div>

      {/* Блок деталей проекта */}
      <div className={`project-detail ${isDetailHidden ? 'hidden' : ''}`}>
        <div className="thumb-slider">
          <button className="arrow" onClick={handlePrevImage}>▲</button>
          <div className="thumb-wrapper">
            <div 
              className="thumb-list"
              style={{ transform: `translateY(-${Math.max(0, currentImageIndex - 2) * 76}px)` }}
            >
              {images.map((img, idx) => (
                <div 
                  key={idx} 
                  className={`thumb ${idx === currentImageIndex ? 'active' : ''}`}
                  onClick={() => setCurrentImageIndex(idx)}
                  title={`Изображение ${idx + 1}`}
                >
                  {img}
                </div>
              ))}
            </div>
          </div>
          <button className="arrow" onClick={handleNextImage}>▼</button>
        </div>

        <div className="main-image-wrapper">
          <div className="main-image">{images[currentImageIndex]}</div>
          <button className="add-image-btn" onClick={() => alert('Добавить изображение')}>➕ Добавить изображение</button>
        </div>

        <div className="info-panel">
          <div className="info-fields">
            <div className="field-item name">
              <div className="label">Наименование</div>
              <div className="value" contentEditable="true" suppressContentEditableWarning>Название проекта</div>
            </div>
            <div className="field-item code">
              <div className="label">Обозначение</div>
              <div className="value" contentEditable="true" suppressContentEditableWarning>PR-2026-001</div>
            </div>
            <div className="field-item access-settings">
              <div className="owner-block">
                <span className="owner-icon">👤</span>
                <span className="owner-name">Иванов Иван</span>
              </div>
              <button className="access-btn" onClick={() => alert('Настройки доступа')}>Настройки доступа</button>
            </div>
            <div className="field-item status">
              <div className="label">Статус</div>
              <select defaultValue="В работе">
                <option value="В работе">В работе</option>
                <option value="Завершён">Завершён</option>
              </select>
            </div>
            <div className="field-item cost">
              <div className="label">Себестоимость за шт., руб</div>
              <input type="number" defaultValue="0" step="0.01" min="0" />
            </div>
            <div className="field-item price">
              <div className="label">Цена продажи, руб</div>
              <input type="number" defaultValue="0" step="0.01" min="0" />
            </div>
            <div className="field-item description">
              <div className="label">Описание</div>
              <div className="value" contentEditable="true" suppressContentEditableWarning>
                Здесь будет полное описание проекта. Можно указать технические характеристики, область применения, преимущества и всё, что необходимо для презентации.
              </div>
            </div>
          </div>

          {/* Характеристики */}
          <div className="characteristics">
            <div className="char-grid">
              <div className="char-item">
                <span className="char-label" contentEditable="true" suppressContentEditableWarning>Вес</span>
                <span className="char-value" contentEditable="true" suppressContentEditableWarning>2.5 кг</span>
              </div>
              <div className="char-item">
                <span className="char-label" contentEditable="true" suppressContentEditableWarning>Габариты</span>
                <span className="char-value" contentEditable="true" suppressContentEditableWarning>300×200×150 мм</span>
              </div>
              <div className="char-item">
                <span className="char-label" contentEditable="true" suppressContentEditableWarning>Материал</span>
                <span className="char-value" contentEditable="true" suppressContentEditableWarning>Алюминий 6061</span>
              </div>
              <div className="char-item">
                <span className="char-label" contentEditable="true" suppressContentEditableWarning>Цвет</span>
                <span className="char-value" contentEditable="true" suppressContentEditableWarning>Серый (RAL 9006)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Кнопка сворачивания/разворачивания */}
      <div className="toggle-detail-btn-wrapper">
        <button className="toggle-detail-btn" onClick={() => setIsDetailHidden(!isDetailHidden)}>
          {isDetailHidden ? 'Развернуть детали' : 'Свернуть детали'}
        </button>
      </div>

      {/* Блок вкладок */}
      <div className="tabs-container">
        <div className="tabs-header">
          
          {/* Только для обычных вкладок */}
          {activeTab !== 'technology' && (
            <div className="view-toggle">
              <button className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`} onClick={() => setViewMode('grid')}>▦</button>
              <button className={`view-btn ${viewMode === 'list' ? 'active' : ''}`} onClick={() => setViewMode('list')}>☰</button>
            </div>
          )}

          {/* Только для вкладки Технология */}
          {activeTab === 'technology' && (
            <div className="tech-view-toggle" style={{ display: 'flex' }}>
              <button className="tech-view-btn active">☰</button>
              <button className="tech-view-btn">⊞</button>
            </div>
          )}

          <div className="tabs-nav">
            {['all', 'images', 'documents', 'techfiles', 'models', 'technology'].map(tab => (
              <button 
                key={tab}
                className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab === 'all' && 'Все'}
                {tab === 'images' && 'Изображения'}
                {tab === 'documents' && 'Документы'}
                {tab === 'techfiles' && 'Технические файлы'}
                {tab === 'models' && '3D модели'}
                {tab === 'technology' && 'Технология'}
              </button>
            ))}
          </div>

          {activeTab === 'technology' && (
            <button className="add-step-btn visible" onClick={handleAddStep}>Добавить шаг</button>
          )}
        </div>

        <div className={`tabs-content ${viewMode === 'list' ? 'view-list' : 'view-grid'}`}>
          
          {/* Вкладки с файлами */}
          {activeTab !== 'technology' && (
            <div className="tab-pane active">
              <div className="card-grid">
                {/* Упрощенный вывод карточек для всех вкладок, кроме технологии */}
                <div className="card-item type-image"><span className="icon">🖼️</span><div className="title">Эскиз 01</div><div className="sub">PNG, 2.3 MB</div><span className="badge">Изображение</span></div>
                <div className="card-item type-doc"><span className="icon">📄</span><div className="title">Спецификация</div><div className="sub">PDF, 1.1 MB</div><span className="badge">Документ</span></div>
                <div className="card-item type-model"><span className="icon">🧊</span><div className="title">Корпус v2</div><div className="sub">STL, 15.2 MB</div><span className="badge">3D модель</span></div>
                <div className="card-item type-image"><span className="icon">📸</span><div className="title">Фото сборки</div><div className="sub">JPG, 4.7 MB</div><span className="badge">Изображение</span></div>
                <div className="card-item type-doc"><span className="icon">📘</span><div className="title">Инструкция</div><div className="sub">DOCX, 0.8 MB</div><span className="badge">Документ</span></div>
              </div>
            </div>
          )}

          {/* Вкладка Технология */}
          {activeTab === 'technology' && (
            <div className="tab-pane active">
              <div className="step-slider">
                {steps.map((step, idx) => (
                  <button 
                    key={step.id}
                    className={`step-slide-btn ${idx === activeStepIndex ? 'active' : ''}`}
                    onClick={() => setActiveStepIndex(idx)}
                  >
                    Шаг {idx + 1}
                  </button>
                ))}
              </div>

              <div className="steps-list">
                {steps.map((step, stepIdx) => (
                  <div 
                    key={step.id} 
                    className={`step-item ${stepIdx === activeStepIndex ? 'active-step' : ''}`}
                  >
                    <div className="step-content">
                      <div className="step-header">
                        <span className="step-number">Шаг {stepIdx + 1}</span>
                        <div 
                          className="step-title" 
                          contentEditable="true" 
                          suppressContentEditableWarning
                          onBlur={(e) => handleStepTitleChange(stepIdx, e.target.textContent)}
                        >
                          {step.title}
                        </div>
                        <button className="add-operation-btn" onClick={() => handleAddOperation(stepIdx)}>Добавить операцию</button>
                        <button className="delete-step-btn" onClick={() => handleDeleteStep(stepIdx)}>✕</button>
                      </div>

                      <div className="operations-container">
                        {step.operations.map((op, opIdx) => (
                          <OperationBlock 
                            key={op.id}
                            opNumber={opIdx + 1}
                            initialData={op}
                            onDelete={() => handleDeleteOperation(stepIdx, opIdx)}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default Project;