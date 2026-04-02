class ChatApp {
    constructor() {
        this.currentChatId = null;
        this.currentUser = {
            name: 'My Profile',
            status: 'Online',
            avatar: 'https://picsum.photos/seed/user1/40/40.jpg'
        };
        this.chats = [];
        this.messages = {};
        this.settings = {
            theme: 'light',
            notifications: true,
            userName: 'My Profile',
            userStatus: 'Online'
        };
        
        this.init();
    }
    
    init() {
        this.loadFromLocalStorage();
        this.setupEventListeners();
        this.renderChatList();
        this.applySettings();
        
        // Bersihkan semua sample chat
        this.clearAllSampleChats();
    }
    
    // Local Storage Methods
    saveToLocalStorage() {
        localStorage.setItem('chatApp_chats', JSON.stringify(this.chats));
        localStorage.setItem('chatApp_messages', JSON.stringify(this.messages));
        localStorage.setItem('chatApp_settings', JSON.stringify(this.settings));
        localStorage.setItem('chatApp_currentUser', JSON.stringify(this.currentUser));
    }
    
    loadFromLocalStorage() {
        const savedChats = localStorage.getItem('chatApp_chats');
        const savedMessages = localStorage.getItem('chatApp_messages');
        const savedSettings = localStorage.getItem('chatApp_settings');
        const savedCurrentUser = localStorage.getItem('chatApp_currentUser');
        
        if (savedChats) this.chats = JSON.parse(savedChats);
        if (savedMessages) this.messages = JSON.parse(savedMessages);
        if (savedSettings) this.settings = JSON.parse(savedSettings);
        if (savedCurrentUser) this.currentUser = JSON.parse(savedCurrentUser);
    }
    
    // Hapus chat tertentu
    deleteChat(chatId) {
        // Hapus dari daftar chats
        this.chats = this.chats.filter(chat => chat.id !== chatId);
        
        // Hapus messages yang terkait
        delete this.messages[chatId];
        
        // Jika yang dihapus adalah chat yang sedang aktif
        if (this.currentChatId === chatId) {
            this.closeChat();
        }
        
        // Simpan perubahan
        this.saveToLocalStorage();
        this.renderChatList();
        
        this.showToast('Chat berhasil dihapus');
    }
    
    // Hapus Ahmad Rizki dari system
    deleteAhmadRizki() {
        const ahmadChat = this.chats.find(chat => 
            chat.name.toLowerCase().includes('ahmad') && 
            chat.name.toLowerCase().includes('rizki')
        );
        
        if (ahmadChat) {
            this.deleteChat(ahmadChat.id);
        } else {
            // Coba hapus berdasarkan ID yang mungkin
            if (this.messages['chat1']) {
                delete this.messages['chat1'];
                this.chats = this.chats.filter(chat => chat.id !== 'chat1');
                this.saveToLocalStorage();
                this.renderChatList();
                this.showToast('Ahmad Rizki telah dihapus dari system');
            } else {
                this.showToast('Ahmad Rizki tidak ditemukan');
            }
        }
    }
    
    // Bersihkan semua sample chat
    clearAllSampleChats() {
        // Hapus semua chat yang ada
        this.chats = [];
        this.messages = {};
        this.currentChatId = null;
        
        // Kosongkan localStorage
        localStorage.removeItem('chatApp_chats');
        localStorage.removeItem('chatApp_messages');
        
        // Reset UI
        this.renderChatList();
        this.closeChat();
        
        // Tampilkan pesan sukses
        this.showToast('Semua sample chat telah dibersihkan');
        
        console.log('All sample chats cleared');
    }
    
    // Event Listeners
    setupEventListeners() {
        // Chat selection
        document.getElementById('chatList').addEventListener('click', (e) => {
            const chatItem = e.target.closest('.chat-item');
            if (chatItem) {
                const chatId = chatItem.dataset.chatId;
                this.openChat(chatId);
            }
        });
        
        // Send message
        document.getElementById('sendBtn').addEventListener('click', () => this.sendMessage());
        document.getElementById('messageInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
        
        // Emoji button
        document.getElementById('emojiBtn').addEventListener('click', () => this.toggleEmojiPicker());
        
        // Attachment button
        document.getElementById('attachBtn').addEventListener('click', () => this.handleAttachment());
        
        // More options dropdown
        document.getElementById('moreOptionsBtn').addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleDropdown();
        });
        
        // Dropdown items
        document.getElementById('viewContactBtn').addEventListener('click', () => {
            this.viewContact();
            this.closeDropdown();
        });
        
        document.getElementById('deleteChatBtn').addEventListener('click', () => {
            this.deleteCurrentChat();
            this.closeDropdown();
        });
        
        document.getElementById('deleteContactBtn').addEventListener('click', () => {
            this.deleteCurrentContact();
            this.closeDropdown();
        });
        
        // Contact modal
        document.getElementById('closeViewContactModal').addEventListener('click', () => {
            this.closeModal('viewContactModal');
        });
        
        document.getElementById('sendMessageBtn').addEventListener('click', () => {
            this.closeModal('viewContactModal');
            document.getElementById('messageInput').focus();
        });
        
        document.getElementById('editContactBtn').addEventListener('click', () => {
            this.editCurrentContact();
        });
        
        // New chat
        document.getElementById('newChatBtn').addEventListener('click', () => {
            this.openModal('newChatModal');
        });
        
        document.getElementById('createNewChat').addEventListener('click', () => this.createNewChat());
        document.getElementById('cancelNewChat').addEventListener('click', () => {
            this.closeModal('newChatModal');
        });
        
        // Settings
        document.getElementById('settingsBtn').addEventListener('click', () => {
            this.openModal('settingsModal');
            this.loadSettingsToModal();
        });
        
        document.getElementById('saveSettings').addEventListener('click', () => this.saveSettings());
        document.getElementById('cancelSettings').addEventListener('click', () => {
            this.closeModal('settingsModal');
        });
        
        // Clear all chats
        document.getElementById('clearAllChats').addEventListener('click', () => {
            if (confirm('Apakah Anda yakin ingin menghapus SEMUA chat? Tindakan ini tidak dapat dibatalkan.')) {
                this.clearAllSampleChats();
                this.closeModal('settingsModal');
            }
        });
        
        // Modal close buttons
        document.querySelectorAll('.close-modal').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                this.closeModal(modal.id);
            });
        });
        
        // Search
        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.searchChats(e.target.value);
        });
        
        // Mobile back button
        document.getElementById('backBtn').addEventListener('click', () => {
            this.closeChat();
        });
        
        // Message input auto-resize
        document.getElementById('messageInput').addEventListener('input', (e) => {
            this.updateSendButton(e.target.value);
        });
        
        // Modal backdrop click
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal(modal.id);
                }
            });
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'n') {
                e.preventDefault();
                this.openModal('newChatModal');
            }
            if (e.ctrlKey && e.key === ',') {
                e.preventDefault();
                this.openModal('settingsModal');
                this.loadSettingsToModal();
            }
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });
    }
    
    // Chat Methods
    openChat(chatId) {
        this.currentChatId = chatId;
        const chat = this.chats.find(c => c.id === chatId);
        
        if (!chat) return;
        
        // Update active state
        document.querySelectorAll('.chat-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-chat-id="${chatId}"]`).classList.add('active');
        
        // Clear unread count
        chat.unread = 0;
        
        // Update header
        document.getElementById('contactName').textContent = chat.name;
        document.getElementById('lastSeen').textContent = chat.lastSeen;
        
        // Update contact avatar
        const contactImg = document.querySelector('.contact-img');
        if (contactImg) {
            contactImg.src = chat.avatar;
            contactImg.alt = chat.name;
        }
        
        // Update contact status
        const contactStatus = document.getElementById('contactStatus');
        if (contactStatus) {
            // Set status based on lastSeen text
            if (chat.lastSeen.toLowerCase().includes('online')) {
                contactStatus.className = 'contact-status online';
            } else if (chat.lastSeen.toLowerCase().includes('menit')) {
                contactStatus.className = 'contact-status away';
            } else {
                contactStatus.className = 'contact-status offline';
            }
        }
        
        // Load messages
        this.loadMessages(chatId);
        
        // Mobile: hide sidebar, show chat
        if (window.innerWidth <= 768) {
            document.getElementById('sidebar').classList.remove('active');
        }
        
        this.saveToLocalStorage();
    }
    
    closeChat() {
        this.currentChatId = null;
        document.getElementById('chatMessages').innerHTML = `
            <div class="empty-state">
                <i class="fas fa-comments"></i>
                <h3 style="color: white; margin-bottom: 10px;">Selamat Datang di Chat App</h3>
                <p style="color: white;">Pilih chat dari daftar atau buat chat baru untuk memulai percakapan</p>
            </div>
        `;
        
        document.getElementById('contactName').textContent = 'Pilih Chat';
        document.getElementById('lastSeen').textContent = 'Pilih chat untuk memulai percakapan';
        
        // Mobile: show sidebar
        if (window.innerWidth <= 768) {
            document.getElementById('sidebar').classList.add('active');
        }
    }
    
    loadMessages(chatId) {
        const messages = this.messages[chatId] || [];
        const messagesContainer = document.getElementById('chatMessages');
        
        messagesContainer.innerHTML = '';
        
        messages.forEach(message => {
            this.addMessageToDOM(message);
        });
        
        // Scroll to bottom
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
    
    sendMessage() {
        const input = document.getElementById('messageInput');
        const text = input.value.trim();
        
        // Validasi
        if (!text) {
            this.showToast('Pesan tidak boleh kosong');
            return;
        }
        
        if (!this.currentChatId) {
            this.showToast('Pilih chat terlebih dahulu');
            return;
        }
        
        // Buat objek pesan
        const message = {
            id: 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
            text: text,
            sent: true,
            time: this.getCurrentTime(),
            timestamp: Date.now(),
            status: 'sent' // sent, delivered, read
        };
        
        // Tambahkan ke storage
        if (!this.messages[this.currentChatId]) {
            this.messages[this.currentChatId] = [];
        }
        this.messages[this.currentChatId].push(message);
        
        // Update info chat terakhir
        const chat = this.chats.find(c => c.id === this.currentChatId);
        if (chat) {
            chat.lastMessage = text;
            chat.time = message.time;
            chat.lastMessageTimestamp = message.timestamp;
        }
        
        // Tambahkan ke DOM
        this.addMessageToDOM(message);
        
        // Clear input dan update button
        input.value = '';
        this.updateSendButton('');
        
        // Scroll ke bawah
        this.scrollToBottom();
        
        // Save ke localStorage
        this.saveToLocalStorage();
        
        // Update chat list
        this.renderChatList();
        
        // Simulasi balasan setelah 1-3 detik
        const replyDelay = Math.random() * 2000 + 1000; // 1-3 detik
        setTimeout(() => this.simulateReply(), replyDelay);
        
        // Tampilkan indikator typing
        this.showTypingIndicator();
        
        console.log('Message sent:', message);
    }
    
    // Fungsi tambahan untuk chat
    scrollToBottom() {
        const messagesContainer = document.getElementById('chatMessages');
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
    
    showTypingIndicator() {
        if (!this.currentChatId) return;
        
        const chat = this.chats.find(c => c.id === this.currentChatId);
        if (chat) {
            // Update last seen ke "typing..."
            const lastSeenElement = document.getElementById('lastSeen');
            if (lastSeenElement) {
                lastSeenElement.textContent = 'Sedang mengetik...';
                lastSeenElement.style.color = '#00a884';
            }
            
            // Reset setelah 3 detik
            setTimeout(() => {
                if (lastSeenElement) {
                    lastSeenElement.textContent = chat.lastSeen;
                    lastSeenElement.style.color = '';
                }
            }, 3000);
        }
    }
    
    addMessageToDOM(message) {
        const messagesContainer = document.getElementById('chatMessages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${message.sent ? 'sent' : 'received'} fade-in`;
        messageDiv.dataset.messageId = message.id;
        
        // Status indicators untuk pesan terkirim
        let statusIndicator = '';
        if (message.sent) {
            const statusIcon = message.status === 'read' ? '✓✓' : 
                              message.status === 'delivered' ? '✓✓' : '✓';
            const statusColor = message.status === 'read' ? '#00a884' : '#8696a0';
            statusIndicator = `<span class="message-status" style="color: ${statusColor}">${statusIcon}</span>`;
        }
        
        // Edited indicator
        const editedIndicator = message.edited ? '<span class="edited-text">(diedit)</span>' : '';
        
        messageDiv.innerHTML = `
            <div class="message-content">${this.escapeHtml(message.text)}</div>
            <div class="message-time">${message.time} ${statusIndicator} ${editedIndicator}</div>
        `;
        
        // Add context menu untuk pesan yang dikirim
        if (message.sent) {
            messageDiv.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                this.showMessageContextMenu(e, message.id);
            });
        }
        
        messagesContainer.appendChild(messageDiv);
    }
    
    showMessageContextMenu(event, messageId) {
        // Hapus menu yang sudah ada
        const existingMenu = document.querySelector('.context-menu');
        if (existingMenu) {
            existingMenu.remove();
        }
        
        // Buat context menu
        const menu = document.createElement('div');
        menu.className = 'context-menu';
        menu.style.position = 'absolute';
        menu.style.left = event.pageX + 'px';
        menu.style.top = event.pageY + 'px';
        menu.style.background = '#ffffff';
        menu.style.border = '1px solid #e9edef';
        menu.style.borderRadius = '8px';
        menu.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
        menu.style.zIndex = '1000';
        
        menu.innerHTML = `
            <div class="context-menu-item" data-action="edit">✏️ Edit</div>
            <div class="context-menu-item" data-action="delete">🗑️ Hapus Pesan</div>
            <div class="context-menu-item" data-action="copy">📋 Salin</div>
            <div class="context-menu-item" data-action="delete-chat">❌ Hapus Chat</div>
        `;
        
        document.body.appendChild(menu);
        
        // Event listeners
        menu.addEventListener('click', (e) => {
            const action = e.target.dataset.action;
            this.handleMessageAction(messageId, action);
            menu.remove();
        });
        
        // Close menu saat klik di luar
        setTimeout(() => {
            document.addEventListener('click', () => menu.remove(), { once: true });
        }, 100);
    }
    
    handleMessageAction(messageId, action) {
        switch (action) {
            case 'edit':
                const newText = prompt('Edit pesan:');
                if (newText && newText.trim()) {
                    this.editMessage(messageId, newText.trim());
                }
                break;
            case 'delete':
                if (confirm('Hapus pesan ini?')) {
                    this.deleteMessage(messageId);
                }
                break;
            case 'delete-chat':
                if (confirm('Hapus seluruh chat? Ini akan menghapus semua pesan.')) {
                    this.deleteChat(this.currentChatId);
                }
                break;
            case 'copy':
                const message = this.messages[this.currentChatId].find(m => m.id === messageId);
                if (message) {
                    navigator.clipboard.writeText(message.text);
                    this.showToast('Pesan disalin');
                }
                break;
        }
    }
    
    simulateReply() {
        if (!this.currentChatId) return;
        
        const replies = [
            'Baik, saya mengerti',
            'Terima kasih informasinya',
            'Saya setuju dengan itu',
            'Bisa tolong jelaskan lebih detail?',
            'Oke, tidak masalah',
            'Saya akan cek dulu',
            'Bagus sekali!',
            'Kapan kita bisa bertemu?'
        ];
        
        const randomReply = replies[Math.floor(Math.random() * replies.length)];
        
        const message = {
            id: 'msg_' + Date.now(),
            text: randomReply,
            sent: false,
            time: this.getCurrentTime()
        };
        
        if (!this.messages[this.currentChatId]) {
            this.messages[this.currentChatId] = [];
        }
        this.messages[this.currentChatId].push(message);
        
        const chat = this.chats.find(c => c.id === this.currentChatId);
        if (chat) {
            chat.lastMessage = randomReply;
            chat.time = message.time;
            
            // If chat is not active, increment unread
            if (document.hidden || !this.currentChatId) {
                chat.unread = (chat.unread || 0) + 1;
            }
        }
        
        this.addMessageToDOM(message);
        this.saveToLocalStorage();
        this.renderChatList();
        
        // Show notification if enabled
        if (this.settings.notifications) {
            this.showNotification(chat.name, randomReply);
        }
    }
    
    // Chat List Methods
    renderChatList() {
        const chatList = document.getElementById('chatList');
        chatList.innerHTML = '';
        
        this.chats.forEach(chat => {
            const chatItem = document.createElement('div');
            chatItem.className = 'chat-item';
            chatItem.dataset.chatId = chat.id;
            
            chatItem.innerHTML = `
                <img src="${chat.avatar}" alt="${chat.name}">
                <div class="chat-info">
                    <div class="chat-details">
                        <h4>${this.escapeHtml(chat.name)}</h4>
                        <p>${this.escapeHtml(chat.lastMessage)}</p>
                    </div>
                    <div class="chat-meta">
                        <span class="chat-time">${chat.time}</span>
                        ${chat.unread > 0 ? `<span class="unread-count">${chat.unread}</span>` : ''}
                    </div>
                </div>
            `;
            
            chatList.appendChild(chatItem);
        });
    }
    
    searchChats(query) {
        const chatItems = document.querySelectorAll('.chat-item');
        const searchTerm = query.toLowerCase();
        
        chatItems.forEach(item => {
            const name = item.querySelector('h4').textContent.toLowerCase();
            const message = item.querySelector('p').textContent.toLowerCase();
            
            if (name.includes(searchTerm) || message.includes(searchTerm)) {
                item.style.display = 'flex';
            } else {
                item.style.display = 'none';
            }
        });
    }
    
    // New Chat Methods
    createNewChat() {
        const name = document.getElementById('newContactName').value.trim();
        const phone = document.getElementById('newContactPhone').value.trim();
        const initialMessage = document.getElementById('newContactMessage').value.trim();
        
        if (!name) {
            this.showToast('Nama kontak harus diisi');
            return;
        }
        
        const chatId = 'chat_' + Date.now();
        const newChat = {
            id: chatId,
            name: name,
            avatar: `https://picsum.photos/seed/${name}/48/48.jpg`,
            lastMessage: initialMessage || 'Mulai percakapan',
            time: this.getCurrentTime(),
            unread: 0,
            phone: phone,
            lastSeen: 'Online'
        };
        
        this.chats.unshift(newChat);
        
        if (initialMessage) {
            this.messages[chatId] = [{
                id: 'msg_' + Date.now(),
                text: initialMessage,
                sent: true,
                time: this.getCurrentTime()
            }];
        } else {
            this.messages[chatId] = [];
        }
        
        this.saveToLocalStorage();
        this.renderChatList();
        this.openChat(chatId);
        this.closeModal('newChatModal');
        
        // Clear form
        document.getElementById('newContactName').value = '';
        document.getElementById('newContactPhone').value = '';
        document.getElementById('newContactMessage').value = '';
        
        this.showToast(`Chat dengan ${name} berhasil dibuat`);
    }
    
    // Settings Methods
    loadSettingsToModal() {
        document.getElementById('userName').value = this.settings.userName;
        document.getElementById('userStatus').value = this.settings.userStatus;
        document.getElementById('theme').value = this.settings.theme;
        document.getElementById('notifications').checked = this.settings.notifications;
    }
    
    saveSettings() {
        const userName = document.getElementById('userName').value.trim();
        const userStatus = document.getElementById('userStatus').value.trim();
        const theme = document.getElementById('theme').value;
        const notifications = document.getElementById('notifications').checked;
        
        if (!userName) {
            this.showToast('Nama tidak boleh kosong');
            return;
        }
        
        this.settings.userName = userName;
        this.settings.userStatus = userStatus;
        this.settings.theme = theme;
        this.settings.notifications = notifications;
        
        this.currentUser.name = userName;
        this.currentUser.status = userStatus;
        
        // Update UI
        document.querySelector('.user-info h3').textContent = userName;
        document.querySelector('.status-text').textContent = userStatus;
        
        // Update status indicator
        const statusIndicator = document.querySelector('.status-indicator');
        if (statusIndicator) {
            statusIndicator.className = 'status-indicator online'; // Default to online
        }
        
        this.applySettings();
        this.saveToLocalStorage();
        this.closeModal('settingsModal');
        this.showToast('Pengaturan berhasil disimpan');
    }
    
    applySettings() {
        // Apply theme
        if (this.settings.theme === 'dark') {
            document.body.classList.add('dark-theme');
        } else {
            document.body.classList.remove('dark-theme');
        }
        
        // Request notification permission if enabled
        if (this.settings.notifications && 'Notification' in window) {
            Notification.requestPermission();
        }
    }
    
    // Modal Methods
    openModal(modalId) {
        document.getElementById(modalId).classList.add('active');
    }
    
    closeModal(modalId) {
        document.getElementById(modalId).classList.remove('active');
    }
    
    closeAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.remove('active');
        });
    }
    
    // Utility Methods
    getCurrentTime() {
        const now = new Date();
        return now.toLocaleTimeString('id-ID', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
    }
    
    updateSendButton(text) {
        const sendBtn = document.getElementById('sendBtn');
        sendBtn.disabled = !text.trim();
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    showToast(message) {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
    
    showNotification(title, body) {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(title, {
                body: body,
                icon: 'https://picsum.photos/seed/notification/48/48.jpg',
                badge: 'https://picsum.photos/seed/badge/48/48.jpg'
            });
        }
    }
    
    // Fungsi tambahan untuk chat features
    toggleEmojiPicker() {
        // Emoji sederhana - bisa dikembangkan dengan emoji picker library
        const emojis = ['😀', '😂', '❤️', '👍', '🎉', '🔥', '💯', '😊', '🤔', '👏'];
        const emoji = emojis[Math.floor(Math.random() * emojis.length)];
        
        const input = document.getElementById('messageInput');
        input.value += emoji;
        input.focus();
        
        this.showToast(`Emoji ${emoji} ditambahkan`);
    }
    
    handleAttachment() {
        // Simulasi attachment - dalam implementasi nyata bisa menggunakan file input
        const attachmentTypes = ['📷 Gambar', '📄 Dokumen', '🎵 Audio', '📹 Video'];
        const type = attachmentTypes[Math.floor(Math.random() * attachmentTypes.length)];
        
        this.showToast(`${type} akan segera tersedia`);
        
        // Simulasi pengiriman attachment
        setTimeout(() => {
            const message = {
                id: 'msg_' + Date.now() + '_attachment',
                text: `📎 ${type} terlampir`,
                sent: true,
                time: this.getCurrentTime(),
                timestamp: Date.now(),
                status: 'sent',
                type: 'attachment'
            };
            
            if (this.currentChatId && this.messages[this.currentChatId]) {
                this.messages[this.currentChatId].push(message);
                this.addMessageToDOM(message);
                this.scrollToBottom();
                this.saveToLocalStorage();
            }
        }, 1000);
    }
    
    // Fungsi untuk mengirim pesan dengan format
    sendFormattedMessage(text, type = 'text') {
        if (!this.currentChatId) {
            this.showToast('Pilih chat terlebih dahulu');
            return;
        }
        
        const message = {
            id: 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
            text: text,
            sent: true,
            time: this.getCurrentTime(),
            timestamp: Date.now(),
            status: 'sent',
            type: type
        };
        
        if (!this.messages[this.currentChatId]) {
            this.messages[this.currentChatId] = [];
        }
        
        this.messages[this.currentChatId].push(message);
        this.addMessageToDOM(message);
        this.scrollToBottom();
        this.saveToLocalStorage();
        
        return message;
    }
    
    // Fungsi untuk delete message
    deleteMessage(messageId) {
        if (!this.currentChatId) return;
        
        const messages = this.messages[this.currentChatId];
        const messageIndex = messages.findIndex(m => m.id === messageId);
        
        if (messageIndex !== -1) {
            messages.splice(messageIndex, 1);
            this.saveToLocalStorage();
            this.loadMessages(this.currentChatId);
            this.showToast('Pesan dihapus');
        }
    }
    
    // Fungsi untuk edit message
    editMessage(messageId, newText) {
        if (!this.currentChatId) return;
        
        const messages = this.messages[this.currentChatId];
        const message = messages.find(m => m.id === messageId);
        
        if (message && message.sent) {
            message.text = newText;
            message.edited = true;
            message.time = this.getCurrentTime();
            this.saveToLocalStorage();
            this.loadMessages(this.currentChatId);
            this.showToast('Pesan diedit');
        }
    }
    
    // Dropdown Menu Functions
    toggleDropdown() {
        const dropdown = document.getElementById('moreOptionsDropdown');
        dropdown.classList.toggle('active');
    }
    
    closeDropdown() {
        const dropdown = document.getElementById('moreOptionsDropdown');
        dropdown.classList.remove('active');
    }
    
    // Contact Functions
    viewContact() {
        if (!this.currentChatId) {
            this.showToast('Pilih chat terlebih dahulu');
            return;
        }
        
        const chat = this.chats.find(c => c.id === this.currentChatId);
        if (!chat) return;
        
        // Update modal content
        document.getElementById('modalContactImg').src = chat.avatar;
        document.getElementById('modalContactName').textContent = chat.name;
        document.getElementById('modalContactPhone').textContent = chat.phone || 'Nomor telepon tidak tersedia';
        document.getElementById('modalContactLastSeen').textContent = chat.lastSeen;
        
        // Update status
        const statusElement = document.getElementById('modalContactStatus');
        if (chat.lastSeen.toLowerCase().includes('online')) {
            statusElement.className = 'contact-status-large online';
        } else if (chat.lastSeen.toLowerCase().includes('menit')) {
            statusElement.className = 'contact-status-large away';
        } else {
            statusElement.className = 'contact-status-large offline';
        }
        
        this.openModal('viewContactModal');
    }
    
    deleteCurrentChat() {
        if (!this.currentChatId) {
            this.showToast('Pilih chat terlebih dahulu');
            return;
        }
        
        if (confirm('Hapus chat ini? Semua pesan akan dihapus.')) {
            this.deleteChat(this.currentChatId);
        }
    }
    
    deleteCurrentContact() {
        if (!this.currentChatId) {
            this.showToast('Pilih chat terlebih dahulu');
            return;
        }
        
        const chat = this.chats.find(c => c.id === this.currentChatId);
        if (!chat) return;
        
        if (confirm(`Hapus kontak "${chat.name}"? Ini akan menghapus chat dan semua pesan.`)) {
            this.deleteChat(this.currentChatId);
            this.showToast(`Kontak "${chat.name}" telah dihapus`);
        }
    }
    
    editCurrentContact() {
        if (!this.currentChatId) {
            this.showToast('Pilih chat terlebih dahulu');
            return;
        }
        
        const chat = this.chats.find(c => c.id === this.currentChatId);
        if (!chat) return;
        
        const newName = prompt('Edit nama kontak:', chat.name);
        if (newName && newName.trim() && newName !== chat.name) {
            chat.name = newName.trim();
            this.saveToLocalStorage();
            this.renderChatList();
            this.openChat(this.currentChatId); // Refresh current chat
            this.closeModal('viewContactModal');
            this.showToast('Nama kontak diperbarui');
        }
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ChatApp();
});

// Handle responsive behavior
window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
        document.getElementById('sidebar').classList.remove('active');
    }
});

// Handle page visibility for notifications
document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
        // Clear notifications when page becomes visible
        document.title = 'Chat App - Messaging Platform';
    }
});

// Close dropdown when clicking outside
document.addEventListener('click', () => {
    const dropdown = document.getElementById('moreOptionsDropdown');
    if (dropdown.classList.contains('active')) {
        dropdown.classList.remove('active');
    }
});
