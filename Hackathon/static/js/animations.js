// AccessiVerse - Advanced Animations Controller
class AnimationController {
    constructor() {
        this.animations = new Map();
        this.observers = new Map();
        this.isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        
        this.init();
    }

    init() {
        if (this.isReducedMotion) {
            this.disableAnimations();
            return;
        }
        
        this.setupIntersectionObserver();
        this.setupScrollAnimations();
        this.setupHoverAnimations();
        this.setupParallaxEffects();
        this.setupLoadingAnimations();
        this.setupButtonAnimations();
    }

    setupIntersectionObserver() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.animateElement(entry.target);
                }
            });
        }, observerOptions);

        // Observe elements for scroll animations
        const animatedElements = document.querySelectorAll(`
            .feature-item,
            .ai-feature,
            .tracking-feature,
            .stat-item,
            .feature-card,
            .command-example,
            .message
        `);

        animatedElements.forEach(el => {
            el.classList.add('animate-on-scroll');
            observer.observe(el);
        });
    }

    setupScrollAnimations() {
        let ticking = false;

        const updateScrollAnimations = () => {
            const scrolled = window.pageYOffset;
            const rate = scrolled * -0.5;

            // Parallax for hero shapes
            const shapes = document.querySelectorAll('.shape');
            shapes.forEach((shape, index) => {
                const speed = 0.3 + (index * 0.1);
                const yPos = scrolled * speed;
                const rotation = scrolled * 0.05;
                
                shape.style.transform = `translateY(${yPos}px) rotate(${rotation}deg)`;
            });

            // Parallax for hero content
            const heroContent = document.querySelector('.hero-content');
            if (heroContent) {
                const heroRect = heroContent.getBoundingClientRect();
                if (heroRect.top < window.innerHeight && heroRect.bottom > 0) {
                    const yPos = (scrolled - heroRect.top) * 0.1;
                    heroContent.style.transform = `translateY(${yPos}px)`;
                }
            }

            // Fade in/out for sections
            const sections = document.querySelectorAll('.section');
            sections.forEach(section => {
                const rect = section.getBoundingClientRect();
                const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
                
                if (isVisible) {
                    section.classList.add('in-view');
                } else {
                    section.classList.remove('in-view');
                }
            });

            ticking = false;
        };

        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(updateScrollAnimations);
                ticking = true;
            }
        });
    }

    setupHoverAnimations() {
        // Button hover effects
        document.querySelectorAll('.btn').forEach(btn => {
            btn.addEventListener('mouseenter', () => {
                this.animateButtonHover(btn, true);
            });
            
            btn.addEventListener('mouseleave', () => {
                this.animateButtonHover(btn, false);
            });
        });

        // Card hover effects
        document.querySelectorAll('.feature-card, .feature-item, .ai-feature, .tracking-feature').forEach(card => {
            card.addEventListener('mouseenter', () => {
                this.animateCardHover(card, true);
            });
            
            card.addEventListener('mouseleave', () => {
                this.animateCardHover(card, false);
            });
        });

        // Navigation link hover effects
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('mouseenter', () => {
                this.animateNavLinkHover(link, true);
            });
            
            link.addEventListener('mouseleave', () => {
                this.animateNavLinkHover(link, false);
            });
        });
    }

    setupParallaxEffects() {
        // Create parallax layers
        this.createParallaxLayers();
        
        // Animate floating shapes
        this.animateFloatingShapes();
        
        // Animate gradient backgrounds
        this.animateGradientBackgrounds();
    }

    setupLoadingAnimations() {
        // Loading screen animations
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            this.animateLoadingScreen(loadingScreen);
        }

        // Page transition animations
        this.setupPageTransitions();
    }

    setupButtonAnimations() {
        // Ripple effect for buttons
        document.querySelectorAll('.btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.createRippleEffect(e, btn);
            });
        });

        // Shine effect for buttons
        this.setupShineEffects();
    }

    animateElement(element) {
        const animationType = element.dataset.animation || 'fadeInUp';
        const delay = element.dataset.delay || 0;
        
        setTimeout(() => {
            element.classList.add('animate-in');
            this.triggerAnimation(element, animationType);
        }, delay);
    }

    triggerAnimation(element, type) {
        const animations = {
            'fadeInUp': () => this.fadeInUp(element),
            'fadeInLeft': () => this.fadeInLeft(element),
            'fadeInRight': () => this.fadeInRight(element),
            'scaleIn': () => this.scaleIn(element),
            'slideInUp': () => this.slideInUp(element),
            'bounceIn': () => this.bounceIn(element)
        };

        if (animations[type]) {
            animations[type]();
        }
    }

    fadeInUp(element) {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        
        requestAnimationFrame(() => {
            element.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        });
    }

    fadeInLeft(element) {
        element.style.opacity = '0';
        element.style.transform = 'translateX(-30px)';
        
        requestAnimationFrame(() => {
            element.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
            element.style.opacity = '1';
            element.style.transform = 'translateX(0)';
        });
    }

    fadeInRight(element) {
        element.style.opacity = '0';
        element.style.transform = 'translateX(30px)';
        
        requestAnimationFrame(() => {
            element.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
            element.style.opacity = '1';
            element.style.transform = 'translateX(0)';
        });
    }

    scaleIn(element) {
        element.style.opacity = '0';
        element.style.transform = 'scale(0.8)';
        
        requestAnimationFrame(() => {
            element.style.transition = 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
            element.style.opacity = '1';
            element.style.transform = 'scale(1)';
        });
    }

    slideInUp(element) {
        element.style.opacity = '0';
        element.style.transform = 'translateY(50px)';
        
        requestAnimationFrame(() => {
            element.style.transition = 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1)';
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        });
    }

    bounceIn(element) {
        element.style.opacity = '0';
        element.style.transform = 'scale(0.3)';
        
        requestAnimationFrame(() => {
            element.style.transition = 'all 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
            element.style.opacity = '1';
            element.style.transform = 'scale(1)';
        });
    }

    animateButtonHover(btn, isHover) {
        if (isHover) {
            btn.style.transform = 'translateY(-3px)';
            btn.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.15)';
        } else {
            btn.style.transform = 'translateY(0)';
            btn.style.boxShadow = '';
        }
    }

    animateCardHover(card, isHover) {
        if (isHover) {
            card.style.transform = 'translateY(-10px)';
            card.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.1)';
        } else {
            card.style.transform = 'translateY(0)';
            card.style.boxShadow = '';
        }
    }

    animateNavLinkHover(link, isHover) {
        if (isHover) {
            link.style.transform = 'translateY(-2px)';
            link.style.color = 'var(--primary)';
        } else {
            link.style.transform = 'translateY(0)';
            link.style.color = '';
        }
    }

    createParallaxLayers() {
        const heroSection = document.querySelector('.hero-section');
        if (!heroSection) return;

        // Create multiple parallax layers
        for (let i = 0; i < 3; i++) {
            const layer = document.createElement('div');
            layer.className = `parallax-layer layer-${i + 1}`;
            layer.style.cssText = `
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: linear-gradient(45deg, 
                    rgba(99, 102, 241, ${0.1 - i * 0.02}), 
                    rgba(236, 72, 153, ${0.1 - i * 0.02})
                );
                z-index: ${i};
                pointer-events: none;
            `;
            heroSection.appendChild(layer);
        }
    }

    animateFloatingShapes() {
        const shapes = document.querySelectorAll('.shape');
        shapes.forEach((shape, index) => {
            const delay = index * 0.5;
            const duration = 6 + Math.random() * 4;
            
            shape.style.animation = `float ${duration}s ease-in-out infinite`;
            shape.style.animationDelay = `${delay}s`;
        });
    }

    animateGradientBackgrounds() {
        const gradientElements = document.querySelectorAll('.hero-section, .ai-section, .tracking-section');
        
        gradientElements.forEach(element => {
            let hue = 0;
            
            const animateGradient = () => {
                hue = (hue + 0.5) % 360;
                element.style.background = `linear-gradient(135deg, 
                    hsl(${hue}, 70%, 60%) 0%, 
                    hsl(${(hue + 60) % 360}, 70%, 60%) 100%
                )`;
                requestAnimationFrame(animateGradient);
            };
            
            animateGradient();
        });
    }

    animateLoadingScreen(loadingScreen) {
        const logo = loadingScreen.querySelector('.loading-logo');
        const progressBar = loadingScreen.querySelector('.loading-progress');
        const text = loadingScreen.querySelector('.loading-text');
        
        if (logo) {
            logo.style.animation = 'pulse 2s ease-in-out infinite';
        }
        
        if (progressBar) {
            progressBar.style.animation = 'loading 2s ease-in-out infinite';
        }
        
        if (text) {
            const messages = [
                'Initializing accessibility features...',
                'Loading voice recognition...',
                'Setting up AI assistant...',
                'Preparing face tracking...',
                'Almost ready...'
            ];
            
            let messageIndex = 0;
            setInterval(() => {
                text.textContent = messages[messageIndex];
                messageIndex = (messageIndex + 1) % messages.length;
            }, 400);
        }
    }

    setupPageTransitions() {
        // Smooth transitions between sections
        const sections = document.querySelectorAll('.section');
        
        sections.forEach(section => {
            section.style.transition = 'opacity 0.5s ease-in-out';
        });
    }

    createRippleEffect(event, button) {
        const ripple = document.createElement('span');
        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;
        
        ripple.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            left: ${x}px;
            top: ${y}px;
            background: rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            transform: scale(0);
            animation: ripple 0.6s linear;
            pointer-events: none;
        `;
        
        button.style.position = 'relative';
        button.style.overflow = 'hidden';
        button.appendChild(ripple);
        
        setTimeout(() => {
            ripple.remove();
        }, 600);
    }

    setupShineEffects() {
        const shineElements = document.querySelectorAll('.btn, .feature-card, .nav-link');
        
        shineElements.forEach(element => {
            element.addEventListener('mouseenter', () => {
                this.createShineEffect(element);
            });
        });
    }

    createShineEffect(element) {
        const shine = document.createElement('div');
        shine.style.cssText = `
            position: absolute;
            top: 0;
            left: -100%;
            width: 100%;
            height: 100%;
            background: linear-gradient(90deg, 
                transparent, 
                rgba(255, 255, 255, 0.2), 
                transparent
            );
            transition: left 0.5s;
            pointer-events: none;
        `;
        
        element.style.position = 'relative';
        element.style.overflow = 'hidden';
        element.appendChild(shine);
        
        requestAnimationFrame(() => {
            shine.style.left = '100%';
        });
        
        setTimeout(() => {
            shine.remove();
        }, 500);
    }

    disableAnimations() {
        // Disable all animations for users who prefer reduced motion
        const style = document.createElement('style');
        style.textContent = `
            *, *::before, *::after {
                animation-duration: 0.01ms !important;
                animation-iteration-count: 1 !important;
                transition-duration: 0.01ms !important;
            }
        `;
        document.head.appendChild(style);
    }

    // Public methods for external control
    animateElementById(id, animationType = 'fadeInUp') {
        const element = document.getElementById(id);
        if (element) {
            this.triggerAnimation(element, animationType);
        }
    }

    pauseAnimations() {
        document.body.style.animationPlayState = 'paused';
    }

    resumeAnimations() {
        document.body.style.animationPlayState = 'running';
    }
}

// CSS for animations
const animationStyles = `
    @keyframes float {
        0%, 100% {
            transform: translateY(0px) rotate(0deg);
        }
        50% {
            transform: translateY(-20px) rotate(180deg);
        }
    }
    
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
    
    @keyframes pulse {
        0%, 100% {
            transform: scale(1);
        }
        50% {
            transform: scale(1.05);
        }
    }
    
    @keyframes loading {
        0% {
            width: 0%;
        }
        100% {
            width: 100%;
        }
    }
    
    .animate-on-scroll {
        opacity: 0;
        transform: translateY(30px);
        transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
    }
    
    .animate-on-scroll.animate-in {
        opacity: 1;
        transform: translateY(0);
    }
    
    .in-view {
        opacity: 1;
    }
`;

// Inject animation styles
const styleSheet = document.createElement('style');
styleSheet.textContent = animationStyles;
document.head.appendChild(styleSheet);

// Export for use in main.js
window.AnimationController = AnimationController;
