/**
 * Main JavaScript for Accessible Web Platform
 * Handles accessibility features and general website functionality
 */

class AccessibilityManager {
    constructor() {
        this.isHighContrast = false;
        this.isLargeText = false;
        this.isScreenReader = false;
        this.isKeyboardNav = false;
        this.isDyslexiaFont = false;
        this.isMotionReduced = false;
        
        this.initializeAccessibility();
        this.initializeEventListeners();
        this.loadSettings();
    }

    initializeAccessibility() {
        // Initialize accessibility toolbar buttons
        this.highContrastToggle = document.getElementById('high-contrast-toggle');
        this.largeTextToggle = document.getElementById('large-text-toggle');
        this.screenReaderToggle = document.getElementById('screen-reader-toggle');
        this.keyboardNavToggle = document.getElementById('keyboard-nav-toggle');
        this.dyslexiaToggle = document.getElementById('dyslexia-toggle');
        this.motionReduceToggle = document.getElementById('motion-reduce-toggle');
        this.settingsToggle = document.getElementById('settings-toggle');
        
        // Initialize modals
        this.settingsModal = document.getElementById('settings-modal');
        this.externalFeaturesModal = document.getElementById('external-features-modal');
        
        // Initialize form elements
        this.contactForm = document.querySelector('.contact-form');
        this.customFeatureForm = document.getElementById('custom-feature-form');
    }

    initializeEventListeners() {
        // Accessibility toolbar events
        this.highContrastToggle?.addEventListener('click', () => this.toggleHighContrast());
        this.largeTextToggle?.addEventListener('click', () => this.toggleLargeText());
        this.screenReaderToggle?.addEventListener('click', () => this.toggleScreenReader());
        this.keyboardNavToggle?.addEventListener('click', () => this.toggleKeyboardNav());
        this.dyslexiaToggle?.addEventListener('click', () => this.toggleDyslexiaFont());
        this.motionReduceToggle?.addEventListener('click', () => this.toggleMotionReduce());
        this.settingsToggle?.addEventListener('click', () => this.openSettings());
        
        // Modal events
        this.settingsModal?.addEventListener('click', (e) => this.handleModalClick(e));
        this.externalFeaturesModal?.addEventListener('click', (e) => this.handleModalClick(e));
        
        // Form events
        this.contactForm?.addEventListener('submit', (e) => this.handleContactForm(e));
        this.customFeatureForm?.addEventListener('submit', (e) => this.handleCustomFeatureForm(e));
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => this.handleKeyboardNavigation(e));
        
        // Mobile menu toggle
        const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
        mobileMenuToggle?.addEventListener('click', () => this.toggleMobileMenu());
        
        // Smooth scrolling for navigation links
        document.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', (e) => this.handleSmoothScroll(e));
        });
    }

    toggleHighContrast() {
        this.isHighContrast = !this.isHighContrast;
        document.body.classList.toggle('high-contrast', this.isHighContrast);
        this.updateButtonState(this.highContrastToggle, this.isHighContrast);
        this.announceToScreenReader(`High contrast ${this.isHighContrast ? 'enabled' : 'disabled'}`);
        this.saveSettings();
    }

    toggleLargeText() {
        this.isLargeText = !this.isLargeText;
        document.body.classList.toggle('large-text', this.isLargeText);
        this.updateButtonState(this.largeTextToggle, this.isLargeText);
        this.announceToScreenReader(`Large text ${this.isLargeText ? 'enabled' : 'disabled'}`);
        this.saveSettings();
    }

    toggleScreenReader() {
        this.isScreenReader = !this.isScreenReader;
        this.updateButtonState(this.screenReaderToggle, this.isScreenReader);
        
        if (this.isScreenReader) {
            this.enableScreenReader();
        } else {
            this.disableScreenReader();
        }
        
        this.announceToScreenReader(`Screen reader ${this.isScreenReader ? 'enabled' : 'disabled'}`);
        this.saveSettings();
    }

    toggleKeyboardNav() {
        this.isKeyboardNav = !this.isKeyboardNav;
        document.body.classList.toggle('keyboard-nav', this.isKeyboardNav);
        this.updateButtonState(this.keyboardNavToggle, this.isKeyboardNav);
        this.announceToScreenReader(`Keyboard navigation ${this.isKeyboardNav ? 'enabled' : 'disabled'}`);
        this.saveSettings();
    }

    toggleDyslexiaFont() {
        this.isDyslexiaFont = !this.isDyslexiaFont;
        document.body.classList.toggle('dyslexia-font', this.isDyslexiaFont);
        this.updateButtonState(this.dyslexiaToggle, this.isDyslexiaFont);
        this.announceToScreenReader(`Dyslexia-friendly font ${this.isDyslexiaFont ? 'enabled' : 'disabled'}`);
        this.saveSettings();
    }

    toggleMotionReduce() {
        this.isMotionReduced = !this.isMotionReduced;
        document.body.classList.toggle('motion-reduced', this.isMotionReduced);
        this.updateButtonState(this.motionReduceToggle, this.isMotionReduced);
        this.announceToScreenReader(`Motion reduction ${this.isMotionReduced ? 'enabled' : 'disabled'}`);
        this.saveSettings();
    }

    enableScreenReader() {
        // Add screen reader specific enhancements
        document.querySelectorAll('img').forEach(img => {
            if (!img.alt) {
                img.alt = 'Image';
            }
        });
        
        // Add live region for announcements
        if (!document.getElementById('announcements')) {
            const announcements = document.createElement('div');
            announcements.id = 'announcements';
            announcements.className = 'sr-only';
            announcements.setAttribute('aria-live', 'polite');
            announcements.setAttribute('aria-atomic', 'true');
            document.body.appendChild(announcements);
        }
    }

    disableScreenReader() {
        // Remove screen reader specific enhancements if needed
    }

    updateButtonState(button, isActive) {
        if (button) {
            button.classList.toggle('active', isActive);
            button.setAttribute('aria-pressed', isActive);
        }
    }

    openSettings() {
        this.settingsModal?.classList.remove('hidden');
        this.settingsModal?.setAttribute('aria-hidden', 'false');
        this.settingsModal?.querySelector('.modal-close')?.focus();
    }

    closeSettings() {
        this.settingsModal?.classList.add('hidden');
        this.settingsModal?.setAttribute('aria-hidden', 'true');
    }

    openExternalFeatures() {
        this.externalFeaturesModal?.classList.remove('hidden');
        this.externalFeaturesModal?.setAttribute('aria-hidden', 'false');
        this.externalFeaturesModal?.querySelector('.modal-close')?.focus();
    }

    closeExternalFeatures() {
        this.externalFeaturesModal?.classList.add('hidden');
        this.externalFeaturesModal?.setAttribute('aria-hidden', 'true');
    }

    handleModalClick(e) {
        if (e.target === e.currentTarget || e.target.classList.contains('modal-close')) {
            if (e.currentTarget === this.settingsModal) {
                this.closeSettings();
            } else if (e.currentTarget === this.externalFeaturesModal) {
                this.closeExternalFeatures();
            }
        }
    }

    handleKeyboardNavigation(e) {
        if (e.key === 'Escape') {
            this.closeSettings();
            this.closeExternalFeatures();
        }
        
        if (this.isKeyboardNav) {
            // Enhanced keyboard navigation
            if (e.key === 'Tab') {
                this.handleTabNavigation(e);
            }
        }
    }

    handleTabNavigation(e) {
        const focusableElements = document.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        
        if (e.shiftKey) {
            if (document.activeElement === firstElement) {
                e.preventDefault();
                lastElement.focus();
            }
        } else {
            if (document.activeElement === lastElement) {
                e.preventDefault();
                firstElement.focus();
            }
        }
    }

    handleSmoothScroll(e) {
        e.preventDefault();
        const targetId = e.target.getAttribute('href').substring(1);
        const targetElement = document.getElementById(targetId);
        
        if (targetElement) {
            targetElement.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
            
            // Update focus for accessibility
            targetElement.focus();
        }
    }

    toggleMobileMenu() {
        const navMenu = document.querySelector('.nav-menu');
        const mobileToggle = document.querySelector('.mobile-menu-toggle');
        
        navMenu?.classList.toggle('mobile-open');
        mobileToggle?.setAttribute('aria-expanded', 
            mobileToggle.getAttribute('aria-expanded') === 'false' ? 'true' : 'false'
        );
    }

    handleContactForm(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);
        
        // Basic validation
        if (!data.name || !data.email || !data.message) {
            this.showError('Please fill in all required fields.');
            return;
        }
        
        if (!this.isValidEmail(data.email)) {
            this.showError('Please enter a valid email address.');
            return;
        }
        
        // Simulate form submission
        this.showSuccess('Thank you for your message! We will get back to you soon.');
        e.target.reset();
    }

    handleCustomFeatureForm(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);
        
        if (!data['feature-name'] || !data['feature-url']) {
            this.showError('Please fill in all required fields.');
            return;
        }
        
        // Simulate adding custom feature
        this.showSuccess('Custom feature added successfully!');
        e.target.reset();
        this.closeExternalFeatures();
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    showError(message) {
        this.showNotification(message, 'error');
    }

    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        notification.setAttribute('role', 'alert');
        notification.setAttribute('aria-live', 'polite');
        
        // Style the notification
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '12px 24px',
            borderRadius: '8px',
            color: 'white',
            fontWeight: '500',
            zIndex: '1000',
            maxWidth: '400px',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
        });
        
        if (type === 'error') {
            notification.style.backgroundColor = '#ef4444';
        } else if (type === 'success') {
            notification.style.backgroundColor = '#10b981';
        } else {
            notification.style.backgroundColor = '#3b82f6';
        }
        
        document.body.appendChild(notification);
        
        // Remove notification after 5 seconds
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }

    announceToScreenReader(message) {
        const announcements = document.getElementById('announcements');
        if (announcements) {
            announcements.textContent = message;
        }
    }

    saveSettings() {
        const settings = {
            highContrast: this.isHighContrast,
            largeText: this.isLargeText,
            screenReader: this.isScreenReader,
            keyboardNav: this.isKeyboardNav,
            dyslexiaFont: this.isDyslexiaFont,
            motionReduced: this.isMotionReduced
        };
        
        localStorage.setItem('accessibilitySettings', JSON.stringify(settings));
    }

    loadSettings() {
        const savedSettings = localStorage.getItem('accessibilitySettings');
        if (savedSettings) {
            const settings = JSON.parse(savedSettings);
            
            this.isHighContrast = settings.highContrast || false;
            this.isLargeText = settings.largeText || false;
            this.isScreenReader = settings.screenReader || false;
            this.isKeyboardNav = settings.keyboardNav || false;
            this.isDyslexiaFont = settings.dyslexiaFont || false;
            this.isMotionReduced = settings.motionReduced || false;
            
            // Apply settings
            document.body.classList.toggle('high-contrast', this.isHighContrast);
            document.body.classList.toggle('large-text', this.isLargeText);
            document.body.classList.toggle('keyboard-nav', this.isKeyboardNav);
            document.body.classList.toggle('dyslexia-font', this.isDyslexiaFont);
            document.body.classList.toggle('motion-reduced', this.isMotionReduced);
            
            if (this.isScreenReader) {
                this.enableScreenReader();
            }
            
            // Update button states
            this.updateButtonState(this.highContrastToggle, this.isHighContrast);
            this.updateButtonState(this.largeTextToggle, this.isLargeText);
            this.updateButtonState(this.screenReaderToggle, this.isScreenReader);
            this.updateButtonState(this.keyboardNavToggle, this.isKeyboardNav);
            this.updateButtonState(this.dyslexiaToggle, this.isDyslexiaFont);
            this.updateButtonState(this.motionReduceToggle, this.isMotionReduced);
        }
    }
}

// Global functions for HTML onclick handlers
function launchNoseTracker() {
    // This will be handled by the face tracker integration
    console.log('Launching nose tracker...');
}

function toggleVoiceCommands() {
    if (window.voiceSystem) {
        if (document.getElementById('voice-control-panel')) {
            window.voiceSystem.disable();
            const status = document.getElementById('voice-status');
            if (status) status.textContent = 'Enable Voice';
        } else {
            window.voiceSystem.enable();
            const status = document.getElementById('voice-status');
            if (status) status.textContent = 'Disable Voice';
        }
    } else {
        console.log('Voice system not available');
    }
}

function toggleScreenReader() {
    const status = document.getElementById('screen-reader-status');
    const isEnabled = status.textContent === 'Enable Reader';
    status.textContent = isEnabled ? 'Disable Reader' : 'Enable Reader';
    console.log('Screen reader toggled:', isEnabled);
}

function openExternalFeatures() {
    if (window.accessibilityManager) {
        window.accessibilityManager.openExternalFeatures();
    }
}

function openAccessibilityStatement() {
    alert('Accessibility Statement: This website is designed to be accessible to all users, including those with disabilities. We follow WCAG 2.1 AA guidelines.');
}

function openPrivacyPolicy() {
    alert('Privacy Policy: We respect your privacy and are committed to protecting your personal information.');
}

function openTermsOfService() {
    alert('Terms of Service: By using this website, you agree to our terms and conditions.');
}

function addCustomFeature() {
    console.log('Adding custom feature...');
}

function installFeature(featureName) {
    console.log('Installing feature:', featureName);
    alert(`Installing ${featureName}...`);
}

function configureFeature(featureName) {
    console.log('Configuring feature:', featureName);
    alert(`Configuring ${featureName}...`);
}

function resetSettings() {
    if (confirm('Are you sure you want to reset all settings to default?')) {
        localStorage.removeItem('accessibilitySettings');
        location.reload();
    }
}

function saveSettings() {
    if (window.accessibilityManager) {
        window.accessibilityManager.saveSettings();
        alert('Settings saved successfully!');
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.accessibilityManager = new AccessibilityManager();
    
    // Hide loading indicator
    const loading = document.getElementById('loading');
    if (loading) {
        loading.style.display = 'none';
    }
    
    // Initialize any other components
    console.log('Accessible Web Platform initialized');
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        console.log('Page hidden');
    } else {
        console.log('Page visible');
    }
});

// Handle window resize
window.addEventListener('resize', () => {
    // Handle responsive adjustments if needed
    console.log('Window resized');
});
