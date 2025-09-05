/**
 * Voice Recognition and Text-to-Speech System
 * Advanced voice control with animations and accessibility features
 */

class VoiceRecognitionSystem {
    constructor() {
        this.recognition = null;
        this.synthesis = window.speechSynthesis;
        this.isListening = false;
        this.isSpeaking = false;
        this.currentLanguage = 'en-US';
        this.availableVoices = [];
        this.selectedVoice = null;
        this.voiceCommands = new Map();
        this.animationQueue = [];
        this.isProcessing = false;
        
        this.initializeVoiceSystem();
        this.setupVoiceCommands();
        this.createVoiceUI();
    }

    initializeVoiceSystem() {
        // Check for browser support
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            this.showError('Voice recognition not supported in this browser');
            return;
        }

        // Initialize speech recognition
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.recognition = new SpeechRecognition();
        
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.lang = this.currentLanguage;
        this.recognition.maxAlternatives = 1;

        // Setup event listeners
        this.recognition.onstart = () => this.handleRecognitionStart();
        this.recognition.onresult = (event) => this.handleRecognitionResult(event);
        this.recognition.onerror = (event) => this.handleRecognitionError(event);
        this.recognition.onend = () => this.handleRecognitionEnd();

        // Load available voices
        this.loadVoices();
        
        // Setup voice change listener
        if (this.synthesis.onvoiceschanged !== undefined) {
            this.synthesis.onvoiceschanged = () => this.loadVoices();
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
    }

    setupVoiceCommands() {
        // Navigation commands
        this.voiceCommands.set('go home', () => this.navigateToSection('home'));
        this.voiceCommands.set('go to features', () => this.navigateToSection('features'));
        this.voiceCommands.set('go to tools', () => this.navigateToSection('tools'));
        this.voiceCommands.set('go to contact', () => this.navigateToSection('contact'));
        
        // Accessibility commands
        this.voiceCommands.set('enable high contrast', () => this.toggleAccessibility('high-contrast'));
        this.voiceCommands.set('disable high contrast', () => this.toggleAccessibility('high-contrast'));
        this.voiceCommands.set('enable large text', () => this.toggleAccessibility('large-text'));
        this.voiceCommands.set('disable large text', () => this.toggleAccessibility('large-text'));
        this.voiceCommands.set('enable screen reader', () => this.toggleAccessibility('screen-reader'));
        this.voiceCommands.set('disable screen reader', () => this.toggleAccessibility('screen-reader'));
        
        // Voice control commands
        this.voiceCommands.set('start listening', () => this.startListening());
        this.voiceCommands.set('stop listening', () => this.stopListening());
        this.voiceCommands.set('repeat that', () => this.repeatLastText());
        this.voiceCommands.set('speak page content', () => this.speakPageContent());
        this.voiceCommands.set('speak current section', () => this.speakCurrentSection());
        
        // General commands
        this.voiceCommands.set('help', () => this.showVoiceHelp());
        this.voiceCommands.set('what can you do', () => this.showVoiceHelp());
        this.voiceCommands.set('close modal', () => this.closeModals());
        this.voiceCommands.set('scroll up', () => this.scrollPage('up'));
        this.voiceCommands.set('scroll down', () => this.scrollPage('down'));
    }

    createVoiceUI() {
        // Create voice control panel
        const voicePanel = document.createElement('div');
        voicePanel.id = 'voice-control-panel';
        voicePanel.className = 'voice-control-panel';
        voicePanel.innerHTML = `
            <div class="voice-header">
                <h3><i class="fas fa-microphone"></i> Voice Control</h3>
                <button id="voice-panel-toggle" class="voice-toggle-btn" aria-label="Toggle voice panel">
                    <i class="fas fa-chevron-down"></i>
                </button>
            </div>
            <div class="voice-content">
                <div class="voice-status">
                    <div class="status-indicator" id="voice-status-indicator">
                        <div class="pulse-ring"></div>
                        <div class="pulse-ring"></div>
                        <div class="pulse-ring"></div>
                    </div>
                    <span id="voice-status-text">Ready to listen</span>
                </div>
                
                <div class="voice-controls">
                    <button id="voice-listen-btn" class="voice-btn primary">
                        <i class="fas fa-microphone"></i>
                        <span>Start Listening</span>
                    </button>
                    <button id="voice-speak-btn" class="voice-btn secondary">
                        <i class="fas fa-volume-up"></i>
                        <span>Speak Text</span>
                    </button>
                </div>
                
                <div class="voice-settings">
                    <div class="setting-group">
                        <label for="voice-select">Voice:</label>
                        <select id="voice-select">
                            <option value="default">Default Voice</option>
                        </select>
                    </div>
                    <div class="setting-group">
                        <label for="speech-rate">Rate:</label>
                        <input type="range" id="speech-rate" min="0.5" max="2" step="0.1" value="1">
                        <span id="rate-value">1.0x</span>
                    </div>
                    <div class="setting-group">
                        <label for="speech-pitch">Pitch:</label>
                        <input type="range" id="speech-pitch" min="0.5" max="2" step="0.1" value="1">
                        <span id="pitch-value">1.0x</span>
                    </div>
                </div>
                
                <div class="voice-commands-list">
                    <h4>Available Commands:</h4>
                    <div class="commands-grid" id="commands-grid">
                        <!-- Commands will be populated dynamically -->
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(voicePanel);
        this.setupVoiceUIEvents();
        this.populateVoiceCommands();
    }

    setupVoiceUIEvents() {
        const listenBtn = document.getElementById('voice-listen-btn');
        const speakBtn = document.getElementById('voice-speak-btn');
        const panelToggle = document.getElementById('voice-panel-toggle');
        const voiceSelect = document.getElementById('voice-select');
        const speechRate = document.getElementById('speech-rate');
        const speechPitch = document.getElementById('speech-pitch');

        listenBtn?.addEventListener('click', () => this.toggleListening());
        speakBtn?.addEventListener('click', () => this.speakSelectedText());
        panelToggle?.addEventListener('click', () => this.toggleVoicePanel());
        
        voiceSelect?.addEventListener('change', (e) => this.changeVoice(e.target.value));
        speechRate?.addEventListener('input', (e) => this.updateSpeechRate(e.target.value));
        speechPitch?.addEventListener('input', (e) => this.updateSpeechPitch(e.target.value));
    }

    populateVoiceCommands() {
        const commandsGrid = document.getElementById('commands-grid');
        if (!commandsGrid) return;

        const commandCategories = {
            'Navigation': [
                'go home', 'go to features', 'go to tools', 'go to contact'
            ],
            'Accessibility': [
                'enable high contrast', 'disable high contrast',
                'enable large text', 'disable large text',
                'enable screen reader', 'disable screen reader'
            ],
            'Voice Control': [
                'start listening', 'stop listening', 'repeat that',
                'speak page content', 'speak current section'
            ],
            'General': [
                'help', 'close modal', 'scroll up', 'scroll down'
            ]
        };

        let html = '';
        Object.entries(commandCategories).forEach(([category, commands]) => {
            html += `
                <div class="command-category">
                    <h5>${category}</h5>
                    <div class="command-list">
                        ${commands.map(cmd => `<span class="command-tag">"${cmd}"</span>`).join('')}
                    </div>
                </div>
            `;
        });
        
        commandsGrid.innerHTML = html;
    }

    toggleListening() {
        if (this.isListening) {
            this.stopListening();
        } else {
            this.startListening();
        }
    }

    startListening() {
        if (!this.recognition) {
            this.showError('Voice recognition not available');
            return;
        }

        try {
            this.recognition.start();
            this.isListening = true;
            this.updateVoiceStatus('Listening...', 'listening');
            this.animateVoiceButton(true);
            this.speak('Voice recognition started. I\'m listening for your commands.');
        } catch (error) {
            this.showError('Could not start voice recognition: ' + error.message);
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

    handleRecognitionStart() {
        this.updateVoiceStatus('Listening...', 'listening');
        this.animateVoiceButton(true);
    }

    handleRecognitionResult(event) {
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

    handleRecognitionError(event) {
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
        
        this.showError(errorMessage);
    }

    handleRecognitionEnd() {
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
        utterance.rate = options.rate || parseFloat(document.getElementById('speech-rate')?.value || 1);
        utterance.pitch = options.pitch || parseFloat(document.getElementById('speech-pitch')?.value || 1);
        utterance.volume = options.volume || 1;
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
    }

    navigateToSection(sectionId) {
        const section = document.getElementById(sectionId);
        if (section) {
            section.scrollIntoView({ behavior: 'smooth', block: 'start' });
            this.animateNavigation(section);
            this.speak(`Navigating to ${sectionId} section`);
        }
    }

    toggleAccessibility(feature) {
        if (window.accessibilityManager) {
            switch (feature) {
                case 'high-contrast':
                    window.accessibilityManager.toggleHighContrast();
                    break;
                case 'large-text':
                    window.accessibilityManager.toggleLargeText();
                    break;
                case 'screen-reader':
                    window.accessibilityManager.toggleScreenReader();
                    break;
            }
        }
    }

    speakPageContent() {
        const mainContent = document.querySelector('main');
        if (mainContent) {
            const text = mainContent.innerText;
            this.speak(text.substring(0, 1000) + '...'); // Limit length
        }
    }

    speakCurrentSection() {
        const sections = document.querySelectorAll('section');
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
        // This would need to track the last spoken text
        this.speak('I don\'t have any previous text to repeat.');
    }

    showVoiceHelp() {
        const helpText = `
            Voice Control Help:
            You can use voice commands to navigate the website, control accessibility features, and interact with content.
            Say "help" anytime to hear this message again.
            Available commands include navigation, accessibility controls, and general commands.
        `;
        this.speak(helpText);
    }

    closeModals() {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            modal.classList.add('hidden');
            modal.setAttribute('aria-hidden', 'true');
        });
        this.speak('Modals closed');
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

    updateVoiceStatus(text, status) {
        const statusText = document.getElementById('voice-status-text');
        const statusIndicator = document.getElementById('voice-status-indicator');
        
        if (statusText) statusText.textContent = text;
        
        if (statusIndicator) {
            statusIndicator.className = `status-indicator ${status}`;
        }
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

    animateNavigation(element) {
        element.style.transform = 'scale(1.02)';
        element.style.transition = 'transform 0.3s ease';
        
        setTimeout(() => {
            element.style.transform = 'scale(1)';
        }, 300);
    }

    changeVoice(voiceName) {
        if (voiceName === 'default') {
            this.selectedVoice = null;
        } else {
            this.selectedVoice = this.availableVoices.find(voice => voice.name === voiceName);
        }
    }

    updateSpeechRate(rate) {
        const rateValue = document.getElementById('rate-value');
        if (rateValue) {
            rateValue.textContent = `${rate}x`;
        }
    }

    updateSpeechPitch(pitch) {
        const pitchValue = document.getElementById('pitch-value');
        if (pitchValue) {
            pitchValue.textContent = `${pitch}x`;
        }
    }

    toggleVoicePanel() {
        const panel = document.getElementById('voice-control-panel');
        const toggle = document.getElementById('voice-panel-toggle');
        
        if (panel && toggle) {
            panel.classList.toggle('collapsed');
            const icon = toggle.querySelector('i');
            icon.classList.toggle('fa-chevron-down');
            icon.classList.toggle('fa-chevron-up');
        }
    }

    showError(message) {
        console.error(message);
        this.updateVoiceStatus('Error: ' + message, 'error');
        this.animateVoiceFeedback('error');
    }

    // Public API methods
    enable() {
        this.createVoiceUI();
        this.speak('Voice control enabled. Say "help" to see available commands.');
    }

    disable() {
        this.stopListening();
        if (this.synthesis.speaking) {
            this.synthesis.cancel();
        }
        const panel = document.getElementById('voice-control-panel');
        if (panel) {
            panel.remove();
        }
    }
}

// Initialize voice system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.voiceSystem = new VoiceRecognitionSystem();
    
    // Add voice control to accessibility manager
    if (window.accessibilityManager) {
        window.accessibilityManager.voiceSystem = window.voiceSystem;
    }
});

// Global functions for HTML integration
function toggleVoiceCommands() {
    if (window.voiceSystem) {
        if (document.getElementById('voice-control-panel')) {
            window.voiceSystem.disable();
        } else {
            window.voiceSystem.enable();
        }
    }
}
