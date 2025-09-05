// AccessiVerse - Navigation Controller
class NavigationController {
    constructor() {
        this.sections = new Map();
        this.currentSection = 'home';
        this.isNavigating = false;
        this.navigationHistory = [];
        
        this.init();
    }

    init() {
        this.setupSections();
        this.setupEventListeners();
        this.setupKeyboardNavigation();
        this.setupScrollNavigation();
    }

    setupSections() {
        const sectionElements = document.querySelectorAll('.section');
        sectionElements.forEach(section => {
            this.sections.set(section.id, section);
        });
    }

    setupEventListeners() {
        // Navigation links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.dataset.section;
                this.navigateToSection(section);
            });
        });

        // Mobile menu toggle
        const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
        if (mobileMenuToggle) {
            mobileMenuToggle.addEventListener('click', () => {
                this.toggleMobileMenu();
            });
        }

        // Close mobile menu when clicking outside
        document.addEventListener('click', (e) => {
            const navMenu = document.getElementById('nav-menu');
            const mobileToggle = document.getElementById('mobile-menu-toggle');
            
            if (navMenu && mobileToggle && 
                !navMenu.contains(e.target) && 
                !mobileToggle.contains(e.target)) {
                this.closeMobileMenu();
            }
        });

        // Handle window resize
        window.addEventListener('resize', () => {
            this.handleResize();
        });
    }

    setupKeyboardNavigation() {
        document.addEventListener('keydown', (e) => {
            // Handle keyboard shortcuts
            if (e.altKey) {
                switch (e.key) {
                    case '1':
                        e.preventDefault();
                        this.navigateToSection('home');
                        break;
                    case '2':
                        e.preventDefault();
                        this.navigateToSection('features');
                        break;
                    case '3':
                        e.preventDefault();
                        this.navigateToSection('ai-assistant');
                        break;
                    case '4':
                        e.preventDefault();
                        this.navigateToSection('voice-control');
                        break;
                    case '5':
                        e.preventDefault();
                        this.navigateToSection('face-tracking');
                        break;
                    case '6':
                        e.preventDefault();
                        this.navigateToSection('about');
                        break;
                }
            }

            // Handle escape key
            if (e.key === 'Escape') {
                this.closeAllPanels();
                this.closeMobileMenu();
            }
        });
    }

    setupScrollNavigation() {
        let ticking = false;

        const updateActiveNavigation = () => {
            this.updateActiveSection();
            ticking = false;
        };

        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(updateActiveNavigation);
                ticking = true;
            }
        });
    }

    navigateToSection(sectionId, addToHistory = true) {
        if (this.isNavigating) return;
        
        const section = this.sections.get(sectionId);
        if (!section) {
            console.warn(`Section ${sectionId} not found`);
            return;
        }

        this.isNavigating = true;

        // Add to history
        if (addToHistory && sectionId !== this.currentSection) {
            this.navigationHistory.push(this.currentSection);
            if (this.navigationHistory.length > 10) {
                this.navigationHistory.shift();
            }
        }

        // Hide all sections
        this.sections.forEach(s => {
            s.classList.remove('active');
        });

        // Show target section
        section.classList.add('active');

        // Update navigation
        this.updateNavigationLinks(sectionId);

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });

        // Update current section
        this.currentSection = sectionId;

        // Trigger section change event
        this.triggerSectionChange(sectionId);

        // Reset navigating flag
        setTimeout(() => {
            this.isNavigating = false;
        }, 500);
    }

    updateNavigationLinks(activeSectionId) {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.dataset.section === activeSectionId) {
                link.classList.add('active');
            }
        });
    }

    updateActiveSection() {
        const sections = Array.from(this.sections.values());
        let newActiveSection = 'home';

        sections.forEach(section => {
            const rect = section.getBoundingClientRect();
            const isVisible = rect.top <= 100 && rect.bottom >= 100;
            
            if (isVisible) {
                newActiveSection = section.id;
            }
        });

        if (newActiveSection !== this.currentSection) {
            this.currentSection = newActiveSection;
            this.updateNavigationLinks(newActiveSection);
            this.triggerSectionChange(newActiveSection);
        }
    }

    triggerSectionChange(sectionId) {
        const event = new CustomEvent('sectionChange', {
            detail: {
                sectionId: sectionId,
                previousSection: this.navigationHistory[this.navigationHistory.length - 1]
            }
        });
        document.dispatchEvent(event);
    }

    toggleMobileMenu() {
        const navMenu = document.getElementById('nav-menu');
        const mobileToggle = document.getElementById('mobile-menu-toggle');
        
        if (navMenu && mobileToggle) {
            const isOpen = navMenu.classList.contains('mobile-open');
            
            if (isOpen) {
                this.closeMobileMenu();
            } else {
                this.openMobileMenu();
            }
        }
    }

    openMobileMenu() {
        const navMenu = document.getElementById('nav-menu');
        const mobileToggle = document.getElementById('mobile-menu-toggle');
        
        if (navMenu && mobileToggle) {
            navMenu.classList.add('mobile-open');
            mobileToggle.classList.add('active');
            mobileToggle.setAttribute('aria-expanded', 'true');
            
            // Focus first menu item
            const firstLink = navMenu.querySelector('.nav-link');
            if (firstLink) {
                firstLink.focus();
            }
        }
    }

    closeMobileMenu() {
        const navMenu = document.getElementById('nav-menu');
        const mobileToggle = document.getElementById('mobile-menu-toggle');
        
        if (navMenu && mobileToggle) {
            navMenu.classList.remove('mobile-open');
            mobileToggle.classList.remove('active');
            mobileToggle.setAttribute('aria-expanded', 'false');
        }
    }

    closeAllPanels() {
        const panels = document.querySelectorAll('.accessibility-panel, .voice-panel');
        panels.forEach(panel => {
            panel.classList.remove('open');
        });
    }

    handleResize() {
        // Close mobile menu on desktop
        if (window.innerWidth > 768) {
            this.closeMobileMenu();
        }
    }

    // Navigation history methods
    goBack() {
        if (this.navigationHistory.length > 0) {
            const previousSection = this.navigationHistory.pop();
            this.navigateToSection(previousSection, false);
        }
    }

    getCurrentSection() {
        return this.currentSection;
    }

    getNavigationHistory() {
        return [...this.navigationHistory];
    }

    // Section-specific methods
    getSectionElement(sectionId) {
        return this.sections.get(sectionId);
    }

    isSectionActive(sectionId) {
        return this.currentSection === sectionId;
    }

    // Smooth scroll to element within current section
    scrollToElement(selector, offset = 0) {
        const element = document.querySelector(selector);
        if (element) {
            const elementTop = element.getBoundingClientRect().top + window.pageYOffset;
            window.scrollTo({
                top: elementTop - offset,
                behavior: 'smooth'
            });
        }
    }

    // Public API for external use
    navigateToHome() {
        this.navigateToSection('home');
    }

    navigateToFeatures() {
        this.navigateToSection('features');
    }

    navigateToAI() {
        this.navigateToSection('ai-assistant');
    }

    navigateToVoice() {
        this.navigateToSection('voice-control');
    }

    navigateToTracking() {
        this.navigateToSection('face-tracking');
    }

    navigateToAbout() {
        this.navigateToSection('about');
    }
}

// Export for use in main.js
window.NavigationController = NavigationController;
