// AccessiVerse - Main JavaScript
class AccessiVerse {
    constructor() {
        this.currentSection = 'home';
        this.isLoading = true;
        this.animations = new AnimationController();
        this.voiceControl = new VoiceController();
        this.navigation = new NavigationController();
        
        this.init();
    }

    async init() {
        // Show loading screen
        this.showLoadingScreen();
        
        // Initialize components
        await this.initializeComponents();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Hide loading screen
        setTimeout(() => {
            this.hideLoadingScreen();
        }, 2000);
    }

    showLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.classList.remove('hidden');
        }
    }

    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.classList.add('hidden');
            this.isLoading = false;
        }
    }

    async initializeComponents() {
        // Initialize animations
        this.animations.init();
        
        // Initialize voice control
        this.voiceControl.init();
        
        // Initialize navigation
        this.navigation.init();
        
        // Initialize accessibility features
        this.initAccessibility();
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.dataset.section;
                this.navigation.navigateToSection(section);
            });
        });

        // Accessibility toggle
        const accessibilityToggle = document.getElementById('accessibility-toggle');
        if (accessibilityToggle) {
            accessibilityToggle.addEventListener('click', () => {
                this.toggleAccessibilityPanel();
            });
        }

        // Voice toggle
        const voiceToggle = document.getElementById('voice-toggle');
        if (voiceToggle) {
            voiceToggle.addEventListener('click', () => {
                this.toggleVoicePanel();
            });
        }

        // Mobile menu toggle
        const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
        if (mobileMenuToggle) {
            mobileMenuToggle.addEventListener('click', () => {
                this.toggleMobileMenu();
            });
        }

        // Hero buttons
        const exploreBtn = document.getElementById('explore-btn');
        if (exploreBtn) {
            exploreBtn.addEventListener('click', () => {
                this.navigation.navigateToSection('features');
            });
        }

        const demoBtn = document.getElementById('demo-btn');
        if (demoBtn) {
            demoBtn.addEventListener('click', () => {
                this.showDemo();
            });
        }

        // Feature cards
        document.querySelectorAll('.feature-card').forEach(card => {
            card.addEventListener('click', () => {
                const feature = card.dataset.feature;
                this.handleFeatureClick(feature);
            });
        });

        // Scroll events
        window.addEventListener('scroll', () => {
            this.handleScroll();
        });

        // Resize events
        window.addEventListener('resize', () => {
            this.handleResize();
        });
    }

    initAccessibility() {
        // Load saved accessibility settings
        const settings = this.loadAccessibilitySettings();
        
        // Apply settings
        if (settings.highContrast) {
            document.body.classList.add('high-contrast');
        }
        if (settings.largeText) {
            document.body.classList.add('large-text');
        }
        if (settings.screenReader) {
            document.body.classList.add('screen-reader');
        }
        if (settings.reducedMotion) {
            document.body.classList.add('reduced-motion');
        }

        // Setup accessibility panel controls
        this.setupAccessibilityControls();
    }

    setupAccessibilityControls() {
        const controls = {
            'high-contrast': () => this.toggleHighContrast(),
            'large-text': () => this.toggleLargeText(),
            'screen-reader': () => this.toggleScreenReader(),
            'reduced-motion': () => this.toggleReducedMotion()
        };

        Object.entries(controls).forEach(([id, handler]) => {
            const checkbox = document.getElementById(id);
            if (checkbox) {
                checkbox.addEventListener('change', handler);
            }
        });
    }

    toggleAccessibilityPanel() {
        const panel = document.getElementById('accessibility-panel');
        if (panel) {
            panel.classList.toggle('open');
        }
    }

    toggleVoicePanel() {
        const panel = document.getElementById('voice-panel');
        if (panel) {
            panel.classList.toggle('open');
            if (panel.classList.contains('open')) {
                this.voiceControl.enable();
            } else {
                this.voiceControl.disable();
            }
        }
    }

    toggleMobileMenu() {
        const menu = document.getElementById('nav-menu');
        const toggle = document.getElementById('mobile-menu-toggle');
        
        if (menu && toggle) {
            menu.classList.toggle('mobile-open');
            toggle.classList.toggle('active');
        }
    }

    toggleHighContrast() {
        document.body.classList.toggle('high-contrast');
        this.saveAccessibilitySettings();
    }

    toggleLargeText() {
        document.body.classList.toggle('large-text');
        this.saveAccessibilitySettings();
    }

    toggleScreenReader() {
        document.body.classList.toggle('screen-reader');
        this.saveAccessibilitySettings();
    }

    toggleReducedMotion() {
        document.body.classList.toggle('reduced-motion');
        this.saveAccessibilitySettings();
    }

    handleFeatureClick(feature) {
        switch (feature) {
            case 'voice':
                this.toggleVoicePanel();
                break;
            case 'ai':
                this.navigation.navigateToSection('ai-assistant');
                break;
            case 'tracking':
                this.navigation.navigateToSection('face-tracking');
                break;
        }
    }

    showDemo() {
        // Create demo modal
        const demoModal = document.createElement('div');
        demoModal.className = 'demo-modal';
        demoModal.innerHTML = `
            <div class="demo-content">
                <div class="demo-header">
                    <h3>AccessiVerse Demo</h3>
                    <button class="demo-close">&times;</button>
                </div>
                <div class="demo-video">
                    <div class="demo-placeholder">
                        <i class="fas fa-play-circle"></i>
                        <p>Demo video would play here</p>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(demoModal);
        
        // Close demo
        demoModal.querySelector('.demo-close').addEventListener('click', () => {
            demoModal.remove();
        });
        
        demoModal.addEventListener('click', (e) => {
            if (e.target === demoModal) {
                demoModal.remove();
            }
        });
    }

    handleScroll() {
        const navbar = document.getElementById('navbar');
        if (navbar) {
            if (window.scrollY > 100) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        }

        // Update active navigation
        this.updateActiveNavigation();
    }

    handleResize() {
        // Handle responsive adjustments
        if (window.innerWidth > 768) {
            const menu = document.getElementById('nav-menu');
            const toggle = document.getElementById('mobile-menu-toggle');
            
            if (menu && toggle) {
                menu.classList.remove('mobile-open');
                toggle.classList.remove('active');
            }
        }
    }

    updateActiveNavigation() {
        const sections = document.querySelectorAll('.section');
        const navLinks = document.querySelectorAll('.nav-link');
        
        let currentSection = 'home';
        
        sections.forEach(section => {
            const rect = section.getBoundingClientRect();
            if (rect.top <= 100 && rect.bottom >= 100) {
                currentSection = section.id;
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.dataset.section === currentSection) {
                link.classList.add('active');
            }
        });
        
        this.currentSection = currentSection;
    }

    loadAccessibilitySettings() {
        const defaultSettings = {
            highContrast: false,
            largeText: false,
            screenReader: false,
            reducedMotion: false
        };
        
        try {
            const saved = localStorage.getItem('accessiVerseSettings');
            return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
        } catch {
            return defaultSettings;
        }
    }

    saveAccessibilitySettings() {
        const settings = {
            highContrast: document.body.classList.contains('high-contrast'),
            largeText: document.body.classList.contains('large-text'),
            screenReader: document.body.classList.contains('screen-reader'),
            reducedMotion: document.body.classList.contains('reduced-motion')
        };
        
        try {
            localStorage.setItem('accessiVerseSettings', JSON.stringify(settings));
        } catch (error) {
            console.error('Failed to save accessibility settings:', error);
        }
    }
}

// Animation Controller
class AnimationController {
    constructor() {
        this.observers = new Map();
    }

    init() {
        this.setupIntersectionObserver();
        this.setupScrollAnimations();
        this.setupHoverAnimations();
    }

    setupIntersectionObserver() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        // Observe elements for animation
        document.querySelectorAll('.feature-item, .ai-feature, .tracking-feature').forEach(el => {
            observer.observe(el);
        });
    }

    setupScrollAnimations() {
        // Parallax effect for hero shapes
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            const shapes = document.querySelectorAll('.shape');
            
            shapes.forEach((shape, index) => {
                const speed = 0.5 + (index * 0.1);
                shape.style.transform = `translateY(${scrolled * speed}px) rotate(${scrolled * 0.1}deg)`;
            });
        });
    }

    setupHoverAnimations() {
        // Button hover effects
        document.querySelectorAll('.btn').forEach(btn => {
            btn.addEventListener('mouseenter', () => {
                btn.style.transform = 'translateY(-3px)';
            });
            
            btn.addEventListener('mouseleave', () => {
                btn.style.transform = 'translateY(0)';
            });
        });

        // Card hover effects
        document.querySelectorAll('.feature-card, .feature-item').forEach(card => {
            card.addEventListener('mouseenter', () => {
                card.style.transform = 'translateY(-10px)';
            });
            
            card.addEventListener('mouseleave', () => {
                card.style.transform = 'translateY(0)';
            });
        });
    }
}

// Navigation Controller
class NavigationController {
    constructor() {
        this.sections = new Map();
    }

    init() {
        this.setupSections();
    }

    setupSections() {
        const sectionElements = document.querySelectorAll('.section');
        sectionElements.forEach(section => {
            this.sections.set(section.id, section);
        });
    }

    navigateToSection(sectionId) {
        const section = this.sections.get(sectionId);
        if (!section) return;

        // Hide all sections
        this.sections.forEach(s => {
            s.classList.remove('active');
        });

        // Show target section
        section.classList.add('active');

        // Update navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.dataset.section === sectionId) {
                link.classList.add('active');
            }
        });

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

// Voice Controller
class VoiceController {
    constructor() {
        this.recognition = null;
        this.synthesis = window.speechSynthesis;
        this.isListening = false;
        this.isEnabled = false;
    }

    init() {
        this.setupVoiceRecognition();
        this.setupVoiceControls();
    }

    setupVoiceRecognition() {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            console.warn('Voice recognition not supported');
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.recognition = new SpeechRecognition();
        
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.lang = 'en-US';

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

    enable() {
        this.isEnabled = true;
        this.showVoiceFeedback('Voice control enabled', 'success');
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
        if (!this.recognition || !this.isEnabled) return;

        try {
            this.recognition.start();
            this.isListening = true;
            this.updateVoiceStatus('Listening...', 'listening');
        } catch (error) {
            console.error('Voice recognition error:', error);
        }
    }

    stopListening() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
            this.isListening = false;
            this.updateVoiceStatus('Stopped listening', 'stopped');
        }
    }

    handleVoiceStart() {
        this.updateVoiceStatus('Listening...', 'listening');
    }

    handleVoiceResult(event) {
        const result = event.results[event.results.length - 1];
        const transcript = result[0].transcript.toLowerCase().trim();
        
        if (result.isFinal) {
            this.processVoiceCommand(transcript);
        }
    }

    handleVoiceError(event) {
        console.error('Voice recognition error:', event.error);
        this.isListening = false;
        this.updateVoiceStatus('Error occurred', 'error');
        this.showVoiceFeedback('Voice recognition error', 'error');
    }

    handleVoiceEnd() {
        this.isListening = false;
        this.updateVoiceStatus('Ready to listen', 'ready');
    }

    processVoiceCommand(transcript) {
        const commands = {
            'go home': () => this.navigateToSection('home'),
            'go to features': () => this.navigateToSection('features'),
            'go to ai': () => this.navigateToSection('ai-assistant'),
            'go to voice': () => this.navigateToSection('voice-control'),
            'go to tracking': () => this.navigateToSection('face-tracking'),
            'go to about': () => this.navigateToSection('about'),
            'enable voice': () => this.enable(),
            'disable voice': () => this.disable(),
            'help': () => this.showVoiceHelp(),
            'speak content': () => this.speakPageContent()
        };

        for (const [command, action] of Object.entries(commands)) {
            if (transcript.includes(command)) {
                action();
                this.showVoiceFeedback(`Executing: ${command}`, 'success');
                return;
            }
        }

        // If no command matched, speak the transcript
        this.speak(transcript);
    }

    navigateToSection(sectionId) {
        if (window.accessiVerse && window.accessiVerse.navigation) {
            window.accessiVerse.navigation.navigateToSection(sectionId);
        }
    }

    speak(text) {
        if (this.synthesis.speaking) {
            this.synthesis.cancel();
        }

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.9;
        utterance.pitch = 1.0;
        utterance.volume = 0.8;

        utterance.onstart = () => {
            this.updateVoiceStatus('Speaking...', 'speaking');
        };

        utterance.onend = () => {
            this.updateVoiceStatus('Ready to listen', 'ready');
        };

        this.synthesis.speak(utterance);
    }

    speakSelectedText() {
        const selectedText = window.getSelection().toString();
        if (selectedText) {
            this.speak(selectedText);
        } else {
            this.speak('No text selected. Please select some text to speak.');
        }
    }

    speakPageContent() {
        const content = document.querySelector('.section.active');
        if (content) {
            this.speak(content.innerText.substring(0, 500) + '...');
        }
    }

    showVoiceHelp() {
        const helpText = 'Available commands: go home, go to features, go to ai, go to voice, go to tracking, go to about, enable voice, disable voice, speak content, help';
        this.speak(helpText);
    }

    updateVoiceStatus(text, status) {
        const statusText = document.getElementById('voice-status-text');
        const statusIndicator = document.getElementById('voice-status-indicator');
        
        if (statusText) statusText.textContent = text;
        if (statusIndicator) statusIndicator.className = `status-indicator ${status}`;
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
}

// Global functions for HTML integration
function openAIChat() {
    window.open('ai-assistant.html', '_blank');
}

function openFaceTracking() {
    window.open('face-tracking.html', '_blank');
}

function toggleVoicePanel() {
    if (window.accessiVerse && window.accessiVerse.voiceControl) {
        window.accessiVerse.toggleVoicePanel();
    }
}

function openDocumentation() {
    window.open('documentation.html', '_blank');
}

function openSupport() {
    window.open('support.html', '_blank');
}

function openAPI() {
    window.open('api.html', '_blank');
}

function openTutorials() {
    window.open('tutorials.html', '_blank');
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    window.accessiVerse = new AccessiVerse();
});
