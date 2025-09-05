/**
 * Sewa Sathi Chatbot JavaScript
 * AI-powered chatbot with voice recognition and text-to-speech
 */

class SewaSathiChatbot {
    constructor() {
        this.isOpen = false;
        this.isListening = false;
        this.recognition = null;
        this.synthesis = window.speechSynthesis;
        this.apiKey = 'AIzaSyB6cRCzeFn030shUsVAESxXXUgZ9W1pzh8';
        
        this.initializeElements();
        this.setupEventListeners();
        this.initializeSpeechRecognition();
        this.initializeTextToSpeech();
    }

    initializeElements() {
        this.chatbotIcon = document.getElementById('chatbotIcon');
        this.chatWindow = document.getElementById('chatWindow');
        this.chatMessages = document.getElementById('chatMessages');
        this.messageInput = document.getElementById('messageInput');
        this.voiceBtn = document.getElementById('voiceBtn');
        this.sendBtn = document.getElementById('sendBtn');
        this.closeBtn = document.getElementById('closeBtn');
        this.typingIndicator = document.getElementById('typingIndicator');
        this.voiceStatus = document.getElementById('voiceStatus');
    }

    setupEventListeners() {
        if (!this.chatbotIcon) return;

        this.chatbotIcon.addEventListener('click', () => this.toggleChat());
        this.chatbotIcon.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.toggleChat();
            }
        });

        if (this.closeBtn) {
            this.closeBtn.addEventListener('click', () => this.closeChat());
        }
        
        if (this.sendBtn) {
            this.sendBtn.addEventListener('click', () => this.sendMessage());
        }
        
        if (this.voiceBtn) {
            this.voiceBtn.addEventListener('click', () => this.toggleVoiceRecording());
        }
        
        if (this.messageInput) {
            this.messageInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    this.sendMessage();
                }
            });
        }

        // Auto-focus input when chat opens
        if (this.chatWindow) {
            this.chatWindow.addEventListener('transitionend', () => {
                if (this.isOpen && this.messageInput) {
                    this.messageInput.focus();
                }
            });
        }
    }

    initializeSpeechRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = 'en-US';

            this.recognition.onstart = () => {
                this.isListening = true;
                if (this.voiceBtn) {
                    this.voiceBtn.classList.add('listening');
                }
                if (this.voiceStatus) {
                    this.voiceStatus.textContent = 'Listening...';
                    this.voiceStatus.classList.add('show');
                }
            };

            this.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                if (this.messageInput) {
                    this.messageInput.value = transcript;
                }
                this.sendMessage();
            };

            this.recognition.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                this.stopVoiceRecording();
                this.announceToScreenReader('Voice recognition error. Please try again.');
            };

            this.recognition.onend = () => {
                this.stopVoiceRecording();
            };
        } else {
            console.warn('Speech recognition not supported');
            if (this.voiceBtn) {
                this.voiceBtn.style.display = 'none';
            }
        }
    }

    initializeTextToSpeech() {
        if (!this.synthesis) {
            console.warn('Text-to-speech not supported');
        }
    }

    toggleChat() {
        if (this.isOpen) {
            this.closeChat();
        } else {
            this.openChat();
        }
    }

    openChat() {
        this.isOpen = true;
        if (this.chatWindow) {
            this.chatWindow.classList.add('open');
            this.chatWindow.setAttribute('aria-hidden', 'false');
        }
        if (this.chatbotIcon) {
            this.chatbotIcon.classList.add('pulse');
        }
        
        // Announce to screen readers
        this.announceToScreenReader('Sewa Sathi chat opened');
    }

    closeChat() {
        this.isOpen = false;
        if (this.chatWindow) {
            this.chatWindow.classList.remove('open');
            this.chatWindow.setAttribute('aria-hidden', 'true');
        }
        if (this.chatbotIcon) {
            this.chatbotIcon.classList.remove('pulse');
        }
        
        // Stop any ongoing voice recording
        if (this.isListening) {
            this.stopVoiceRecording();
        }
        
        this.announceToScreenReader('Sewa Sathi chat closed');
    }

    toggleVoiceRecording() {
        if (this.isListening) {
            this.stopVoiceRecording();
        } else {
            this.startVoiceRecording();
        }
    }

    startVoiceRecording() {
        if (this.recognition) {
            this.recognition.start();
        }
    }

    stopVoiceRecording() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
        }
        this.isListening = false;
        if (this.voiceBtn) {
            this.voiceBtn.classList.remove('listening');
        }
        if (this.voiceStatus) {
            this.voiceStatus.classList.remove('show');
        }
    }

    async sendMessage() {
        if (!this.messageInput) return;
        
        const message = this.messageInput.value.trim();
        if (!message) return;

        // Add user message to chat
        this.addMessage(message, 'user');
        this.messageInput.value = '';

        // Show typing indicator
        this.showTypingIndicator();

        try {
            // Get response from Gemini API
            const response = await this.getGeminiResponse(message);
            
            // Hide typing indicator
            this.hideTypingIndicator();
            
            // Add bot response to chat
            this.addMessage(response, 'bot');
            
            // Speak the response
            this.speak(response);
            
        } catch (error) {
            console.error('Error getting response:', error);
            this.hideTypingIndicator();
            this.addMessage('Sorry, I encountered an error. Please try again.', 'bot');
            this.announceToScreenReader('Error occurred while getting response');
        }
    }

    async getGeminiResponse(message) {
        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${this.apiKey}`;
        
        const requestBody = {
            contents: [{
                parts: [{
                    text: `You are Sewa Sathi, an AI assistant designed by UNI-Elite for the National Hackathon project hosted by ARC club at Budanilkantha School. You help people with disabilities and accessibility needs. Be helpful, friendly, and supportive. Respond in a conversational tone. 

IMPORTANT: You can perform actions for users. When a user asks you to do something, respond with:
1. Acknowledge what they want
2. Perform the action if possible
3. Confirm completion

Available actions you can perform:
- Navigate to sections of the page
- Toggle accessibility features (high contrast, large text, etc.)
- Speak text aloud
- Scroll the page
- Open/close elements
- Fill forms
- Click buttons
- Search for information
- Set reminders
- Read content

User message: ${message}`
                }]
            }]
        };

        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            throw new Error(`API request failed: ${response.status}`);
        }

        const data = await response.json();
        const aiResponse = data.candidates[0].content.parts[0].text;
        
        // Check if the AI wants to perform an action
        await this.performActionIfRequested(message, aiResponse);
        
        return aiResponse;
    }

    async performActionIfRequested(userMessage, aiResponse) {
        const message = userMessage.toLowerCase();
        
        // Navigation actions
        if (message.includes('go to') || message.includes('navigate to') || message.includes('show me')) {
            if (message.includes('home') || message.includes('main')) {
                this.navigateToSection('home');
                this.addMessage('I\'m taking you to the home section now.', 'bot');
            } else if (message.includes('features')) {
                this.navigateToSection('features');
                this.addMessage('I\'m showing you the features section now.', 'bot');
            } else if (message.includes('tools')) {
                this.navigateToSection('tools');
                this.addMessage('I\'m opening the tools section for you.', 'bot');
            } else if (message.includes('contact')) {
                this.navigateToSection('contact');
                this.addMessage('I\'m taking you to the contact section now.', 'bot');
            }
        }
        
        // Accessibility actions
        if (message.includes('high contrast') || message.includes('contrast')) {
            this.toggleHighContrast();
            this.addMessage('I\'ve toggled high contrast mode for you.', 'bot');
        }
        
        if (message.includes('large text') || message.includes('bigger text') || message.includes('increase text')) {
            this.toggleLargeText();
            this.addMessage('I\'ve increased the text size for better readability.', 'bot');
        }
        
        if (message.includes('screen reader') || message.includes('speak') || message.includes('read aloud')) {
            this.toggleScreenReader();
            this.addMessage('I\'ve enabled screen reader mode to help you hear the content.', 'bot');
        }
        
        // Scrolling actions
        if (message.includes('scroll up') || message.includes('go up')) {
            this.scrollPage('up');
            this.addMessage('I\'ve scrolled up for you.', 'bot');
        }
        
        if (message.includes('scroll down') || message.includes('go down')) {
            this.scrollPage('down');
            this.addMessage('I\'ve scrolled down for you.', 'bot');
        }
        
        if (message.includes('scroll to top')) {
            this.scrollPage('top');
            this.addMessage('I\'ve taken you to the top of the page.', 'bot');
        }
        
        if (message.includes('scroll to bottom')) {
            this.scrollPage('bottom');
            this.addMessage('I\'ve taken you to the bottom of the page.', 'bot');
        }
        
        // Form filling actions
        if (message.includes('fill form') || message.includes('fill out')) {
            this.fillContactForm();
            this.addMessage('I\'ve started filling out the contact form for you. Please review and complete any remaining fields.', 'bot');
        }
        
        // Search actions
        if (message.includes('search for') || message.includes('find')) {
            const searchTerm = this.extractSearchTerm(message);
            if (searchTerm) {
                this.performSearch(searchTerm);
                this.addMessage(`I\'m searching for "${searchTerm}" for you.`, 'bot');
            }
        }
        
        // Help actions
        if (message.includes('help') || message.includes('what can you do')) {
            this.showHelp();
        }
        
        // Voice control actions
        if (message.includes('enable voice') || message.includes('turn on voice')) {
            this.enableVoiceControl();
            this.addMessage('I\'ve enabled voice control for you. You can now speak commands.', 'bot');
        }
        
        // Reading content actions
        if (message.includes('read this') || message.includes('read the page') || message.includes('read content')) {
            this.readPageContent();
            this.addMessage('I\'m reading the page content for you.', 'bot');
        }
        
        if (message.includes('read headlines') || message.includes('read headings')) {
            this.readHeadlines();
            this.addMessage('I\'m reading the page headlines for you.', 'bot');
        }
        
        // Reminder actions
        if (message.includes('remind me') || message.includes('set reminder')) {
            this.setReminder(message);
        }
        
        // Time and date actions
        if (message.includes('what time') || message.includes('current time')) {
            this.tellTime();
        }
        
        if (message.includes('what date') || message.includes('today\'s date')) {
            this.tellDate();
        }
        
        // Weather actions (placeholder for future integration)
        if (message.includes('weather') || message.includes('temperature')) {
            this.addMessage('I can help you check the weather! For now, I recommend checking a weather website or app. In the future, I\'ll be able to get weather information directly for you.', 'bot');
        }
    }

    navigateToSection(sectionId) {
        const element = document.getElementById(sectionId);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
            element.focus();
        }
    }

    toggleHighContrast() {
        const toggle = document.getElementById('high-contrast-toggle');
        if (toggle) {
            toggle.click();
        }
    }

    toggleLargeText() {
        const toggle = document.getElementById('large-text-toggle');
        if (toggle) {
            toggle.click();
        }
    }

    toggleScreenReader() {
        const toggle = document.getElementById('screen-reader-toggle');
        if (toggle) {
            toggle.click();
        }
    }

    scrollPage(direction) {
        const scrollAmount = 300;
        switch (direction) {
            case 'up':
                window.scrollBy(0, -scrollAmount);
                break;
            case 'down':
                window.scrollBy(0, scrollAmount);
                break;
            case 'top':
                window.scrollTo({ top: 0, behavior: 'smooth' });
                break;
            case 'bottom':
                window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
                break;
        }
    }

    fillContactForm() {
        const nameField = document.getElementById('name');
        const emailField = document.getElementById('email');
        const messageField = document.getElementById('message');
        
        if (nameField) nameField.value = 'Accessibility User';
        if (emailField) emailField.value = 'user@example.com';
        if (messageField) messageField.value = 'I need help with accessibility features. Please contact me.';
    }

    extractSearchTerm(message) {
        const searchPatterns = [
            /search for (.+)/i,
            /find (.+)/i,
            /look for (.+)/i,
            /show me (.+)/i
        ];
        
        for (const pattern of searchPatterns) {
            const match = message.match(pattern);
            if (match) {
                return match[1].trim();
            }
        }
        return null;
    }

    performSearch(term) {
        // Highlight search term on the page
        const walker = document.createTreeWalker(
            document.body,
            NodeFilter.SHOW_TEXT,
            null,
            false
        );
        
        const textNodes = [];
        let node;
        while (node = walker.nextNode()) {
            if (node.textContent.toLowerCase().includes(term.toLowerCase())) {
                textNodes.push(node);
            }
        }
        
        // Scroll to first match
        if (textNodes.length > 0) {
            textNodes[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }

    showHelp() {
        const helpMessage = `I can help you with many tasks! Just ask me to do something and I'll do it for you:

📍 Navigation:
- "Go to home/features/tools/contact"
- "Show me the features section"

♿ Accessibility:
- "Enable high contrast"
- "Make text larger" 
- "Turn on screen reader"

📜 Scrolling:
- "Scroll up/down"
- "Go to top/bottom"

📝 Forms:
- "Fill out the contact form"

🔍 Search:
- "Search for [term]"
- "Find [term]"

📖 Reading:
- "Read the page content"
- "Read headlines"

⏰ Time & Reminders:
- "What time is it?"
- "What's today's date?"
- "Remind me to [task]"

🎤 Voice Control:
- "Enable voice control"

💡 Examples of what you can say:
- "Go to the contact section"
- "Make the text larger"
- "Scroll down"
- "Read the page content"
- "Remind me to call mom"
- "What time is it?"

I'm here to help make everything easier for you! What would you like me to do?`;
        
        this.addMessage(helpMessage, 'bot');
    }

    enableVoiceControl() {
        if (window.voiceSystem && window.voiceSystem.enable) {
            window.voiceSystem.enable();
        }
        if (window.toggleVoiceCommands) {
            window.toggleVoiceCommands();
        }
    }

    readPageContent() {
        const mainContent = document.querySelector('main');
        if (mainContent) {
            const text = mainContent.innerText || mainContent.textContent;
            this.speak(text.substring(0, 1000) + '...'); // Limit to first 1000 characters
        }
    }

    readHeadlines() {
        const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
        let headlinesText = 'Here are the page headlines: ';
        headings.forEach((heading, index) => {
            headlinesText += `${index + 1}. ${heading.textContent}. `;
        });
        this.speak(headlinesText);
    }

    setReminder(message) {
        const reminderText = this.extractReminderText(message);
        if (reminderText) {
            // Store reminder in localStorage
            const reminders = JSON.parse(localStorage.getItem('sewaSathiReminders') || '[]');
            const reminder = {
                id: Date.now(),
                text: reminderText,
                timestamp: new Date().toISOString(),
                completed: false
            };
            reminders.push(reminder);
            localStorage.setItem('sewaSathiReminders', JSON.stringify(reminders));
            
            this.addMessage(`I've set a reminder: "${reminderText}". I'll help you remember this!`, 'bot');
        } else {
            this.addMessage('What would you like me to remind you about?', 'bot');
        }
    }

    extractReminderText(message) {
        const patterns = [
            /remind me to (.+)/i,
            /remind me (.+)/i,
            /set reminder (.+)/i,
            /remember (.+)/i
        ];
        
        for (const pattern of patterns) {
            const match = message.match(pattern);
            if (match) {
                return match[1].trim();
            }
        }
        return null;
    }

    tellTime() {
        const now = new Date();
        const timeString = now.toLocaleTimeString();
        this.addMessage(`The current time is ${timeString}.`, 'bot');
        this.speak(`The current time is ${timeString}`);
    }

    tellDate() {
        const now = new Date();
        const dateString = now.toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
        this.addMessage(`Today is ${dateString}.`, 'bot');
        this.speak(`Today is ${dateString}`);
    }

    addMessage(content, sender) {
        if (!this.chatMessages) return;

        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}`;
        
        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.textContent = sender === 'bot' ? 'SS' : 'U';
        
        const messageContent = document.createElement('div');
        messageContent.className = 'message-content';
        messageContent.textContent = content;
        
        messageDiv.appendChild(avatar);
        messageDiv.appendChild(messageContent);
        
        this.chatMessages.appendChild(messageDiv);
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
        
        // Announce to screen readers
        this.announceToScreenReader(`${sender === 'bot' ? 'Sewa Sathi' : 'You'} said: ${content}`);
    }

    showTypingIndicator() {
        if (this.typingIndicator) {
            this.typingIndicator.classList.add('show');
            if (this.chatMessages) {
                this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
            }
        }
    }

    hideTypingIndicator() {
        if (this.typingIndicator) {
            this.typingIndicator.classList.remove('show');
        }
    }

    speak(text) {
        if (this.synthesis) {
            // Cancel any ongoing speech
            this.synthesis.cancel();
            
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 0.9;
            utterance.pitch = 1;
            utterance.volume = 0.8;
            
            // Try to use a female voice for better accessibility
            const voices = this.synthesis.getVoices();
            const femaleVoice = voices.find(voice => 
                voice.name.includes('Female') || 
                voice.name.includes('female') ||
                voice.name.includes('Zira') ||
                voice.name.includes('Susan')
            );
            
            if (femaleVoice) {
                utterance.voice = femaleVoice;
            }
            
            this.synthesis.speak(utterance);
        }
    }

    announceToScreenReader(message) {
        // Create a temporary element for screen reader announcements
        const announcement = document.createElement('div');
        announcement.setAttribute('aria-live', 'polite');
        announcement.setAttribute('aria-atomic', 'true');
        announcement.className = 'sr-only';
        announcement.textContent = message;
        
        document.body.appendChild(announcement);
        
        // Remove after announcement
        setTimeout(() => {
            if (document.body.contains(announcement)) {
                document.body.removeChild(announcement);
            }
        }, 1000);
    }
}

// Initialize the chatbot when the page loads
document.addEventListener('DOMContentLoaded', () => {
    // Wait a bit for other scripts to load
    setTimeout(() => {
        new SewaSathiChatbot();
    }, 1000);
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // Stop any ongoing speech when page is hidden
        if (window.speechSynthesis) {
            window.speechSynthesis.cancel();
        }
    }
});
