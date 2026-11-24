import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import '../Homepage/Homepage.css';
import './Chat.css';

// Иконки
import cartIcon from '../Homepage/icons/basket.png';
import favoriteIcon from '../Homepage/icons/favorite.png';
import ordersIcon from '../Homepage/icons/orders.png';
import chatIcon from '../Homepage/icons/chat.png';
import notificationsIcon from '../Homepage/icons/notifications.png';
import searchIcon from '../Homepage/icons/search.png';

// Демо-данные контактов и сообщений
const initialContacts = [
  { id: 1, name: 'Алексей Иванов', avatar: 'А', status: 'онлайн' },
  { id: 2, name: 'Мария Петрова', avatar: 'М', status: 'был(а) 10 мин назад' },
  { id: 3, name: 'Дмитрий Смирнов', avatar: 'Д', status: 'онлайн' },
  { id: 4, name: 'Елена Кузнецова', avatar: 'Е', status: 'был(а) 2 часа назад' },
  { id: 5, name: 'Техно-хаб поддержка', avatar: 'Т', status: 'обычно отвечает за 5 мин' },
];

const initialMessages = {
  1: [
    { from: 'other', text: 'Привет! Как дела?', time: '12:30' },
    { from: 'own', text: 'Привет! Всё отлично, работаю над новым проектом.', time: '12:32' },
    { from: 'other', text: 'Здорово! Расскажешь позже?', time: '12:35' },
  ],
  2: [
    { from: 'other', text: 'Доброе утро! Есть новости по заказу?', time: '09:15' },
    { from: 'own', text: 'Доброе! Да, всё готово, завтра отправлю.', time: '09:20' },
  ],
  3: [
    { from: 'other', text: 'Привет, нужно обсудить дизайн.', time: '14:00' },
    { from: 'own', text: 'Давай, я сейчас свободен.', time: '14:02' },
    { from: 'other', text: 'Отлично, тогда в 15:00 созвонимся?', time: '14:05' },
    { from: 'own', text: 'Договорились!', time: '14:06' },
  ],
  4: [
    { from: 'other', text: 'Здравствуйте! Подскажите, как оплатить?', time: '11:20' },
    { from: 'own', text: 'Здравствуйте! Можно через карту или по ссылке.', time: '11:22' },
  ],
  5: [
    { from: 'other', text: 'Здравствуйте! У меня проблема с входом.', time: '08:00' },
    { from: 'own', text: 'Здравствуйте! Попробуйте очистить кэш или сбросить пароль.', time: '08:05' },
    { from: 'other', text: 'Спасибо, помогло!', time: '08:10' },
  ],
};

const Chat = () => {
  // Состояния
  const [contacts] = useState(initialContacts);
  const [messages, setMessages] = useState(initialMessages);
  const [currentChatId, setCurrentChatId] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [inputMessage, setInputMessage] = useState('');
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 900);

  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  // Обработчик изменения размера окна
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 900);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Скролл к последнему сообщению
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, currentChatId]);

  // Фильтрация контактов
  const filteredContacts = contacts.filter(contact =>
    contact.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Получение сообщений для текущего чата
  const currentMessages = messages[currentChatId] || [];

  // Выбор чата
  const selectChat = (chatId) => {
    setCurrentChatId(chatId);
    if (isMobile) {
      document.querySelector('.chat-list-panel').style.display = 'none';
      document.querySelector('.chat-window').style.display = 'flex';
    }
  };

  // Отправка сообщения
  const sendMessage = (textOverride = null) => {
    const text = textOverride !== null ? textOverride : inputMessage.trim();
    if (!text) return;

    const now = new Date();
    const time = now.getHours().toString().padStart(2, '0') + ':' +
                 now.getMinutes().toString().padStart(2, '0');

    const newMessage = {
      from: 'own',
      text: text,
      time: time,
      read: true,
    };

    setMessages(prev => ({
      ...prev,
      [currentChatId]: [...(prev[currentChatId] || []), newMessage],
    }));

    setInputMessage('');

    // Имитация ответа
    simulateReply(currentChatId);
  };

  // Имитация ответа
  const simulateReply = (chatId) => {
    const replies = [
      'Отлично! Спасибо за информацию.',
      'Понял, сделаем.',
      'Хорошо, жду.',
      'Да, конечно!',
      'Согласен.',
      'Отправлю позже.',
      'Спасибо!',
      'Будет сделано.',
      'Ок, договорились.',
      'Принято.',
    ];
    const randomReply = replies[Math.floor(Math.random() * replies.length)];
    const now = new Date();
    const time = now.getHours().toString().padStart(2, '0') + ':' +
                 now.getMinutes().toString().padStart(2, '0');

    setTimeout(() => {
      setMessages(prev => {
        const chatMessages = prev[chatId] || [];
        return {
          ...prev,
          [chatId]: [
            ...chatMessages,
            {
              from: 'other',
              text: randomReply,
              time: time,
              read: false,
            },
          ],
        };
      });
    }, 1000 + Math.random() * 1500);
  };

  // Обработка прикрепления файла
  const handleFileAttach = (e) => {
    const files = e.target.files;
    if (files.length === 0) return;

    const fileNames = Array.from(files).map(f => f.name).join(', ');
    const messageText = `📎 Прикреплён файл: ${fileNames}`;
    sendMessage(messageText);
    e.target.value = '';
  };

  // Обработчики
  const handleSearchChange = (e) => setSearchQuery(e.target.value);
  const handleInputChange = (e) => setInputMessage(e.target.value);
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') sendMessage();
  };
  const togglePanel = () => setIsPanelOpen(!isPanelOpen);
  const closePanel = () => setIsPanelOpen(false);
  const handleBack = () => {
    document.querySelector('.chat-list-panel').style.display = 'flex';
    document.querySelector('.chat-window').style.display = 'none';
  };

  // Получение данных текущего контакта
  const currentContact = contacts.find(c => c.id === currentChatId);

  return (
    <div className="chat-page">
      {/* Панель фильтра (заглушка) */}
      <div className={`slide-panel ${isPanelOpen ? 'open' : ''}`}>
        <div className="panel-header">
          <span>Фильтры</span>
          <button className="close-panel" onClick={closePanel}>✕</button>
        </div>
        <div className="panel-content">
          <div className="filter-group">
            <label>Поиск по чатам</label>
            <input
              type="text"
              placeholder="Введите имя..."
              value={searchQuery}
              onChange={handleSearchChange}
              style={{ padding: '10px', borderRadius: '40px', border: '1px solid #cbdde9', width: '100%' }}
            />
          </div>
          <div className="panel-actions">
            <button className="apply-btn" onClick={closePanel}>Применить</button>
            <button className="reset-btn" onClick={() => { setSearchQuery(''); closePanel(); }}>Сбросить</button>
          </div>
        </div>
      </div>

      {/* Строка поиска (как на главной) */}
      <div className="sticky-search">
        <div className="main-container">
          <div className="action-bar">
            <button className="filter-btn" onClick={togglePanel}>Фильтр</button>
            <div className="search-wrapper">
              <input
                type="text"
                id="chatSearchInput"
                placeholder="Поиск контактов..."
                value={searchQuery}
                onChange={handleSearchChange}
              />
              <div className="category-chips">
                <button className="cat-chip active">Чаты</button>
              </div>
              <button id="searchBtn">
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
              <Link to="/chat" className="icon-btn" title="Сообщения">
                <img src={chatIcon} alt="Сообщения" />
              </Link>
              <button className="icon-btn" title="Уведомления">
                <img src={notificationsIcon} alt="Уведомления" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Основной контент чата */}
      <div className="chat-wrapper">
        {/* Список чатов */}
        <div className="chat-list-panel">
          <div className="chat-list-header">
            <h3>Чаты</h3>
            <button className="new-chat" title="Новый чат">✚</button>
          </div>
          <div className="chat-search">
            <input
              type="text"
              placeholder="Поиск контактов..."
              value={searchQuery}
              onChange={handleSearchChange}
            />
          </div>
          <div className="chat-list">
            {filteredContacts.length === 0 ? (
              <div style={{ padding: '20px', textAlign: 'center', color: '#6c757d' }}>
                Ничего не найдено
              </div>
            ) : (
              filteredContacts.map(contact => {
                const chatMessages = messages[contact.id] || [];
                const lastMsg = chatMessages.length > 0 ? chatMessages[chatMessages.length - 1].text : 'Нет сообщений';
                const lastTime = chatMessages.length > 0 ? chatMessages[chatMessages.length - 1].time : '';
                const unreadCount = chatMessages.filter(m => m.from === 'other' && !m.read).length;

                return (
                  <div
                    key={contact.id}
                    className={`chat-item ${currentChatId === contact.id ? 'active' : ''}`}
                    onClick={() => selectChat(contact.id)}
                  >
                    <div className="chat-avatar">{contact.avatar}</div>
                    <div className="chat-info">
                      <div className="chat-name">
                        {contact.name}
                        <span>{lastTime}</span>
                      </div>
                      <div className="chat-last-msg">{lastMsg}</div>
                    </div>
                    {unreadCount > 0 && (
                      <span className="chat-unread">{unreadCount}</span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Окно чата */}
        <div className="chat-window">
          <div className="chat-window-header">
            <button className="back-btn" onClick={handleBack}>←</button>
            <div className="contact-avatar">{currentContact?.avatar || '?'}</div>
            <span className="contact-name">{currentContact?.name || 'Выберите чат'}</span>
            <span className="contact-status">{currentContact?.status || ''}</span>
          </div>
          <div className="chat-messages">
            {currentMessages.length === 0 ? (
              <div style={{ textAlign: 'center', color: '#6c757d', padding: '40px 0' }}>
                Нет сообщений. Начните диалог!
              </div>
            ) : (
              currentMessages.map((msg, idx) => (
                <div key={idx} className={`message ${msg.from === 'own' ? 'own' : 'other'}`}>
                  {msg.text}
                  <span className="msg-time">{msg.time}</span>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>
          <div className="chat-input-area">
            <input
              type="text"
              placeholder="Введите сообщение..."
              value={inputMessage}
              onChange={handleInputChange}
              onKeyPress={handleKeyPress}
            />
            <button className="attach-btn" onClick={() => fileInputRef.current?.click()} title="Прикрепить файл">
              📎
            </button>
            <input
              type="file"
              ref={fileInputRef}
              style={{ display: 'none' }}
              multiple
              onChange={handleFileAttach}
            />
            <button type="button" onClick={() => sendMessage()}>Отправить</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;