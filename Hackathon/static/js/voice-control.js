// AccessiVerse - Voice Control System
class VoiceController {
    constructor() {
        this.recognition = null;
        this.synthesis = window.speechSynthesis;
        this.isListening = false;
        this.isEnabled = false;
        this.isSpeaking = false;
        this.currentLanguage = 'en-US';
        this.availableVoices = [];
        this.selectedVoice = null;
        this.voiceCommands = new Map();
        this.lastSpokenText = '';
        
        this.init();
    }

    init() {
        this.setupVoiceRecognition();
        this.setupVoiceControls();
        this.loadVoices();
        this.setupVoiceCommands();
    }

    setupVoiceRecognition() {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            console.warn('Voice recognition not supported in this browser');
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.recognition = new SpeechRecognition();
        
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.lang = this.currentLanguage;
        this.recognition.maxAlternatives = 1;

        this.recognition.onstart = () => this.handleVoiceStart();
        this.recognition.onresult = (event) => this.handleVoiceResult(event);
        this.recognition.onerror = (event) => this.handleVoiceError(event);
        this.recognition.onend = () => this.handleVoiceEnd();
    }

    setupVoiceControls() {
        const listenBtn = document.getElementById('voice-listen-btn');
        const speakBtn = document.getElementById('voice-speak-btn');
        const closeBtn = document.getElementById('voice-close');

        if (listenBtn) {
            listenBtn.addEventListener('click', () => this.toggleListening());
        }

        if (speakBtn) {
            speakBtn.addEventListener('click', () => this.speakSelectedText());
        }

        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.disable());
        }
    }

    loadVoices() {
        this.availableVoices = this.synthesis.getVoices();
        
        // Filter for English voices
        const englishVoices = this.availableVoices.filter(voice => 
            voice.lang.startsWith('en')
        );
        
        // Set default voice
        if (englishVoices.length > 0) {
            this.selectedVoice = englishVoices.find(voice => 
                voice.name.includes('Google') || voice.name.includes('Microsoft')
            ) || englishVoices[0];
        }

        // Setup voice change listener
        if (this.synthesis.onvoiceschanged !== undefined) {
            this.synthesis.onvoiceschanged = () => this.loadVoices();
        }
    }

    setupVoiceCommands() {
        // Navigation commands
        this.voiceCommands.set('go home', () => this.navigateToSection('home'));
        this.voiceCommands.set('go to features', () => this.navigateToSection('features'));
        this.voiceCommands.set('go to ai', () => this.navigateToSection('ai-assistant'));
        this.voiceCommands.set('go to voice', () => this.navigateToSection('voice-control'));
        this.voiceCommands.set('go to tracking', () => this.navigateToSection('face-tracking'));
        this.voiceCommands.set('go to about', () => this.navigateToSection('about'));
        
        // Accessibility commands
        this.voiceCommands.set('enable high contrast', () => this.toggleAccessibility('high-contrast'));
        this.voiceCommands.set('disable high contrast', () => this.toggleAccessibility('high-contrast'));
        this.voiceCommands.set('enable large text', () => this.toggleAccessibility('large-text'));
        this.voiceCommands.set('disable large text', () => this.toggleAccessibility('large-text'));
        this.voiceCommands.set('enable screen reader', () => this.toggleAccessibility('screen-reader'));
        this.voiceCommands.set('disable screen reader', () => this.toggleAccessibility('screen-reader'));
        this.voiceCommands.set('reduce motion', () => this.toggleAccessibility('reduced-motion'));
        
        // Voice control commands
        this.voiceCommands.set('start listening', () => this.startListening());
        this.voiceCommands.set('stop listening', () => this.stopListening());
        this.voiceCommands.set('enable voice', () => this.enable());
        this.voiceCommands.set('disable voice', () => this.disable());
        this.voiceCommands.set('repeat that', () => this.repeatLastText());
        this.voiceCommands.set('speak content', () => this.speakPageContent());
        this.voiceCommands.set('speak current section', () => this.speakCurrentSection());
        
        // General commands
        this.voiceCommands.set('help', () => this.showVoiceHelp());
        this.voiceCommands.set('what can you do', () => this.showVoiceHelp());
        this.voiceCommands.set('close panel', () => this.closePanels());
        this.voiceCommands.set('scroll up', () => this.scrollPage('up'));
        this.voiceCommands.set('scroll down', () => this.scrollPage('down'));
        this.voiceCommands.set('scroll to top', () => this.scrollToTop());
        this.voiceCommands.set('scroll to bottom', () => this.scrollToBottom());
    }

    enable() {
        this.isEnabled = true;
        this.showVoiceFeedback('Voice control enabled', 'success');
        this.speak('Voice control is now active. You can use voice commands to navigate and control the platform.');
    }

    disable() {
        this.isEnabled = false;
        this.stopListening();
        this.showVoiceFeedback('Voice control disabled', 'info');
    }

    toggleListening() {
        if (this.isListening) {
            this.stopListening();
        } else {
            this.startListening();
        }
    }

    startListening() {
        if (!this.recognition || !this.isEnabled) {
            this.showVoiceFeedback('Voice recognition not available', 'error');
            return;
        }

        try {
            this.recognition.start();
            this.isListening = true;
            this.updateVoiceStatus('Listening...', 'listening');
            this.animateVoiceButton(true);
        } catch (error) {
            console.error('Voice recognition error:', error);
            this.showVoiceFeedback('Could not start voice recognition', 'error');
        }
    }

    stopListening() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
            this.isListening = false;
            this.updateVoiceStatus('Stopped listening', 'stopped');
            this.animateVoiceButton(false);
        }
    }

    handleVoiceStart() {
        this.updateVoiceStatus('Listening...', 'listening');
        this.animateVoiceButton(true);
    }

    handleVoiceResult(event) {
        const result = event.results[event.results.length - 1];
        const transcript = result[0].transcript.toLowerCase().trim();
        
        if (result.isFinal) {
            this.processVoiceCommand(transcript);
            this.animateVoiceFeedback('success');
        } else {
            // Show interim results
            this.updateVoiceStatus(`Hearing: "${transcript}"`, 'processing');
        }
    }

    handleVoiceError(event) {
        console.error('Voice recognition error:', event.error);
        this.isListening = false;
        this.updateVoiceStatus('Error occurred', 'error');
        this.animateVoiceButton(false);
        
        let errorMessage = 'Voice recognition error occurred.';
        switch (event.error) {
            case 'no-speech':
                errorMessage = 'No speech detected. Please try again.';
                break;
            case 'audio-capture':
                errorMessage = 'No microphone found. Please check your microphone.';
                break;
            case 'not-allowed':
                errorMessage = 'Microphone access denied. Please allow microphone access.';
                break;
            case 'network':
                errorMessage = 'Network error. Please check your connection.';
                break;
        }
        
        this.showVoiceFeedback(errorMessage, 'error');
    }

    handleVoiceEnd() {
        this.isListening = false;
        this.updateVoiceStatus('Ready to listen', 'ready');
        this.animateVoiceButton(false);
    }

    processVoiceCommand(transcript) {
        console.log('Processing command:', transcript);
        
        // Find matching command
        for (const [command, action] of this.voiceCommands) {
            if (transcript.includes(command)) {
                this.executeCommand(command, action);
                return;
            }
        }
        
        // If no specific command found, try to speak the text
        this.speak(transcript);
    }

    executeCommand(command, action) {
        this.animateVoiceFeedback('success');
        this.speak(`Executing: ${command}`);
        
        try {
            action();
        } catch (error) {
            console.error('Error executing command:', error);
            this.speak('Sorry, I couldn\'t execute that command.');
        }
    }

    speak(text, options = {}) {
        if (this.isSpeaking && !options.force) {
            this.synthesis.cancel();
        }

        const utterance = new SpeechSynthesisUtterance(text);
        
        // Set voice
        if (this.selectedVoice) {
            utterance.voice = this.selectedVoice;
        }
        
        // Set options
        utterance.rate = options.rate || 0.9;
        utterance.pitch = options.pitch || 1.0;
        utterance.volume = options.volume || 0.8;
        utterance.lang = this.currentLanguage;

        // Event handlers
        utterance.onstart = () => {
            this.isSpeaking = true;
            this.updateVoiceStatus('Speaking...', 'speaking');
            this.animateVoiceButton(true, 'speaking');
        };

        utterance.onend = () => {
            this.isSpeaking = false;
            this.updateVoiceStatus('Ready to listen', 'ready');
            this.animateVoiceButton(false);
        };

        utterance.onerror = (event) => {
            console.error('Speech synthesis error:', event.error);
            this.isSpeaking = false;
            this.updateVoiceStatus('Speech error', 'error');
            this.animateVoiceButton(false);
        };

        this.synthesis.speak(utterance);
        this.lastSpokenText = text;
    }

    navigateToSection(sectionId) {
        if (window.accessiVerse && window.accessiVerse.navigation) {
            window.accessiVerse.navigation.navigateToSection(sectionId);
        }
    }

    toggleAccessibility(feature) {
        if (window.accessiVerse) {
            switch (feature) {
                case 'high-contrast':
                    window.accessiVerse.toggleHighContrast();
                    break;
                case 'large-text':
                    window.accessiVerse.toggleLargeText();
                    break;
                case 'screen-reader':
                    window.accessiVerse.toggleScreenReader();
                    break;
                case 'reduced-motion':
                    window.accessiVerse.toggleReducedMotion();
                    break;
            }
        }
    }

    speakPageContent() {
        const content = document.querySelector('.section.active');
        if (content) {
            this.speak(content.innerText.substring(0, 1000) + '...');
        }
    }

    speakCurrentSection() {
        const sections = document.querySelectorAll('.section');
        let currentSection = null;
        
        sections.forEach(section => {
            const rect = section.getBoundingClientRect();
            if (rect.top <= window.innerHeight / 2 && rect.bottom >= window.innerHeight / 2) {
                currentSection = section;
            }
        });
        
        if (currentSection) {
            this.speak(currentSection.innerText);
        }
    }

    speakSelectedText() {
        const selectedText = window.getSelection().toString();
        if (selectedText) {
            this.speak(selectedText);
        } else {
            this.speak('No text selected. Please select some text to speak.');
        }
    }

    repeatLastText() {
        if (this.lastSpokenText) {
            this.speak(this.lastSpokenText);
        } else {
            this.speak('I don\'t have any previous text to repeat.');
        }
    }

    showVoiceHelp() {
        const helpText = `
            Available voice commands:
            Navigation: go home, go to features, go to ai, go to voice, go to tracking, go to about
            Accessibility: enable high contrast, enable large text, enable screen reader, reduce motion
            Voice Control: start listening, stop listening, enable voice, disable voice, speak content
            General: help, scroll up, scroll down, close panel
        `;
        this.speak(helpText);
    }

    closePanels() {
        const panels = document.querySelectorAll('.accessibility-panel, .voice-panel');
        panels.forEach(panel => {
            panel.classList.remove('open');
        });
        this.speak('Panels closed');
    }

    scrollPage(direction) {
        const scrollAmount = 300;
        const currentScroll = window.pageYOffset;
        
        if (direction === 'up') {
            window.scrollTo({ top: currentScroll - scrollAmount, behavior: 'smooth' });
        } else {
            window.scrollTo({ top: currentScroll + scrollAmount, behavior: 'smooth' });
        }
        
        this.speak(`Scrolling ${direction}`);
    }

    scrollToTop() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        this.speak('Scrolled to top');
    }

    scrollToBottom() {
        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
        this.speak('Scrolled to bottom');
    }

    updateVoiceStatus(text, status) {
        const statusText = document.getElementById('voice-status-text');
        const statusIndicator = document.getElementById('voice-status-indicator');
        
        if (statusText) statusText.textContent = text;
        if (statusIndicator) statusIndicator.className = `status-indicator ${status}`;
    }

    animateVoiceButton(isActive, type = 'listening') {
        const button = document.getElementById('voice-listen-btn');
        if (!button) return;
        
        button.classList.toggle('active', isActive);
        button.classList.toggle('speaking', type === 'speaking');
        
        if (isActive) {
            button.innerHTML = `
                <i class="fas fa-${type === 'speaking' ? 'volume-up' : 'microphone'}"></i>
                <span>${type === 'speaking' ? 'Speaking...' : 'Listening...'}</span>
            `;
        } else {
            button.innerHTML = `
                <i class="fas fa-microphone"></i>
                <span>Start Listening</span>
            `;
        }
    }

    animateVoiceFeedback(type) {
        const indicator = document.getElementById('voice-status-indicator');
        if (!indicator) return;
        
        indicator.classList.add('feedback', type);
        setTimeout(() => {
            indicator.classList.remove('feedback', type);
        }, 1000);
    }

    showVoiceFeedback(message, type) {
        const feedback = document.createElement('div');
        feedback.className = `voice-feedback ${type}`;
        feedback.textContent = message;
        
        document.body.appendChild(feedback);
        
        setTimeout(() => {
            feedback.classList.add('show');
        }, 100);
        
        setTimeout(() => {
            feedback.classList.remove('show');
            setTimeout(() => feedback.remove(), 300);
        }, 2000);
    }

    // Public methods for external control
    toggleVoicePanel() {
        const panel = document.getElementById('voice-panel');
        if (panel) {
            panel.classList.toggle('open');
            if (panel.classList.contains('open')) {
                this.enable();
            } else {
                this.disable();
            }
        }
    }

    isVoiceEnabled() {
        return this.isEnabled;
    }

    isCurrentlyListening() {
        return this.isListening;
    }

    isCurrentlySpeaking() {
        return this.isSpeaking;
    }
}

// Export for use in main.js
window.VoiceController = VoiceController;
