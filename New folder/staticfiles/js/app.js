/**
 * ParkSpotShare - Main Application JavaScript
 * Handles theme, navigation, chatbot, and API interactions
 */

// ============================================
// Theme Management
// ============================================
const ThemeManager = {
    init() {
        this.themeToggle = document.getElementById('themeToggle');
        this.html = document.documentElement;
        
        // Check for saved theme preference or default to 'dark'
        const savedTheme = localStorage.getItem('theme') || 'dark';
        this.setTheme(savedTheme);
        
        this.themeToggle?.addEventListener('click', () => this.toggle());
    },
    
    setTheme(theme) {
        this.html.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        
        // Update icon
        const icon = this.themeToggle?.querySelector('i');
        if (icon) {
            icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        }
    },
    
    toggle() {
        const currentTheme = this.html.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        this.setTheme(newTheme);
    }
};

// ============================================
// Navigation Management
// ============================================
const Navigation = {
    init() {
        this.navbar = document.getElementById('navbar');
        this.mobileMenuBtn = document.getElementById('mobileMenuBtn');
        this.mobileNav = document.getElementById('mobileNav');
        
        // Scroll effect for navbar
        window.addEventListener('scroll', () => this.handleScroll());
        
        // Mobile menu toggle
        this.mobileMenuBtn?.addEventListener('click', () => this.toggleMobileMenu());
        
        // Close mobile menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!this.mobileMenuBtn?.contains(e.target) && !this.mobileNav?.contains(e.target)) {
                this.mobileNav?.classList.remove('active');
            }
        });
    },
    
    handleScroll() {
        if (window.scrollY > 50) {
            this.navbar?.classList.add('scrolled');
        } else {
            this.navbar?.classList.remove('scrolled');
        }
    },
    
    toggleMobileMenu() {
        this.mobileNav?.classList.toggle('active');
    }
};

// ============================================
// Chatbot Management
// ============================================
const Chatbot = {
    init() {
        this.container = document.getElementById('chatbotContainer');
        this.toggle = document.getElementById('chatbotToggle');
        this.window = document.getElementById('chatbotWindow');
        this.close = document.getElementById('chatbotClose');
        this.messages = document.getElementById('chatbotMessages');
        this.input = document.getElementById('chatInput');
        this.sendBtn = document.getElementById('chatSendBtn');
        this.suggestions = document.querySelectorAll('.suggestion-chip');
        
        this.sessionId = 'session_' + Date.now();
        this.isOpen = false;
        
        // Debug: Check if elements exist
        if (!this.container) console.error('Chatbot container not found');
        if (!this.toggle) console.error('Chatbot toggle not found');
        if (!this.window) console.error('Chatbot window not found');
        
        this.bindEvents();
        this.addWelcomeMessage();
    },
    
    bindEvents() {
        if (this.toggle) {
            this.toggle.addEventListener('click', (e) => {
                e.preventDefault();
                this.open();
            });
        }
        
        if (this.close) {
            this.close.addEventListener('click', (e) => {
                e.preventDefault();
                this.close();
            });
        }
        
        if (this.sendBtn) {
            this.sendBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.sendMessage();
            });
        }
        
        if (this.input) {
            this.input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.sendMessage();
                }
            });
        }
        
        // Suggestion chips
        this.suggestions.forEach(chip => {
            chip.addEventListener('click', (e) => {
                e.preventDefault();
                if (this.input) {
                    this.input.value = chip.textContent;
                    this.sendMessage();
                }
            });
        });
        
        // Close chat when clicking outside
        document.addEventListener('click', (e) => {
            if (this.isOpen && !this.window?.contains(e.target) && !this.toggle?.contains(e.target)) {
                this.close();
            }
        });
    },
    
    addWelcomeMessage() {
        if (this.messages && !this.messages.querySelector('.message')) {
            this.addMessage('Hi! I\'m ParkBot, your AI parking assistant. 🚗\n\nI can help you:\n• Find parking spots\n• Make bookings\n• Answer questions\n• And much more!\n\nHow can I help you today?', 'bot');
        }
    },
    
    open() {
        if (this.window) {
            this.window.classList.add('active');
            this.isOpen = true;
            if (this.input) this.input.focus();
        }
    },
    
    close() {
        if (this.window) {
            this.window.classList.remove('active');
            this.isOpen = false;
        }
    },
    
    async sendMessage() {
        const message = this.input?.value.trim();
        if (!message) return;
        
        // Add user message to UI
        this.addMessage(message, 'user');
        this.input.value = '';
        
        // Show typing indicator
        this.showTypingIndicator();
        
        try {
            // For now, use a simple bot response
            setTimeout(() => {
                this.hideTypingIndicator();
                const botResponse = this.generateBotResponse(message);
                this.addMessage(botResponse, 'bot');
            }, 1000);
            
            // TODO: Replace with actual API call when ready
            /*
            const response = await fetch('/api/chatbot/send/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${Auth.getToken()}`
                },
                body: JSON.stringify({
                    message: message,
                    session_id: this.sessionId
                })
            });
            
            const data = await response.json();
            this.hideTypingIndicator();
            this.addMessage(data.response, 'bot');
            */
            
        } catch (error) {
            this.hideTypingIndicator();
            this.addMessage('Sorry, I encountered an error. Please try again.', 'bot');
        }
    },
    
    generateBotResponse(message) {
        const responses = {
            'hello': 'Hello! Welcome to ParkSpotShare! How can I help you find the perfect parking spot today?',
            'parking': 'I can help you find parking spots! Try searching for a location or browse our available spaces.',
            'book': 'To book a parking spot, simply search for your desired location, select a spot, and follow the booking process.',
            'price': 'Parking prices vary by location and duration. You can see the exact price when you search for parking in your area.',
            'contact': 'You can reach our support team at support@parkspotshare.com or use the chat here!',
            'default': 'Thank you for your message! I\'m here to help you with parking. You can ask me about finding spots, booking, pricing, or any other questions about ParkSpotShare!'
        };
        
        const lowerMessage = message.toLowerCase();
        for (const [key, response] of Object.entries(responses)) {
            if (lowerMessage.includes(key)) {
                return response;
            }
        }
        return responses.default;
    },
    
    addMessage(text, type) {
        if (!this.messages) return;
        
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;
        
        // Convert line breaks to HTML and handle formatting
        const formattedText = text
            .replace(/\n/g, '<br>')
            .replace(/\•/g, '•')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        
        messageDiv.innerHTML = `
            <div class="message-content">
                <p>${formattedText}</p>
            </div>
            <span class="message-time">${this.getCurrentTime()}</span>
        `;
        
        this.messages.appendChild(messageDiv);
        this.scrollToBottom();
        
        // Add entrance animation
        setTimeout(() => {
            messageDiv.classList.add('message-enter');
        }, 10);
    },
    
    showTypingIndicator() {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message bot typing-indicator';
        typingDiv.innerHTML = `
            <div class="message-content">
                <div class="typing-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        `;
        typingDiv.id = 'typingIndicator';
        this.messages?.appendChild(typingDiv);
        this.scrollToBottom();
    },
    
    hideTypingIndicator() {
        const indicator = document.getElementById('typingIndicator');
        indicator?.remove();
    },
    
    scrollToBottom() {
        if (this.messages) {
            this.messages.scrollTop = this.messages.scrollHeight;
        }
    },
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },
    
    getCurrentTime() {
        return new Date().toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
    }
};

// ============================================
// Authentication Manager
// ============================================
const Auth = {
    init() {
        this.token = localStorage.getItem('access_token');
        this.user = JSON.parse(localStorage.getItem('user') || 'null');
        
        this.updateUI();
        this.bindEvents();
    },
    
    bindEvents() {
        // Logout button
        document.getElementById('logoutBtn')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.logout();
        });
    },
    
    getToken() {
        return localStorage.getItem('access_token');
    },
    
    isLoggedIn() {
        return !!this.getToken();
    },
    
    setAuth(data) {
        localStorage.setItem('access_token', data.access);
        localStorage.setItem('refresh_token', data.refresh);
        localStorage.setItem('user', JSON.stringify(data.user));
        this.token = data.access;
        this.user = data.user;
        this.updateUI();
    },
    
    logout() {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        this.token = null;
        this.user = null;
        this.updateUI();
        window.location.href = '/';
    },
    
    updateUI() {
        const authButtons = document.getElementById('authButtons');
        const userMenu = document.getElementById('userMenu');
        const userName = document.getElementById('userName');
        const userAvatar = document.getElementById('userAvatar');
        
        if (this.isLoggedIn() && this.user) {
            authButtons?.classList.add('hidden');
            userMenu?.classList.remove('hidden');
            if (userName) userName.textContent = this.user.first_name || this.user.username;
            if (userAvatar) userAvatar.src = this.user.profile_image || `https://api.dicebear.com/7.x/avataaars/svg?seed=${this.user.username}`;
        } else {
            authButtons?.classList.remove('hidden');
            userMenu?.classList.add('hidden');
        }
    }
};

// ============================================
// Toast Notifications
// ============================================
const Toast = {
    container: document.getElementById('toastContainer'),
    
    show(message, type = 'info', duration = 5000) {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = type === 'success' ? 'check-circle' :
                     type === 'error' ? 'exclamation-circle' :
                     type === 'warning' ? 'exclamation-triangle' : 'info-circle';
        
        toast.innerHTML = `
            <i class="fas fa-${icon}"></i>
            <span>${message}</span>
        `;
        
        this.container?.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.add('toast-out');
            setTimeout(() => toast.remove(), 300);
        }, duration);
    },
    
    success(message) { this.show(message, 'success'); },
    error(message) { this.show(message, 'error'); },
    warning(message) { this.show(message, 'warning'); },
    info(message) { this.show(message, 'info'); }
};

// ============================================
// Loading Overlay
// ============================================
const Loading = {
    overlay: document.getElementById('loadingOverlay'),
    
    show() {
        this.overlay?.classList.add('active');
    },
    
    hide() {
        this.overlay?.classList.remove('active');
    }
};

// ============================================
// GSAP Animations
// ============================================
const Animations = {
    init() {
        gsap.registerPlugin(ScrollTrigger);
        this.animateOnScroll();
        this.animateCounters();
    },
    
    animateOnScroll() {
        // Fade up animations
        gsap.utils.toArray('[data-animate="fade-up"]').forEach(element => {
            const delay = element.dataset.delay || 0;
            
            gsap.fromTo(element, 
                { opacity: 0, y: 30 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.6,
                    delay: parseFloat(delay),
                    scrollTrigger: {
                        trigger: element,
                        start: 'top 85%',
                        toggleActions: 'play none none none'
                    }
                }
            );
        });
        
        // Scale up animations
        gsap.utils.toArray('[data-animate="scale-up"]').forEach(element => {
            const delay = element.dataset.delay || 0;
            
            gsap.fromTo(element,
                { opacity: 0, scale: 0.9 },
                {
                    opacity: 1,
                    scale: 1,
                    duration: 0.6,
                    delay: parseFloat(delay),
                    scrollTrigger: {
                        trigger: element,
                        start: 'top 85%'
                    }
                }
            );
        });
    },
    
    animateCounters() {
        const counters = document.querySelectorAll('[data-count]');
        
        counters.forEach(counter => {
            const target = parseInt(counter.dataset.count);
            
            ScrollTrigger.create({
                trigger: counter,
                start: 'top 85%',
                onEnter: () => {
                    gsap.to(counter, {
                        innerHTML: target,
                        duration: 2,
                        snap: { innerHTML: 1 },
                        ease: 'power2.out'
                    });
                },
                once: true
            });
        });
    }
};

// ============================================
// API Helper
// ============================================
const API = {
    baseUrl: '/api',
    
    async request(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        const token = Auth.getToken();
        
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` }),
                ...options.headers
            },
            ...options
        };
        
        if (config.body && typeof config.body === 'object') {
            config.body = JSON.stringify(config.body);
        }
        
        try {
            const response = await fetch(url, config);
            
            if (!response.ok) {
                if (response.status === 401) {
                    Auth.logout();
                    throw new Error('Session expired. Please login again.');
                }
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },
    
    get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    },
    
    post(endpoint, body) {
        return this.request(endpoint, { method: 'POST', body });
    },
    
    put(endpoint, body) {
        return this.request(endpoint, { method: 'PUT', body });
    },
    
    delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    }
};

// ============================================
// Initialize Application
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    ThemeManager.init();
    Navigation.init();
    Auth.init();
    Chatbot.init();
    
    // Initialize animations if GSAP is loaded
    if (typeof gsap !== 'undefined') {
        Animations.init();
    }
    
    // Add loading state for all links and forms
    document.querySelectorAll('a[href]:not([href^="#"]):not([href^="/"]):not([href^="http"])').forEach(link => {
        link.addEventListener('click', () => Loading.show());
    });
    
    // Hide loading when page loads
    window.addEventListener('load', () => {
        Loading.hide();
    });
});

// ============================================
// Utility Functions
// ============================================
const Utils = {
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    formatCurrency(amount, currency = 'INR') {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: currency
        }).format(amount);
    },
    
    formatDate(date) {
        return new Date(date).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    },
    
    formatTime(time) {
        return new Date(time).toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit'
        });
    }
};

// Export for use in other scripts
window.ParkSpotShare = { Auth, API, Toast, Loading, Utils };
