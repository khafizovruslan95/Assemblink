// src/pages/Working groups/working_groups.jsx
import { useState, useEffect, useRef } from 'react';
import './WorkingGroups.css';

const STATUS_CLASS = {
  'Единомышленники': 'likeminded',
  'Компания': 'company',
  'Группа компаний': 'group',
};

const ROOM_STATUSES = ['Компания', 'Группа компаний'];

const MOCK_MEMBERS = [
  { id: 1, name: 'Иван Петров',     role: 'Владелец',  online: true },
  { id: 2, name: 'Анна Смирнова',   role: 'Менеджер',  online: true },
  { id: 3, name: 'Олег Кузнецов',   role: 'Инженер',   online: false },
  { id: 4, name: 'Мария Волкова',   role: 'Дизайнер',  online: true },
  { id: 5, name: 'Дмитрий Соколов', role: 'Мастер',    online: false },
  { id: 6, name: 'Елена Новикова',  role: 'Бухгалтер', online: false },
];

const MOCK_MESSAGES = [
  { id: 1, authorId: 2, authorName: 'Анна Смирнова', time: '10:12', text: 'Добрый день! Готовим ТЗ по новому заказу.' },
  { id: 2, authorId: 1, authorName: 'Иван Петров',   time: '10:14', text: 'Отлично, жду. Олег, у тебя есть расчёты по металлу?' },
  { id: 3, authorId: 3, authorName: 'Олег Кузнецов', time: '10:18', text: 'Да, отправил вчера в общий проект. Смотрите файл «spec_v3.xlsx».' },
  { id: 4, authorId: 4, authorName: 'Мария Волкова', time: '10:21', text: 'Макет обновлю к обеду 👌' },
  { id: 5, authorId: 1, authorName: 'Иван Петров',   time: '10:22', text: 'Принято. Дедлайн — пятница, не забываем.' },
];

const MOCK_PROJECTS = [
  { id: 1, name: 'Кухня «Осло»',       client: 'ИП Смирнов',  status: 'В работе',   progress: 65, deadline: '12.06', members: 4, image: null },
  { id: 2, name: 'Шкаф-купе «Гранат»', client: 'ООО «Дом»',   status: 'В работе',   progress: 30, deadline: '25.06', members: 3, image: null },
  { id: 3, name: 'Стол из дуба',       client: 'Частное лицо',status: 'На проверке',progress: 90, deadline: '05.06', members: 2, image: null },
  { id: 4, name: 'Стеллаж «Модуль»',   client: 'ООО «Офис+»', status: 'Завершён',   progress: 100,deadline: '28.05', members: 5, image: null },
  { id: 5, name: 'Кровать с подъёмом', client: 'Частное лицо',status: 'В работе',   progress: 45, deadline: '18.06', members: 3, image: null },
  { id: 6, name: 'Комод «Верона»',     client: 'ИП Кузнецов', status: 'Отложен',    progress: 15, deadline: '—',     members: 2, image: null },
];

const MOCK_WAREHOUSE = [
  { id: 1, name: 'ДСП 16 мм, белый',   qty: 42,  unit: 'лист',  min: 20, status: 'ok',   type: 'material', image: null },
  { id: 2, name: 'МДФ 10 мм',          qty: 8,   unit: 'лист',  min: 15, status: 'low',  type: 'material', image: null },
  { id: 3, name: 'Кромка ПВХ 2 мм',    qty: 120, unit: 'м',     min: 50, status: 'ok',   type: 'material', image: null },
  { id: 4, name: 'Петли Blum Clip',    qty: 24,  unit: 'шт',    min: 40, status: 'low',  type: 'product',  image: null },
  { id: 5, name: 'Направляющие 500 мм',qty: 60,  unit: 'шт',    min: 30, status: 'ok',   type: 'product',  image: null },
  { id: 6, name: 'Клей ПВА D3',        qty: 3,   unit: 'кг',    min: 5,  status: 'crit', type: 'material', image: null },
];

const MOCK_PRODUCTS = [
  { id: 1, name: 'Полка навесная «Слим»',   price: 2400, stock: 12, category: 'Полки' },
  { id: 2, name: 'Табурет «Классик»',       price: 3200, stock: 5,  category: 'Стулья' },
  { id: 3, name: 'Стол журнальный «Лофт»',  price: 8900, stock: 2,  category: 'Столы' },
  { id: 4, name: 'Комод 3 секции',          price: 14500,stock: 4,  category: 'Комоды' },
  { id: 5, name: 'Вешалка настенная',       price: 1800, stock: 20, category: 'Аксессуары' },
  { id: 6, name: 'Скамья для прихожей',     price: 6700, stock: 0,  category: 'Скамьи' },
];

const MOCK_FAVORITES = [
  { id: 1, name: 'Шкаф «Скандинавия»',     type: 'Проект',  note: 'Идея для клиента',      group: 'Дизайн-бюро',      image: null },
  { id: 2, name: 'Петли Blum Clip Top',    type: 'Товар',   note: 'Поставщик надёжный',    group: 'Мебельный цех',    image: null },
  { id: 3, name: 'Стол-трансформер',       type: 'Проект',  note: 'Повторить в серию',     group: 'Металлоконструкции', image: null },
  { id: 4, name: 'Кромка ABS, дуб',        type: 'Товар',   note: 'Дешевле аналога',       group: 'Мебельный цех',    image: null },
  { id: 5, name: 'Группа «3D-печать Pro»', type: 'Группа',  note: 'Партнёры по печати',    group: '—',                image: null },
  { id: 6, name: 'Фасады МДФ в плёнке',    type: 'Товар',   note: 'Проверенный поставщик', group: 'Дизайн-бюро',      image: null },
];

const MOCK_TOOLS = [
  { id: 1, name: 'Фрезер Makita RT0700',  status: 'Доступен',    assigned: '—',           condition: 'Отличное', image: null },
  { id: 2, name: 'Шуруповёрт Bosch',      status: 'В работе',    assigned: 'Олег К.',     condition: 'Хорошее',  image: null },
  { id: 3, name: 'Шлифмашина DeWalt',     status: 'Доступен',    assigned: '—',           condition: 'Хорошее',  image: null },
  { id: 4, name: 'Лобзик Festool',        status: 'В ремонте',   assigned: 'Сервис',      condition: '—',        image: null },
  { id: 5, name: 'Станок ЧПУ 6090',       status: 'В работе',    assigned: 'Дмитрий С.',  condition: 'Отличное', image: null },
  { id: 6, name: 'Кромкооблицовочный',    status: 'Доступен',    assigned: '—',           condition: 'Хорошее',  image: null },
];

// ============ МОК ДЛЯ "ФАЙЛЫ" ============
const MOCK_FILES = [
  { id: 1, name: 'ТЗ_Кухня_Осло.pdf',       kind: 'pdf',   size: '2.4 МБ', author: 'Анна Смирнова',  updated: '05.06.2025', folder: 'Проекты' },
  { id: 2, name: 'spec_v3.xlsx',            kind: 'xlsx',  size: '480 КБ', author: 'Олег Кузнецов',  updated: '04.06.2025', folder: 'Металлоконструкции' },
  { id: 3, name: 'Макет_фасады.png',        kind: 'image', size: '1.2 МБ', author: 'Мария Волкова',  updated: '03.06.2025', folder: 'Дизайн-бюро' },
  { id: 4, name: 'Карта_раскроя_ДСП.pdf',   kind: 'pdf',   size: '980 КБ', author: 'Дмитрий Соколов', updated: '02.06.2025', folder: 'Мебельный цех' },
  { id: 5, name: 'Договор_ИП_Смирнов.docx', kind: 'docx',  size: '86 КБ',  author: 'Иван Петров',    updated: '01.06.2025', folder: 'Документы' },
  { id: 6, name: 'Фото_цеха_01.jpg',        kind: 'image', size: '3.1 МБ', author: 'Дмитрий Соколов', updated: '31.05.2025', folder: 'Фото' },
  { id: 7, name: 'Смета_Верона.xlsx',       kind: 'xlsx',  size: '220 КБ', author: 'Елена Новикова', updated: '30.05.2025', folder: 'Документы' },
];

const FILE_ACTIONS = [
  { id: 'open',     label: 'Открыть' },
  { id: 'download', label: 'Скачать' },
  { id: 'rename',   label: 'Переименовать' },
  { id: 'move',     label: 'Переместить' },
  { divider: true },
  { id: 'delete',   label: 'Удалить', danger: true },
];

const FOLDER_ACTIONS = [
  { id: 'open',   label: 'Открыть' },
  { id: 'rename', label: 'Переименовать' },
  { divider: true },
  { id: 'delete', label: 'Удалить', danger: true },
];

const FILE_KIND_LABEL = {
  pdf: 'PDF',
  xlsx: 'XLSX',
  docx: 'DOCX',
  image: 'IMG',
  folder: 'ПАПКА',
  other: 'FILE',
};

// ============ МОК ДЛЯ "ПЛАН РАБОТ" (таблица) ============
const MOCK_PLAN_TASKS = [
  { id: 1, label: 'Кухня «Осло»',        labelColor: 'blue',   subject: 'Согласовать ТЗ с клиентом',  from: 'Анна Смирнова',  to: 'Иван Петров',     deadline: '10.06.2025', created: '01.06.2025' },
  { id: 2, label: 'Металлоконструкции',  labelColor: 'orange', subject: 'Заказать фурнитуру Blum',    from: 'Иван Петров',    to: 'Олег Кузнецов',   deadline: '12.06.2025', created: '02.06.2025' },
  { id: 3, label: 'Дизайн-бюро',         labelColor: 'purple', subject: 'Подготовить эскизы фасадов', from: 'Мария Волкова',  to: 'Мария Волкова',   deadline: '14.06.2025', created: '03.06.2025' },
  { id: 4, label: 'Мебельный цех',       labelColor: 'green',  subject: 'Раскрой ДСП по карте',       from: 'Анна Смирнова',  to: 'Дмитрий Соколов', deadline: '09.06.2025', created: '03.06.2025' },
  { id: 5, label: 'Кухня «Осло»',        labelColor: 'blue',   subject: 'Замер помещения',            from: 'Иван Петров',    to: 'Анна Смирнова',   deadline: '02.06.2025', created: '28.05.2025' },
  { id: 6, label: 'Металлоконструкции',  labelColor: 'orange', subject: 'Сварка каркаса стеллажа',    from: 'Олег Кузнецов',  to: 'Олег Кузнецов',   deadline: '13.06.2025', created: '04.06.2025' },
  { id: 7, label: 'Склад',               labelColor: 'red',    subject: 'Дозаказать клей ПВА D3',     from: 'Елена Новикова', to: 'Иван Петров',     deadline: '11.06.2025', created: '05.06.2025' },
];

const PLAN_TASK_ACTIONS = [
  { id: 'open',   label: 'Открыть' },
  { id: 'edit',   label: 'Редактировать' },
  { id: 'assign', label: 'Переназначить' },
  { divider: true },
  { id: 'delete', label: 'Удалить', danger: true },
];

const DEFAULT_PLAN_COL_WIDTHS = [150, 340, 180, 180, 130, 130];
const MIN_PLAN_COL_WIDTH = 80;
const PLAN_ACTIONS_MIN_WIDTH = 180;

const PROJECT_STATUS_CLASS = {
  'В работе': 'progress',
  'На проверке': 'review',
  'Завершён': 'done',
  'Отложен': 'paused',
};

const TOOL_STATUS_CLASS = {
  'Доступен': 'ok',
  'В работе': 'busy',
  'В ремонте': 'repair',
};

const PROJECT_FILTERS = [
  { id: 'all',    label: 'Все' },
  { id: 'active', label: 'В работе' },
  { id: 'done',   label: 'Завершённые' },
];

const WAREHOUSE_FILTERS = [
  { id: 'all',       label: 'Все' },
  { id: 'my',        label: 'Мои товары' },
  { id: 'materials', label: 'Материалы' },
];

const CARD_ACTIONS = [
  { id: 'open',      label: 'Открыть' },
  { id: 'edit',      label: 'Редактировать' },
  { id: 'duplicate', label: 'Дублировать' },
  { divider: true },
  { id: 'delete',    label: 'Удалить', danger: true },
];

const EMPTY_PLAN_FILTERS = {
  label: 'all',
  subject: '',
  from: 'all',
  to: 'all',
  deadline: '',
  created: '',
};

const WorkingGroups = () => {
  const [activeTab, setActiveTab] = useState('chat');
  const [searchQuery, setSearchQuery] = useState('');
  const [tabSearch, setTabSearch] = useState('');
  const [selectedGroupId, setSelectedGroupId] = useState(1);
  const [openMenuKey, setOpenMenuKey] = useState(null);

  const [messages, setMessages] = useState(MOCK_MESSAGES);
  const [newMessage, setNewMessage] = useState('');

  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
  const [roomName, setRoomName] = useState('');
  const [roomMembers, setRoomMembers] = useState([]);
  const [roomError, setRoomError] = useState('');

  const [viewMode, setViewMode] = useState('grid');
  const [projectFilter, setProjectFilter] = useState('all');
  const [warehouseFilter, setWarehouseFilter] = useState('all');

  const [planFilters, setPlanFilters] = useState(EMPTY_PLAN_FILTERS);

  const [planColWidths, setPlanColWidths] = useState(DEFAULT_PLAN_COL_WIDTHS);
  const resizingRef = useRef(null);

  // Файлы
  const [filesFolder, setFilesFolder] = useState('all');
  const [customFolders, setCustomFolders] = useState([]);

  // Инлайн-создание папки (строка прямо в таблице)
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [draftFolderName, setDraftFolderName] = useState('');
  const [folderError, setFolderError] = useState('');

  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, activeTab]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        !e.target.closest('.wg-item-menu') &&
        !e.target.closest('.wg-card-menu') &&
        !e.target.closest('.wg-plan-row-menu') &&
        !e.target.closest('.wg-file-row-menu')
      ) {
        setOpenMenuKey(null);
      }
    };
    if (openMenuKey !== null) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [openMenuKey]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (isRoomModalOpen) closeRoomModal();
        else if (isCreatingFolder) cancelCreatingFolder();
        else setOpenMenuKey(null);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isRoomModalOpen, isCreatingFolder]);

  useEffect(() => {
    const onMove = (e) => {
      const state = resizingRef.current;
      if (!state) return;
      const delta = e.clientX - state.startX;
      const next = Math.max(MIN_PLAN_COL_WIDTH, state.startWidth + delta);
      setPlanColWidths((prev) => {
        if (prev[state.index] === next) return prev;
        const copy = [...prev];
        copy[state.index] = next;
        return copy;
      });
    };
    const onUp = () => {
      if (resizingRef.current) {
        resizingRef.current = null;
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      }
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
    return () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
  }, []);

  const handleResizeStart = (e, index) => {
    e.preventDefault();
    e.stopPropagation();
    resizingRef.current = {
      index,
      startX: e.clientX,
      startWidth: planColWidths[index],
    };
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  };

  const toggleMenu = (e, key) => {
    e.stopPropagation();
    setOpenMenuKey((prev) => (prev === key ? null : key));
  };

  const handleMenuAction = (e, action, item) => {
    e.stopPropagation();
    setOpenMenuKey(null);
    console.log(`Действие "${action}" для "${item.name || item.title || item.subject}"`);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    const text = newMessage.trim();
    if (!text) return;
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setMessages((prev) => [
      ...prev,
      { id: prev.length ? prev[prev.length - 1].id + 1 : 1, authorId: 0, authorName: 'Вы', time, text },
    ]);
    setNewMessage('');
  };

  const openRoomModal = () => {
    setRoomName('');
    setRoomMembers([]);
    setRoomError('');
    setIsRoomModalOpen(true);
  };

  const closeRoomModal = () => {
    setIsRoomModalOpen(false);
    setRoomName('');
    setRoomMembers([]);
    setRoomError('');
  };

  const toggleRoomMember = (id) => {
    setRoomMembers((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleCreateRoom = (e) => {
    e.preventDefault();
    if (!roomName.trim()) { setRoomError('Введите название комнаты.'); return; }
    if (roomMembers.length === 0) { setRoomError('Выберите хотя бы одного участника.'); return; }
    console.log('Создаём комнату:', { name: roomName.trim(), members: roomMembers });
    closeRoomModal();
  };

  // Инлайн-создание папки
  const startCreatingFolder = () => {
    setIsCreatingFolder(true);
    setDraftFolderName('');
    setFolderError('');
  };

  const cancelCreatingFolder = () => {
    setIsCreatingFolder(false);
    setDraftFolderName('');
    setFolderError('');
  };

  const submitNewFolder = () => {
    const name = draftFolderName.trim();
    if (!name) {
      setFolderError('Введите название папки.');
      return;
    }
    const existing = [
      ...new Set([...MOCK_FILES.map((f) => f.folder), ...customFolders]),
    ];
    if (existing.some((f) => f.toLowerCase() === name.toLowerCase())) {
      setFolderError('Папка с таким названием уже существует.');
      return;
    }
    setCustomFolders((prev) => [...prev, name]);
    setFilesFolder(name);
    cancelCreatingFolder();
  };

  const handleDraftKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      submitNewFolder();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cancelCreatingFolder();
    }
  };

  const groups = [
    { id: 1, name: 'Мебельный цех «Дуб»', members: 12, status: 'Компания', avatar: null },
    { id: 2, name: '3D-печать Pro',       members: 8,  status: 'Единомышленники', avatar: null },
    { id: 3, name: 'Металлоконструкции',  members: 15, status: 'Группа компаний', avatar: null },
    { id: 4, name: 'Дизайн-бюро «Форма»', members: 6,  status: 'Компания', avatar: null },
    { id: 5, name: 'Электроника и IoT',   members: 10, status: 'Единомышленники', avatar: null },
  ];

  const tabs = [
    { id: 'chat', label: 'Чат' },
    { id: 'files', label: 'Файлы' },
    { id: 'projects', label: 'Проекты' },
    { id: 'warehouse', label: 'Склад' },
    { id: 'products', label: 'Товары' },
    { id: 'favorites', label: 'Избранное' },
    { id: 'tools', label: 'Инструменты' },
    { id: 'plan', label: 'План работ' },
    { id: 'stats', label: 'Статистика' },
  ];

  const filteredGroups = groups.filter((g) =>
    g.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  const activeGroup = groups.find((g) => g.id === selectedGroupId) || null;
  const activeTabLabel = tabs.find((t) => t.id === activeTab)?.label || '';
  const canCreateRoom = activeGroup && ROOM_STATUSES.includes(activeGroup.status);

  const handleCreate = () => console.log('Создать новую рабочую группу');
  const handleAddMember = () => console.log('Добавить участника в группу', activeGroup?.name);
  const handleCreateProject = () => console.log('Создать новый проект');
  const handleOpenGroupSettings = () => setActiveTab('settings');
  const handleCreateTask = () => console.log('Создать новую задачу');
  const handleUploadFile = () => console.log('Загрузить файл', filesFolder !== 'all' ? `в папку "${filesFolder}"` : '');

  const renderCardMenu = (tabId, item, actions = CARD_ACTIONS) => {
    const key = `card-${tabId}-${item.id}`;
    const isOpen = openMenuKey === key;
    return (
      <div className={`wg-card-menu ${isOpen ? 'open' : ''}`}>
        <button
          type="button"
          className="wg-card-menu-btn"
          onClick={(e) => toggleMenu(e, key)}
          aria-label="Действия"
          title="Действия"
          aria-haspopup="true"
          aria-expanded={isOpen}
        >
          ⋯
        </button>
        {isOpen && (
          <div className="wg-dropdown" onClick={(e) => e.stopPropagation()}>
            {actions.map((a, i) =>
              a.divider ? (
                <div key={`d-${i}`} className="wg-dropdown-divider" />
              ) : (
                <button
                  key={a.id}
                  type="button"
                  className={`wg-dropdown-item ${a.danger ? 'danger' : ''}`}
                  onClick={(e) => handleMenuAction(e, a.id, item)}
                >
                  {a.label}
                </button>
              )
            )}
          </div>
        )}
      </div>
    );
  };

  const renderPlanRowMenu = (task) => {
    const key = `plan-row-${task.id}`;
    const isOpen = openMenuKey === key;
    return (
      <div className={`wg-plan-row-menu ${isOpen ? 'open' : ''}`}>
        <button
          type="button"
          className="wg-plan-row-menu-btn"
          onClick={(e) => toggleMenu(e, key)}
          aria-label="Действия"
          title="Действия"
          aria-haspopup="true"
          aria-expanded={isOpen}
        >
          ⋯
        </button>
        {isOpen && (
          <div className="wg-dropdown" onClick={(e) => e.stopPropagation()}>
            {PLAN_TASK_ACTIONS.map((a, i) =>
              a.divider ? (
                <div key={`d-${i}`} className="wg-dropdown-divider" />
              ) : (
                <button
                  key={a.id}
                  type="button"
                  className={`wg-dropdown-item ${a.danger ? 'danger' : ''}`}
                  onClick={(e) => handleMenuAction(e, a.id, task)}
                >
                  {a.label}
                </button>
              )
            )}
          </div>
        )}
      </div>
    );
  };

  const renderFileRowMenu = (file, actions = FILE_ACTIONS, keyPrefix = 'file-row') => {
    const key = `${keyPrefix}-${file.id ?? file.name}`;
    const isOpen = openMenuKey === key;
    return (
      <div className={`wg-file-row-menu ${isOpen ? 'open' : ''}`}>
        <button
          type="button"
          className="wg-plan-row-menu-btn"
          onClick={(e) => toggleMenu(e, key)}
          aria-label="Действия"
          title="Действия"
          aria-haspopup="true"
          aria-expanded={isOpen}
        >
          ⋯
        </button>
        {isOpen && (
          <div className="wg-dropdown" onClick={(e) => e.stopPropagation()}>
            {actions.map((a, i) =>
              a.divider ? (
                <div key={`d-${i}`} className="wg-dropdown-divider" />
              ) : (
                <button
                  key={a.id}
                  type="button"
                  className={`wg-dropdown-item ${a.danger ? 'danger' : ''}`}
                  onClick={(e) => handleMenuAction(e, a.id, file)}
                >
                  {a.label}
                </button>
              )
            )}
          </div>
        )}
      </div>
    );
  };

  const renderToolbar = (filters, activeFilter, onFilterChange, rightSlot = null) => (
    <div className="wg-toolbar">
      <div className="wg-view-toggle" role="group" aria-label="Вид отображения">
        <button
          type="button"
          className={`wg-view-btn ${viewMode === 'grid' ? 'active' : ''}`}
          onClick={() => setViewMode('grid')}
          title="Плитка"
          aria-label="Плитка"
          aria-pressed={viewMode === 'grid'}
        >
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
            <rect x="1" y="1" width="6" height="6" rx="1.2" fill="currentColor" />
            <rect x="9" y="1" width="6" height="6" rx="1.2" fill="currentColor" />
            <rect x="1" y="9" width="6" height="6" rx="1.2" fill="currentColor" />
            <rect x="9" y="9" width="6" height="6" rx="1.2" fill="currentColor" />
          </svg>
        </button>
        <button
          type="button"
          className={`wg-view-btn ${viewMode === 'list' ? 'active' : ''}`}
          onClick={() => setViewMode('list')}
          title="Строки"
          aria-label="Строки"
          aria-pressed={viewMode === 'list'}
        >
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
            <rect x="1" y="2" width="14" height="2.4" rx="1.2" fill="currentColor" />
            <rect x="1" y="6.8" width="14" height="2.4" rx="1.2" fill="currentColor" />
            <rect x="1" y="11.6" width="14" height="2.4" rx="1.2" fill="currentColor" />
          </svg>
        </button>
      </div>

      <div className="wg-filters">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            className={`wg-filter-btn ${activeFilter === f.id ? 'active' : ''}`}
            onClick={() => onFilterChange(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {rightSlot && <div className="wg-toolbar-right">{rightSlot}</div>}
    </div>
  );

  const renderChat = () => (
    <div className="wg-chat">
      <div className="wg-chat-main">
        <div className="wg-chat-header">
          <div className="wg-chat-header-title">
            {activeGroup ? activeGroup.name : 'Выберите группу'}
          </div>
          <div className="wg-chat-header-sub">
            {activeGroup ? `${activeGroup.members} участников` : ''}
          </div>
        </div>

        <div className="wg-chat-messages">
          {messages.map((msg) => {
            const isOwn = msg.authorId === 0;
            return (
              <div key={msg.id} className={`wg-msg ${isOwn ? 'own' : ''}`}>
                <div className="wg-msg-avatar">{msg.authorName.charAt(0)}</div>
                <div className="wg-msg-body">
                  {!isOwn && <div className="wg-msg-author">{msg.authorName}</div>}
                  <div className="wg-msg-bubble">{msg.text}</div>
                  <div className="wg-msg-time">{msg.time}</div>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        <form className="wg-chat-input" onSubmit={handleSendMessage}>
          <input
            type="text"
            placeholder="Написать сообщение..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
          />
          <button type="submit" disabled={!newMessage.trim()}>Отправить</button>
        </form>
      </div>

      <aside className="wg-chat-members">
        <div className="wg-members-header">
          <h4 className="wg-members-title">Участники рабочей группы</h4>
          <button
            type="button"
            className="wg-members-add-btn"
            onClick={handleAddMember}
            title="Добавить участника"
            aria-label="Добавить участника"
          >
            +
          </button>
        </div>

        <ul className="wg-members-list">
          {MOCK_MEMBERS.map((m) => (
            <li key={m.id} className="wg-member">
              <div className="wg-member-avatar">
                {m.name.charAt(0)}
                {m.online && <span className="wg-member-online" />}
              </div>
              <div className="wg-member-info">
                <div className="wg-member-name">{m.name}</div>
                <div className="wg-member-role">{m.role}</div>
              </div>
            </li>
          ))}
        </ul>

        {canCreateRoom && (
          <div className="wg-create-room-wrapper">
            <button type="button" className="wg-create-room-btn" onClick={openRoomModal}>
              Создать комнату
            </button>
          </div>
        )}
      </aside>
    </div>
  );

  // ============== ФАЙЛЫ ==============
  const uniqueFolders = [
    ...new Set([
      ...MOCK_FILES.map((f) => f.folder),
      ...customFolders,
    ]),
  ];

  const countFilesInFolder = (folder) =>
    MOCK_FILES.filter((f) => f.folder === folder).length;

  const getFilteredFiles = () =>
    MOCK_FILES.filter((f) => {
      if (filesFolder !== 'all' && f.folder !== filesFolder) return false;
      if (tabSearch && !f.name.toLowerCase().includes(tabSearch.toLowerCase())) return false;
      return true;
    });

  const renderFiles = () => {
    const list = getFilteredFiles();

    return (
      <div className="wg-files">
        <div className="wg-files-toolbar">
          <div className="wg-files-filters">
            <button
              type="button"
              className={`wg-filter-btn ${filesFolder === 'all' ? 'active' : ''}`}
              onClick={() => setFilesFolder('all')}
            >
              Все
            </button>
            {uniqueFolders.map((folder) => (
              <button
                key={folder}
                type="button"
                className={`wg-filter-btn ${filesFolder === folder ? 'active' : ''}`}
                onClick={() => setFilesFolder(folder)}
              >
                {folder}
              </button>
            ))}
          </div>
          <div className="wg-files-toolbar-actions">
            <button
              type="button"
              className="wg-create-primary-btn"
              onClick={handleUploadFile}
            >
              + Загрузить файл
            </button>
          </div>
        </div>

        <div className="wg-files-table-wrapper">
          <table className="wg-files-table">
            <thead>
              <tr>
                <th className="wg-files-th-icon" aria-label="Тип"></th>
                <th className="wg-files-th-name">Название</th>
                <th className="wg-files-th-folder">Папка</th>
                <th className="wg-files-th-author">Автор</th>
                <th className="wg-files-th-size">Размер</th>
                <th className="wg-files-th-updated">Обновлён</th>
                <th className="wg-files-th-actions">
                  <button
                    type="button"
                    className="wg-plan-create-btn"
                    onClick={startCreatingFolder}
                  >
                    + Создать папку
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {/* Инлайн-строка создания папки */}
              {isCreatingFolder && (
                <tr className="wg-files-row wg-files-row-editing">
                  <td className="wg-files-td-icon">
                    <span className="wg-file-badge wg-file-badge-folder">
                      {FILE_KIND_LABEL.folder}
                    </span>
                  </td>
                  <td className="wg-files-td-name" colSpan={5}>
                    <input
                      type="text"
                      className="wg-folder-draft-input"
                      value={draftFolderName}
                      onChange={(e) => { setDraftFolderName(e.target.value); setFolderError(''); }}
                      onKeyDown={handleDraftKeyDown}
                      placeholder="Название папки..."
                      autoFocus
                    />
                    {folderError && (
                      <div className="wg-folder-draft-error">{folderError}</div>
                    )}
                  </td>
                  <td className="wg-files-td-actions">
                    <div className="wg-folder-draft-actions">
                      <button
                        type="button"
                        className="wg-folder-draft-ok"
                        onClick={submitNewFolder}
                        title="Создать"
                        aria-label="Создать"
                      >
                        ✓
                      </button>
                      <button
                        type="button"
                        className="wg-folder-draft-cancel"
                        onClick={cancelCreatingFolder}
                        title="Отмена"
                        aria-label="Отмена"
                      >
                        ✕
                      </button>
                    </div>
                  </td>
                </tr>
              )}

              {/* Строки-папки */}
              {uniqueFolders.map((folder) => {
                const isActive = filesFolder === folder;
                return (
                  <tr
                    key={`folder-${folder}`}
                    className={`wg-files-row wg-files-row-folder ${isActive ? 'active' : ''}`}
                    onClick={() => setFilesFolder(isActive ? 'all' : folder)}
                  >
                    <td className="wg-files-td-icon">
                      <span className="wg-file-badge wg-file-badge-folder">
                        {FILE_KIND_LABEL.folder}
                      </span>
                    </td>
                    <td className="wg-files-td-name wg-files-td-folder-name">
                      <span className="wg-folder-icon" aria-hidden="true">📁</span>
                      {folder}
                    </td>
                    <td className="wg-files-td-folder">
                      <span className="wg-file-folder-path">/</span>
                    </td>
                    <td className="wg-files-td-author">—</td>
                    <td className="wg-files-td-size">
                      {countFilesInFolder(folder)} файл(ов)
                    </td>
                    <td className="wg-files-td-updated">—</td>
                    <td
                      className="wg-files-td-actions"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {renderFileRowMenu(
                        { id: folder, name: folder },
                        FOLDER_ACTIONS,
                        'folder-row'
                      )}
                    </td>
                  </tr>
                );
              })}

              {/* Строки-файлы */}
              {list.map((file) => (
                <tr key={file.id} className="wg-files-row">
                  <td className="wg-files-td-icon">
                    <span className={`wg-file-badge wg-file-badge-${file.kind}`}>
                      {FILE_KIND_LABEL[file.kind] || FILE_KIND_LABEL.other}
                    </span>
                  </td>
                  <td className="wg-files-td-name">{file.name}</td>
                  <td className="wg-files-td-folder">
                    <span className="wg-file-folder">{file.folder}</span>
                  </td>
                  <td className="wg-files-td-author">{file.author}</td>
                  <td className="wg-files-td-size">{file.size}</td>
                  <td className="wg-files-td-updated">{file.updated}</td>
                  <td className="wg-files-td-actions">
                    {renderFileRowMenu(file)}
                  </td>
                </tr>
              ))}

              {/* Пусто */}
              {!isCreatingFolder && uniqueFolders.length === 0 && list.length === 0 && (
                <tr>
                  <td colSpan={7} className="wg-files-empty">
                    Файлов нет
                  </td>
                </tr>
              )}
              {!isCreatingFolder && uniqueFolders.length > 0 && list.length === 0 && filesFolder !== 'all' && (
                <tr>
                  <td colSpan={7} className="wg-files-empty">
                    В папке «{filesFolder}» пока нет файлов
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const getFilteredProjects = () => {
    if (projectFilter === 'active') {
      return MOCK_PROJECTS.filter((p) =>
        p.status === 'В работе' || p.status === 'На проверке' || p.status === 'Отложен'
      );
    }
    if (projectFilter === 'done') {
      return MOCK_PROJECTS.filter((p) => p.status === 'Завершён');
    }
    return MOCK_PROJECTS;
  };

  const renderProjects = () => {
    const list = getFilteredProjects();
    return (
      <>
        {renderToolbar(
          PROJECT_FILTERS,
          projectFilter,
          setProjectFilter,
          <button
            type="button"
            className="wg-create-primary-btn"
            onClick={handleCreateProject}
          >
            + Создать проект
          </button>
        )}

        {list.length === 0 ? (
          <div className="wg-cards-empty">Проектов в этой категории нет</div>
        ) : (
          <div className={`wg-cards-grid ${viewMode === 'list' ? 'list-view' : ''}`}>
            {list.map((p) => {
              const statusCls = PROJECT_STATUS_CLASS[p.status] || 'default';
              return (
                <article key={p.id} className="wg-card wg-card-project">
                  <div className="wg-card-cover" aria-hidden="true">
                    {p.image ? (
                      <img src={p.image} alt={p.name} />
                    ) : (
                      <span>{p.name.charAt(0)}</span>
                    )}
                  </div>
                  <div className="wg-card-head">
                    <h4 className="wg-card-title">{p.name}</h4>
                    <div className="wg-card-head-right">
                      <span className={`wg-badge wg-badge-${statusCls}`}>{p.status}</span>
                      {renderCardMenu('projects', p)}
                    </div>
                  </div>
                  <div className="wg-card-sub">{p.client}</div>
                  <div className="wg-progress">
                    <div className="wg-progress-bar" style={{ width: `${p.progress}%` }} />
                  </div>
                  <div className="wg-card-meta">
                    <span>Прогресс: {p.progress}%</span>
                    <span>До {p.deadline}</span>
                  </div>
                  <div className="wg-card-footer">
                    <span className="wg-card-pill">{p.members} участников</span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </>
    );
  };

  const getFilteredWarehouse = () => {
    if (warehouseFilter === 'my') {
      return MOCK_WAREHOUSE.filter((w) => w.type === 'product');
    }
    if (warehouseFilter === 'materials') {
      return MOCK_WAREHOUSE.filter((w) => w.type === 'material');
    }
    return MOCK_WAREHOUSE;
  };

  const renderWarehouse = () => {
    const list = getFilteredWarehouse();
    return (
      <>
        {renderToolbar(WAREHOUSE_FILTERS, warehouseFilter, setWarehouseFilter)}

        {list.length === 0 ? (
          <div className="wg-cards-empty">Позиций в этой категории нет</div>
        ) : (
          <div className={`wg-cards-grid ${viewMode === 'list' ? 'list-view' : ''}`}>
            {list.map((w) => (
              <article key={w.id} className="wg-card wg-card-warehouse">
                <div className="wg-card-image" aria-hidden="true">
                  {w.image ? (
                    <img src={w.image} alt={w.name} />
                  ) : (
                    <span>{w.name.charAt(0)}</span>
                  )}
                </div>
                <div className="wg-card-head">
                  <h4 className="wg-card-title">{w.name}</h4>
                  <div className="wg-card-head-right">
                    <span className={`wg-badge wg-badge-stock-${w.status}`}>
                      {w.status === 'ok' && 'В норме'}
                      {w.status === 'low' && 'Мало'}
                      {w.status === 'crit' && 'Критично'}
                    </span>
                    {renderCardMenu('warehouse', w)}
                  </div>
                </div>
                <div className="wg-stat-row">
                  <span className="wg-stat-value">{w.qty}</span>
                  <span className="wg-stat-unit">{w.unit}</span>
                </div>
                <div className="wg-card-meta">
                  <span>Минимум: {w.min} {w.unit}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </>
    );
  };

  const renderProducts = () => (
    <div className="wg-cards-grid">
      {MOCK_PRODUCTS.map((p) => (
        <article key={p.id} className="wg-card wg-card-product">
          <div className="wg-card-image" aria-hidden="true">
            <span>{p.name.charAt(0)}</span>
          </div>
          <div className="wg-card-head">
            <h4 className="wg-card-title">{p.name}</h4>
            <div className="wg-card-head-right">
              <span className="wg-card-category">{p.category}</span>
              {renderCardMenu('products', p)}
            </div>
          </div>
          <div className="wg-card-price">{p.price.toLocaleString('ru-RU')} ₽</div>
          <div className="wg-card-meta">
            {p.stock > 0 ? (
              <span>В наличии: {p.stock} шт</span>
            ) : (
              <span className="wg-out-of-stock">Нет в наличии</span>
            )}
          </div>
        </article>
      ))}
    </div>
  );

  const renderFavorites = () => (
    <div className="wg-cards-grid">
      {MOCK_FAVORITES.map((f) => (
        <article key={f.id} className="wg-card wg-card-favorite">
          <div className="wg-card-image" aria-hidden="true">
            {f.image ? (
              <img src={f.image} alt={f.name} />
            ) : (
              <span>{f.name.charAt(0)}</span>
            )}
          </div>
          <div className="wg-card-head">
            <h4 className="wg-card-title">{f.name}</h4>
            <div className="wg-card-head-right">
              <span className="wg-card-type">{f.type}</span>
              {renderCardMenu('favorites', f)}
            </div>
          </div>
          <div className="wg-card-note">{f.note}</div>
          <div className="wg-card-footer">
            <span className="wg-card-pill">Источник: {f.group}</span>
          </div>
        </article>
      ))}
    </div>
  );

  const renderTools = () => (
    <div className="wg-cards-grid">
      {MOCK_TOOLS.map((t) => {
        const statusCls = TOOL_STATUS_CLASS[t.status] || 'default';
        return (
          <article key={t.id} className="wg-card wg-card-tool">
            <div className="wg-card-image" aria-hidden="true">
              {t.image ? (
                <img src={t.image} alt={t.name} />
              ) : (
                <span>{t.name.charAt(0)}</span>
              )}
            </div>
            <div className="wg-card-head">
              <h4 className="wg-card-title">{t.name}</h4>
              <div className="wg-card-head-right">
                <span className={`wg-badge wg-badge-tool-${statusCls}`}>{t.status}</span>
                {renderCardMenu('tools', t)}
              </div>
            </div>
            <div className="wg-card-meta">
              <span>Ответственный: {t.assigned}</span>
            </div>
            <div className="wg-card-meta">
              <span>Состояние: {t.condition}</span>
            </div>
          </article>
        );
      })}
    </div>
  );

  // ============== ПЛАН РАБОТ ==============
  const uniqueLabels = [...new Set(MOCK_PLAN_TASKS.map((t) => t.label))];
  const uniqueFroms  = [...new Set(MOCK_PLAN_TASKS.map((t) => t.from))];
  const uniqueTos    = [...new Set(MOCK_PLAN_TASKS.map((t) => t.to))];

  const getFilteredTasks = () =>
    MOCK_PLAN_TASKS.filter((t) => {
      if (planFilters.label !== 'all' && t.label !== planFilters.label) return false;
      if (planFilters.subject && !t.subject.toLowerCase().includes(planFilters.subject.toLowerCase())) return false;
      if (planFilters.from !== 'all' && t.from !== planFilters.from) return false;
      if (planFilters.to !== 'all' && t.to !== planFilters.to) return false;
      if (planFilters.deadline && !t.deadline.includes(planFilters.deadline)) return false;
      if (planFilters.created && !t.created.includes(planFilters.created)) return false;
      return true;
    });

  const updatePlanFilter = (key, value) =>
    setPlanFilters((prev) => ({ ...prev, [key]: value }));

  const resetPlanFilters = () => setPlanFilters(EMPTY_PLAN_FILTERS);

  const planTableMinWidth =
    planColWidths.reduce((sum, w) => sum + w, 0) + PLAN_ACTIONS_MIN_WIDTH;

  const renderPlan = () => {
    const list = getFilteredTasks();
    const hasActiveFilters = JSON.stringify(planFilters) !== JSON.stringify(EMPTY_PLAN_FILTERS);

    const resizer = (index) => (
      <span
        className="wg-plan-col-resizer"
        onMouseDown={(e) => handleResizeStart(e, index)}
        role="separator"
        aria-orientation="vertical"
        aria-label="Изменить ширину столбца"
      />
    );

    return (
      <div className="wg-plan">
        <div className="wg-plan-table-wrapper">
          <table
            className="wg-plan-table"
            style={{ width: '100%', minWidth: planTableMinWidth }}
          >
            <colgroup>
              {planColWidths.map((w, i) => (
                <col key={i} style={{ width: `${w}px` }} />
              ))}
              <col />
            </colgroup>

            <thead>
              <tr>
                <th className="wg-plan-th-label">
                  Метка
                  {resizer(0)}
                </th>
                <th className="wg-plan-th-subject">
                  Тема
                  {resizer(1)}
                </th>
                <th className="wg-plan-th-person">
                  От
                  {resizer(2)}
                </th>
                <th className="wg-plan-th-person">
                  Кому
                  {resizer(3)}
                </th>
                <th className="wg-plan-th-date">
                  Срок
                  {resizer(4)}
                </th>
                <th className="wg-plan-th-date">
                  Создано
                  {resizer(5)}
                </th>
                <th className="wg-plan-th-actions">
                  <button
                    type="button"
                    className="wg-plan-create-btn"
                    onClick={handleCreateTask}
                  >
                    + Создать задачу
                  </button>
                </th>
              </tr>

              <tr className="wg-plan-filter-row">
                <th>
                  <select
                    value={planFilters.label}
                    onChange={(e) => updatePlanFilter('label', e.target.value)}
                    aria-label="Фильтр по метке"
                  >
                    <option value="all">Все</option>
                    {uniqueLabels.map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </th>
                <th>
                  <input
                    type="text"
                    placeholder="Поиск по теме"
                    value={planFilters.subject}
                    onChange={(e) => updatePlanFilter('subject', e.target.value)}
                    aria-label="Фильтр по теме"
                  />
                </th>
                <th>
                  <select
                    value={planFilters.from}
                    onChange={(e) => updatePlanFilter('from', e.target.value)}
                    aria-label="Фильтр по отправителю"
                  >
                    <option value="all">Все</option>
                    {uniqueFroms.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </th>
                <th>
                  <select
                    value={planFilters.to}
                    onChange={(e) => updatePlanFilter('to', e.target.value)}
                    aria-label="Фильтр по получателю"
                  >
                    <option value="all">Все</option>
                    {uniqueTos.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </th>
                <th>
                  <input
                    type="text"
                    placeholder="дд.мм"
                    value={planFilters.deadline}
                    onChange={(e) => updatePlanFilter('deadline', e.target.value)}
                    aria-label="Фильтр по сроку"
                  />
                </th>
                <th>
                  <input
                    type="text"
                    placeholder="дд.мм"
                    value={planFilters.created}
                    onChange={(e) => updatePlanFilter('created', e.target.value)}
                    aria-label="Фильтр по дате создания"
                  />
                </th>
                <th className="wg-plan-th-reset">
                  {hasActiveFilters && (
                    <button
                      type="button"
                      className="wg-plan-reset-btn"
                      onClick={resetPlanFilters}
                      title="Сбросить фильтры"
                    >
                      Сбросить
                    </button>
                  )}
                </th>
              </tr>
            </thead>

            <tbody>
              {list.length === 0 && (
                <tr>
                  <td colSpan={7} className="wg-plan-empty">
                    Задач по выбранным фильтрам нет
                  </td>
                </tr>
              )}
              {list.map((task) => (
                <tr key={task.id} className="wg-plan-row">
                  <td>
                    <span className={`wg-plan-label wg-plan-label-${task.labelColor}`}>
                      {task.label}
                    </span>
                  </td>
                  <td className="wg-plan-td-subject">{task.subject}</td>
                  <td className="wg-plan-td-person">{task.from}</td>
                  <td className="wg-plan-td-person">{task.to}</td>
                  <td className="wg-plan-td-date">{task.deadline}</td>
                  <td className="wg-plan-td-date wg-plan-td-muted">{task.created}</td>
                  <td className="wg-plan-td-actions">
                    {renderPlanRowMenu(task)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  // ============== НАСТРОЙКИ РАБОЧЕЙ ГРУППЫ ==============
  const renderSettings = () => (
    <div className="wg-settings">
      <div className="wg-settings-header">
        <div>
          <h3 className="wg-settings-title">Настройки рабочей группы</h3>
          <p className="wg-settings-sub">
            {activeGroup ? activeGroup.name : 'Группа не выбрана'}
          </p>
        </div>
        <span className={`wg-status wg-status-${STATUS_CLASS[activeGroup?.status] || 'default'}`}>
          {activeGroup?.status || '—'}
        </span>
      </div>

      <section className="wg-settings-section">
        <h4 className="wg-settings-section-title">Основное</h4>
        <div className="wg-settings-grid">
          <label className="wg-settings-field">
            <span>Название группы</span>
            <input type="text" defaultValue={activeGroup?.name || ''} placeholder="Название" />
          </label>

          <label className="wg-settings-field">
            <span>Статус</span>
            <select defaultValue={activeGroup?.status || 'Компания'}>
              <option value="Единомышленники">Единомышленники</option>
              <option value="Компания">Компания</option>
              <option value="Группа компаний">Группа компаний</option>
            </select>
          </label>

          <label className="wg-settings-field wg-settings-field-full">
            <span>Описание</span>
            <textarea
              rows="3"
              placeholder="Кратко о группе, направлениях работы, участниках..."
              defaultValue=""
            />
          </label>

          <label className="wg-settings-field wg-settings-field-full">
            <span>Аватар группы</span>
            <div className="wg-settings-avatar-row">
              <div className="wg-settings-avatar-preview">
                {activeGroup?.name.charAt(0) || '?'}
              </div>
              <button type="button" className="wg-settings-secondary-btn">
                Загрузить изображение
              </button>
              <button type="button" className="wg-settings-ghost-btn">
                Удалить
              </button>
            </div>
          </label>
        </div>
      </section>

      <section className="wg-settings-section">
        <h4 className="wg-settings-section-title">
          Участники <span className="wg-settings-count">{MOCK_MEMBERS.length}</span>
        </h4>
        <ul className="wg-settings-members">
          {MOCK_MEMBERS.map((m) => (
            <li key={m.id} className="wg-settings-member">
              <div className="wg-member-avatar">
                {m.name.charAt(0)}
                {m.online && <span className="wg-member-online" />}
              </div>
              <div className="wg-member-info">
                <div className="wg-member-name">{m.name}</div>
                <div className="wg-member-role">{m.role}</div>
              </div>
              <button type="button" className="wg-settings-ghost-btn wg-settings-member-action">
                Изменить роль
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="wg-settings-secondary-btn">
          + Пригласить участника
        </button>
      </section>

      <section className="wg-settings-section">
        <h4 className="wg-settings-section-title">Права доступа</h4>
        <div className="wg-settings-toggles">
          {[
            { id: 'public', label: 'Открытая группа',       hint: 'Видна всем в каталоге' },
            { id: 'invite', label: 'Приглашение участников', hint: 'Участники могут приглашать других' },
            { id: 'chat',   label: 'Общий чат',             hint: 'Разрешить общий чат для всех участников' },
            { id: 'rooms',  label: 'Создание комнат',        hint: 'Разрешить участникам создавать комнаты' },
          ].map((row) => (
            <label key={row.id} className="wg-settings-toggle">
              <input type="checkbox" defaultChecked={row.id !== 'public'} />
              <span className="wg-settings-toggle-text">
                <span className="wg-settings-toggle-label">{row.label}</span>
                <span className="wg-settings-toggle-hint">{row.hint}</span>
              </span>
            </label>
          ))}
        </div>
      </section>

      <section className="wg-settings-section">
        <h4 className="wg-settings-section-title">Уведомления</h4>
        <div className="wg-settings-grid">
          <label className="wg-settings-field">
            <span>Email для уведомлений</span>
            <input type="email" placeholder="group@example.com" />
          </label>
          <label className="wg-settings-field">
            <span>Частота дайджестов</span>
            <select defaultValue="daily">
              <option value="realtime">В реальном времени</option>
              <option value="daily">Раз в день</option>
              <option value="weekly">Раз в неделю</option>
              <option value="never">Не отправлять</option>
            </select>
          </label>
        </div>
      </section>

      <section className="wg-settings-section wg-settings-danger">
        <h4 className="wg-settings-section-title">Опасная зона</h4>
        <div className="wg-settings-danger-row">
          <div>
            <div className="wg-settings-danger-title">Покинуть группу</div>
            <div className="wg-settings-danger-hint">Вы перестанете видеть содержимое группы</div>
          </div>
          <button type="button" className="wg-settings-danger-btn">Покинуть</button>
        </div>
        <div className="wg-settings-danger-row">
          <div>
            <div className="wg-settings-danger-title">Удалить группу</div>
            <div className="wg-settings-danger-hint">Действие необратимо — вся информация будет удалена</div>
          </div>
          <button type="button" className="wg-settings-danger-btn">Удалить</button>
        </div>
      </section>

      <div className="wg-settings-actions">
        <button
          type="button"
          className="wg-modal-btn secondary"
          onClick={() => setActiveTab('chat')}
        >
          Отмена
        </button>
        <button type="button" className="wg-modal-btn primary">
          Сохранить настройки
        </button>
      </div>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'chat':      return renderChat();
      case 'files':     return renderFiles();
      case 'projects':  return renderProjects();
      case 'warehouse': return renderWarehouse();
      case 'products':  return renderProducts();
      case 'favorites': return renderFavorites();
      case 'tools':     return renderTools();
      case 'plan':      return renderPlan();
      case 'settings':  return renderSettings();
      default:
        return (
          <>
            <h3>{activeTabLabel}</h3>
            <p className="wg-placeholder">
              {activeGroup
                ? `Раздел «${activeTabLabel}» группы «${activeGroup.name}»`
                : 'Выберите рабочую группу слева'}
            </p>
            <p className="wg-placeholder-hint">
              Здесь будет содержимое раздела (заглушка).
            </p>
          </>
        );
    }
  };

  return (
    <div className="wg-page">
      <div className="main-container wg-layout">
        <aside className="wg-sidebar">
          <div className="wg-sidebar-header">
            <h2 className="wg-title">Рабочие группы</h2>
            <button type="button" className="wg-add-btn" onClick={handleCreate}
              title="Создать новую группу" aria-label="Создать новую группу">+</button>
          </div>

          <div className="wg-search-wrapper">
            <input type="text" placeholder="Поиск групп..."
              value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>

          <ul className="wg-list">
            {filteredGroups.length === 0 && (
              <li className="wg-empty">Ничего не найдено</li>
            )}
            {filteredGroups.map((group) => {
              const statusSlug = STATUS_CLASS[group.status] || 'default';
              const groupKey = `group-${group.id}`;
              const isMenuOpen = openMenuKey === groupKey;
              return (
                <li key={group.id}
                  className={`wg-item ${group.id === selectedGroupId ? 'active' : ''}`}
                  onClick={() => setSelectedGroupId(group.id)}>
                  <div className="wg-item-avatar">
                    {group.avatar ? (
                      <img src={group.avatar} alt={group.name} />
                    ) : (
                      <span>{group.name.charAt(0)}</span>
                    )}
                  </div>
                  <div className="wg-item-body">
                    <div className="wg-item-name">{group.name}</div>
                    <div className="wg-item-meta">
                      <span className={`wg-status wg-status-${statusSlug}`}>{group.status}</span>
                    </div>
                  </div>
                  <div className={`wg-item-menu ${isMenuOpen ? 'open' : ''}`}>
                    <button type="button" className="wg-menu-btn"
                      onClick={(e) => toggleMenu(e, groupKey)}
                      aria-label="Действия с группой" title="Действия">⋯</button>
                    {isMenuOpen && (
                      <div className="wg-dropdown" onClick={(e) => e.stopPropagation()}>
                        <button type="button" className="wg-dropdown-item" onClick={(e) => handleMenuAction(e, 'open', group)}>Открыть</button>
                        <button type="button" className="wg-dropdown-item" onClick={(e) => handleMenuAction(e, 'edit', group)}>Редактировать</button>
                        <button type="button" className="wg-dropdown-item" onClick={(e) => handleMenuAction(e, 'invite', group)}>Пригласить</button>
                        <div className="wg-dropdown-divider" />
                        <button type="button" className="wg-dropdown-item danger" onClick={(e) => handleMenuAction(e, 'leave', group)}>Покинуть группу</button>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </aside>

        <section className="wg-main">
          <div className="wg-tabs-row">
            <div className="wg-tabs">
              {tabs.map((tab) => (
                <button key={tab.id} type="button"
                  className={`wg-tab ${activeTab === tab.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}>
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="wg-tabs-search">
              <input
                type="text"
                placeholder="Поиск..."
                value={tabSearch}
                onChange={(e) => setTabSearch(e.target.value)}
              />
            </div>

            <button
              type="button"
              className={`wg-tabs-settings ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={handleOpenGroupSettings}
              title="Настройки рабочей группы"
            >
              Настройки рабочей группы
            </button>
          </div>

          <div className="wg-tab-content">
            {renderTabContent()}
          </div>
        </section>
      </div>

      {/* Модалка "Создать комнату" */}
      {isRoomModalOpen && (
        <div className="wg-modal-overlay" onClick={(e) => e.target === e.currentTarget && closeRoomModal()}>
          <div className="wg-modal-window">
            <button type="button" className="wg-modal-close" onClick={closeRoomModal} aria-label="Закрыть">×</button>
            <h2 className="wg-modal-title">Создать комнату</h2>
            <form className="wg-modal-form" onSubmit={handleCreateRoom}>
              <div className="wg-modal-field">
                <label htmlFor="roomName">Название комнаты</label>
                <input id="roomName" type="text" value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                  placeholder="Например: Проект «Кухня»" autoFocus />
              </div>

              <div className="wg-modal-field">
                <label>Участники комнаты</label>
                <ul className="wg-modal-members">
                  {MOCK_MEMBERS.map((m) => {
                    const checked = roomMembers.includes(m.id);
                    return (
                      <li key={m.id}
                        className={`wg-modal-member ${checked ? 'checked' : ''}`}
                        onClick={() => toggleRoomMember(m.id)}>
                        <input type="checkbox" checked={checked}
                          onChange={() => toggleRoomMember(m.id)}
                          onClick={(e) => e.stopPropagation()} />
                        <div className="wg-member-avatar">
                          {m.name.charAt(0)}
                          {m.online && <span className="wg-member-online" />}
                        </div>
                        <div className="wg-member-info">
                          <div className="wg-member-name">{m.name}</div>
                          <div className="wg-member-role">{m.role}</div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {roomError && <div className="wg-modal-error">{roomError}</div>}

              <div className="wg-modal-actions">
                <button type="button" className="wg-modal-btn secondary" onClick={closeRoomModal}>Отмена</button>
                <button type="submit" className="wg-modal-btn primary">Создать</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkingGroups;