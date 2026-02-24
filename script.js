// script.js
document.addEventListener('DOMContentLoaded', function() {
    // DOM elements
    const messagesContainer = document.getElementById('messagesContainer');
    const userInput = document.getElementById('userInput');
    const sendButton = document.getElementById('sendButton');
    const newChatBtn = document.getElementById('newChatBtn');
    const chatHistory = document.getElementById('chatHistory');

    // App state
    let currentChatId = Date.now();
    let chats = JSON.parse(localStorage.getItem('deepseek_chats_en')) || [];
    let currentMessages = [];

    // Load chats from localStorage
    function loadChats() {
        chatHistory.innerHTML = '';
        chats.forEach(chat => {
            const div = document.createElement('div');
            div.className = `history-item ${chat.id === currentChatId ? 'active' : ''}`;
            div.textContent = chat.title || 'New Chat';
            div.dataset.id = chat.id;
            div.addEventListener('click', () => switchChat(chat.id));
            chatHistory.appendChild(div);
        });
    }

    // Switch between chats
    function switchChat(chatId) {
        currentChatId = chatId;
        const chat = chats.find(c => c.id === chatId);
        if (chat) {
            currentMessages = chat.messages || [];
            renderMessages();
        }
        loadChats(); // update active state
    }

    // Save chats to localStorage
    function saveChats() {
        localStorage.setItem('deepseek_chats_en', JSON.stringify(chats));
        loadChats();
    }

    // Add message to current chat
    function addMessageToCurrent(role, content) {
        const message = { role, content, timestamp: Date.now() };
        currentMessages.push(message);

        // Update or create chat
        let chat = chats.find(c => c.id === currentChatId);
        if (!chat) {
            chat = {
                id: currentChatId,
                title: content.slice(0, 30) + '...',
                messages: []
            };
            chats.push(chat);
        }
        chat.messages = currentMessages;
        // Update title if first user message
        if (role === 'user' && chat.messages.filter(m => m.role === 'user').length === 1) {
            chat.title = content.slice(0, 30) + '...';
        }
        saveChats();
    }

    // Render messages
    function renderMessages() {
        messagesContainer.innerHTML = '';
        currentMessages.forEach(msg => {
            const div = document.createElement('div');
            div.className = `message ${msg.role}`;
            div.innerHTML = `
                <div class="avatar">
                    <i class="fas fa-${msg.role === 'user' ? 'user' : 'robot'}"></i>
                </div>
                <div class="message-content">
                    <p>${msg.content.replace(/\n/g, '<br>')}</p>
                </div>
            `;
            messagesContainer.appendChild(div);
        });
        // Scroll to bottom
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    // Send message
    function sendMessage() {
        const text = userInput.value.trim();
        if (text === '') return;

        // Disable button temporarily
        sendButton.disabled = true;

        // Add user message
        addMessageToCurrent('user', text);
        renderMessages();

        // Clear input
        userInput.value = '';
        userInput.style.height = 'auto';

        // Simulate typing delay
        setTimeout(() => {
            // Add fixed reply
            addMessageToCurrent('assistant', 'deepseek is sick');
            renderMessages();
            sendButton.disabled = false;
        }, 600);
    }

    // Start new chat
    function newChat() {
        currentChatId = Date.now();
        currentMessages = [];
        // Add welcome message
        const welcomeMsg = {
            role: 'assistant',
            content: "Hi! I'm DeepSeek, but I'm a bit sick. Ask me anything and I'll reply: deepseek is sick 😷"
        };
        currentMessages.push(welcomeMsg);

        const chat = {
            id: currentChatId,
            title: 'New Chat',
            messages: currentMessages
        };
        chats.push(chat);
        saveChats();
        renderMessages();
    }

    // Event listeners
    sendButton.addEventListener('click', sendMessage);

    userInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    userInput.addEventListener('input', function() {
        this.style.height = 'auto';
        this.style.height = (this.scrollHeight) + 'px';
    });

    newChatBtn.addEventListener('click', newChat);

    // Initial load
    if (chats.length === 0) {
        newChat(); // Create first chat
    } else {
        // Assume last chat is active
        currentChatId = chats[chats.length - 1].id;
        const chat = chats.find(c => c.id === currentChatId);
        if (chat) {
            currentMessages = chat.messages;
            renderMessages();
        }
        loadChats();
    }

    // Enable send button by default
    sendButton.disabled = false;
});