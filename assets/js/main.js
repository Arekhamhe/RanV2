/**
 * RAN Website - Main JavaScript File
 * Handles dark mode, smooth scroll, form validation, and animations
 */

// ===== DARK MODE FUNCTIONALITY =====
class DarkModeManager {
    constructor() {
        this.init();
    }

    init() {
        // Check for saved theme preference or default to system preference
        const savedTheme = localStorage.getItem('theme');
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        if (savedTheme) {
            this.setTheme(savedTheme);
        } else if (systemPrefersDark) {
            this.setTheme('dark');
        } else {
            this.setTheme('light');
        }

        // Set up toggle event listener
        const toggle = document.getElementById('darkModeToggle');
        if (toggle) {
            toggle.addEventListener('change', () => {
                const newTheme = toggle.checked ? 'dark' : 'light';
                this.setTheme(newTheme);
            });
        }

        // Listen for system theme changes
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (!localStorage.getItem('theme')) {
                this.setTheme(e.matches ? 'dark' : 'light');
            }
        });
    }

    setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        
        const toggle = document.getElementById('darkModeToggle');
        if (toggle) {
            toggle.checked = theme === 'dark';
        }
    }

    getTheme() {
        return document.documentElement.getAttribute('data-theme') || 'light';
    }
}

// ===== SMOOTH SCROLL AND NAVIGATION =====
class NavigationManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupSmoothScroll();
        this.setupActiveNavigation();
        this.setupBackToTop();
    }

    setupSmoothScroll() {
        // Handle navbar links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target) {
                    const navbarHeight = document.querySelector('.navbar').offsetHeight;
                    const targetPosition = target.offsetTop - navbarHeight - 20;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }

    setupActiveNavigation() {
        const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
        const sections = document.querySelectorAll('section[id]');

        const updateActiveNav = () => {
            const scrollPosition = window.scrollY + 100;

            sections.forEach(section => {
                const sectionTop = section.offsetTop;
                const sectionHeight = section.offsetHeight;
                const sectionId = section.getAttribute('id');

                if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                    navLinks.forEach(link => {
                        link.classList.remove('active');
                        if (link.getAttribute('href') === `#${sectionId}`) {
                            link.classList.add('active');
                        }
                    });
                }
            });
        };

        window.addEventListener('scroll', updateActiveNav, { passive: true });
        updateActiveNav(); // Initial call
    }

    setupBackToTop() {
        const backToTopBtn = document.getElementById('backToTop');
        if (!backToTopBtn) return;

        const toggleBackToTop = () => {
            if (window.scrollY > 300) {
                backToTopBtn.style.display = 'block';
                backToTopBtn.style.opacity = '1';
            } else {
                backToTopBtn.style.opacity = '0';
                setTimeout(() => {
                    if (window.scrollY <= 300) {
                        backToTopBtn.style.display = 'none';
                    }
                }, 300);
            }
        };

        window.addEventListener('scroll', toggleBackToTop, { passive: true });
        
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });

        // Initial state
        backToTopBtn.style.display = 'none';
    }
}

// ===== SCROLL ANIMATIONS =====
class ScrollAnimations {
    constructor() {
        this.observerOptions = {
            threshold: 0,
            // Trigger animations slightly before elements enter the viewport
            rootMargin: '0px 0px 150px 0px'
        };
        this.animatedElements = new Set();
        this.init();
    }

    init() {
        this.observer = new IntersectionObserver(this.handleIntersection.bind(this), this.observerOptions);
        this.observeElements();
        this.initParallax();
        this.initCounters();
    }

    observeElements() {
        const elements = document.querySelectorAll('.card, .timeline-item, .hero-content, .section-title, .mission-item, .service-card');
        elements.forEach((el, index) => {
            // Add staggered animation classes
            el.classList.add('animate-on-scroll');
            const delay = Math.min(index * 0.06, 0.3);
            el.style.animationDelay = `${delay}s`;
            this.observer.observe(el);
        });
    }

    handleIntersection(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting && !this.animatedElements.has(entry.target)) {
                this.animateElement(entry.target);
                this.animatedElements.add(entry.target);
            }
        });
    }

    animateElement(element) {
        const animations = ['fadeInUp', 'fadeInLeft', 'fadeInRight', 'zoomIn', 'slideInUp'];
        const randomAnimation = animations[Math.floor(Math.random() * animations.length)];
        
        // Add specific animations based on element type
        if (element.classList.contains('card')) {
            element.classList.add('fadeInUp');
        } else if (element.classList.contains('timeline-item')) {
            element.classList.add('fadeInLeft');
        } else if (element.classList.contains('hero-content')) {
            element.classList.add('fadeInDown');
        } else if (element.classList.contains('section-title')) {
            element.classList.add('zoomIn');
        } else {
            element.classList.add(randomAnimation);
        }

        // Add hover effects
        this.addHoverEffects(element);
    }

    addHoverEffects(element) {
        if (element.classList.contains('card')) {
            element.addEventListener('mouseenter', () => {
                element.style.transform = 'translateY(-15px) scale(1.03)';
                element.style.boxShadow = '0 25px 70px rgba(0, 0, 0, 0.25)';
            });

            element.addEventListener('mouseleave', () => {
                element.style.transform = 'translateY(0) scale(1)';
                element.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.1)';
            });
        }
    }

    initParallax() {
        const parallaxElements = document.querySelectorAll('.parallax-bg');
        
        window.addEventListener('scroll', utils.throttle(() => {
            const scrolled = window.pageYOffset;
            const rate = scrolled * -0.5;
            
            parallaxElements.forEach(element => {
                element.style.transform = `translateY(${rate}px)`;
            });
        }, 50), { passive: true });
    }

    initCounters() {
        const counters = document.querySelectorAll('.counter');
        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.animateCounter(entry.target);
                    counterObserver.unobserve(entry.target);
                }
            });
        });

        counters.forEach(counter => counterObserver.observe(counter));
    }

    animateCounter(element) {
        const target = parseInt(element.getAttribute('data-target'));
        const duration = 2000;
        const increment = target / (duration / 16);
        let current = 0;

        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            element.textContent = Math.floor(current).toLocaleString();
        }, 16);
    }
}

// ===== FORM VALIDATION AND HANDLING =====
class FormManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupMembershipForm();
        this.setupNewsletterForm();
    }

    setupMembershipForm() {
        const form = document.getElementById('membershipForm');
        if (!form) return;

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            if (this.validateMembershipForm(form)) {
                this.handleMembershipSubmission(form);
            }
        });

        // Real-time validation
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('blur', () => {
                this.validateField(input);
            });
            
            input.addEventListener('input', () => {
                this.clearFieldError(input);
            });
        });
    }

    setupNewsletterForm() {
        const form = document.getElementById('newsletterForm');
        if (!form) return;

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const email = form.querySelector('input[type="email"]');
            if (this.validateEmail(email.value)) {
                this.showToast('Success!', 'Thank you for subscribing to our newsletter!', 'success');
                form.reset();
            } else {
                this.showToast('Error', 'Please enter a valid email address.', 'error');
            }
        });
    }

    validateMembershipForm(form) {
        let isValid = true;
        const formData = new FormData(form);

        // Validate required fields
        const requiredFields = ['fullName', 'email', 'phone', 'state'];
        requiredFields.forEach(fieldName => {
            const field = form.querySelector(`[name="${fieldName}"]`);
            if (!formData.get(fieldName) || formData.get(fieldName).trim() === '') {
                this.showFieldError(field, 'This field is required.');
                isValid = false;
            }
        });

        // Validate email
        const email = formData.get('email');
        if (email && !this.validateEmail(email)) {
            const emailField = form.querySelector('[name="email"]');
            this.showFieldError(emailField, 'Please enter a valid email address.');
            isValid = false;
        }

        // Validate phone
        const phone = formData.get('phone');
        if (phone && !this.validatePhone(phone)) {
            const phoneField = form.querySelector('[name="phone"]');
            this.showFieldError(phoneField, 'Please enter a valid phone number.');
            isValid = false;
        }

        return isValid;
    }

    validateField(field) {
        const value = field.value.trim();
        const fieldName = field.getAttribute('name');

        if (field.hasAttribute('required') && !value) {
            this.showFieldError(field, 'This field is required.');
            return false;
        }

        if (fieldName === 'email' && value && !this.validateEmail(value)) {
            this.showFieldError(field, 'Please enter a valid email address.');
            return false;
        }

        if (fieldName === 'phone' && value && !this.validatePhone(value)) {
            this.showFieldError(field, 'Please enter a valid phone number.');
            return false;
        }

        this.clearFieldError(field);
        return true;
    }

    validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    validatePhone(phone) {
        const phoneRegex = /^[\+]?[0-9\s\-\(\)]{10,}$/;
        return phoneRegex.test(phone);
    }

    showFieldError(field, message) {
        this.clearFieldError(field);
        
        field.classList.add('is-invalid');
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'invalid-feedback';
        errorDiv.textContent = message;
        
        field.parentNode.appendChild(errorDiv);
    }

    clearFieldError(field) {
        field.classList.remove('is-invalid');
        const errorDiv = field.parentNode.querySelector('.invalid-feedback');
        if (errorDiv) {
            errorDiv.remove();
        }
    }

    handleMembershipSubmission(form) {
        const formData = new FormData(form);
        const data = Object.fromEntries(formData);
        
        // Create mailto link
        const subject = encodeURIComponent('Membership Application - Re-Orientation Advocates of Nigeria');
        const body = encodeURIComponent(`
Dear RAN Team,

I would like to apply for membership in Re-Orientation Advocates of Nigeria (RAN).

Full Name: ${data.fullName}
Email: ${data.email}
Phone: ${data.phone}
State: ${data.state}
Message: ${data.message || 'N/A'}

Please send me the membership registration form and further details.

Best regards,
${data.fullName}
        `);
        
        const mailtoLink = `mailto:info@ran.ng?subject=${subject}&body=${body}`;
        
        // Show loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Processing...';
        submitBtn.disabled = true;
        
        // Simulate processing delay
        setTimeout(() => {
            window.location.href = mailtoLink;
            
            // Reset button
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            
            // Show success message
            this.showToast(
                'Application Sent!', 
                'Your membership application has been prepared. Please check your email client to send it.',
                'success'
            );
            
            // Reset form
            form.reset();
        }, 1500);
    }

    showToast(title, message, type = 'info') {
        const toastContainer = document.querySelector('.toast-container');
        if (!toastContainer) return;

        const toastId = 'toast-' + Date.now();
        const iconClass = type === 'success' ? 'bi-check-circle-fill text-success' : 
                         type === 'error' ? 'bi-exclamation-triangle-fill text-danger' : 
                         'bi-info-circle-fill text-primary';

        const toastHTML = `
            <div id="${toastId}" class="toast" role="alert" aria-live="assertive" aria-atomic="true">
                <div class="toast-header">
                    <i class="bi ${iconClass} me-2"></i>
                    <strong class="me-auto">${title}</strong>
                    <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
                </div>
                <div class="toast-body">
                    ${message}
                </div>
            </div>
        `;

        toastContainer.insertAdjacentHTML('beforeend', toastHTML);
        
        const toastElement = document.getElementById(toastId);
        const toast = new bootstrap.Toast(toastElement, {
            autohide: true,
            delay: 5000
        });
        
        toast.show();
        
        // Remove toast element after it's hidden
        toastElement.addEventListener('hidden.bs.toast', () => {
            toastElement.remove();
        });
    }
}

// ===== LAZY LOADING =====
class LazyLoader {
    constructor() {
        this.init();
    }

    init() {
        if ('IntersectionObserver' in window) {
            this.setupLazyLoading();
        }
    }

    setupLazyLoading() {
        const lazyImages = document.querySelectorAll('img[data-src]');
        
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy-loading');
                    imageObserver.unobserve(img);
                }
            });
        });

        lazyImages.forEach(img => {
            img.classList.add('lazy-loading');
            imageObserver.observe(img);
        });
    }
}

// ===== PERFORMANCE OPTIMIZATIONS =====
class PerformanceManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupScrollThrottling();
        this.preloadCriticalResources();
    }

    setupScrollThrottling() {
        let ticking = false;
        
        const handleScroll = () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    // Scroll-dependent operations are handled by individual managers
                    ticking = false;
                });
                ticking = true;
            }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
    }

    preloadCriticalResources() {
        // Preload critical hero assets
        const heroBg = new Image();
        heroBg.src = 'assets/img/hero.jpg';

        const outline = new Image();
        outline.src = 'assets/img/nigeria-outline.svg';
    }
}

// ===== ACCESSIBILITY ENHANCEMENTS =====
class AccessibilityManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupKeyboardNavigation();
        this.setupFocusManagement();
        this.setupARIALabels();
    }

    setupKeyboardNavigation() {
        // Handle escape key for modals/dropdowns
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                // Close any open dropdowns
                const openDropdowns = document.querySelectorAll('.dropdown-menu.show');
                openDropdowns.forEach(dropdown => {
                    const toggle = dropdown.previousElementSibling;
                    if (toggle) {
                        bootstrap.Dropdown.getInstance(toggle)?.hide();
                    }
                });
            }
        });
    }

    setupFocusManagement() {
        // Ensure focus is visible for keyboard users
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                document.body.classList.add('keyboard-navigation');
            }
        });

        document.addEventListener('mousedown', () => {
            document.body.classList.remove('keyboard-navigation');
        });
    }

    setupARIALabels() {
        // Add ARIA labels to interactive elements without explicit labels
        const darkModeToggle = document.getElementById('darkModeToggle');
        if (darkModeToggle && !darkModeToggle.getAttribute('aria-label')) {
            darkModeToggle.setAttribute('aria-label', 'Toggle dark mode');
        }

        const backToTopBtn = document.getElementById('backToTop');
        if (backToTopBtn && !backToTopBtn.getAttribute('aria-label')) {
            backToTopBtn.setAttribute('aria-label', 'Back to top');
        }
    }
}

// ===== LOADING ANIMATION MANAGER =====
class LoadingManager {
    constructor() {
        this.init();
    }

    init() {
        this.createLoader();
        this.showLoader();
    }

    createLoader() {
        const loader = document.createElement('div');
        loader.id = 'page-loader';
        loader.innerHTML = `
            <div class="loader-content">
                <div class="loader-logo">
                    <div class="loader-circle"></div>
                    <div class="loader-text">RAN</div>
                </div>
                <div class="loader-progress">
                    <div class="loader-bar"></div>
                </div>
                <div class="loader-message">Loading amazing content...</div>
            </div>
        `;
        document.body.appendChild(loader);
    }

    showLoader() {
        const loader = document.getElementById('page-loader');
        const progressBar = loader.querySelector('.loader-bar');

        const hide = () => {
            window.removeEventListener('load', hide);
            this.hideLoader();
        };

        // Fast progress to full
        requestAnimationFrame(() => {
            progressBar.style.transition = 'width 0.4s ease';
            progressBar.style.width = '100%';
        });

        // Hide on window load or after short timeout
        window.addEventListener('load', hide, { once: true });
        setTimeout(hide, 700);
    }

    hideLoader() {
        const loader = document.getElementById('page-loader');
        loader.style.opacity = '0';
        setTimeout(() => {
            loader.remove();
            document.body.classList.add('loaded');
            this.triggerPageAnimations();
        }, 300);
    }

    triggerPageAnimations() {
        // Trigger animations with minimal stagger for quicker appearance
        const sections = document.querySelectorAll('section');
        sections.forEach((section, index) => {
            setTimeout(() => {
                section.classList.add('section-loaded');
            }, index * 60);
        });
    }
}

// ===== INTERACTIVE ELEMENTS MANAGER =====
class InteractiveManager {
    constructor() {
        this.init();
    }

    init() {
        this.addRippleEffect();
        this.addMagneticEffect();
        this.addTextAnimations();
        this.addParticleEffect();
    }

    addRippleEffect() {
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('btn') || e.target.closest('.btn')) {
                const button = e.target.classList.contains('btn') ? e.target : e.target.closest('.btn');
                const ripple = document.createElement('span');
                const rect = button.getBoundingClientRect();
                const size = Math.max(rect.width, rect.height);
                const x = e.clientX - rect.left - size / 2;
                const y = e.clientY - rect.top - size / 2;

                ripple.style.width = ripple.style.height = size + 'px';
                ripple.style.left = x + 'px';
                ripple.style.top = y + 'px';
                ripple.classList.add('ripple-effect');

                button.appendChild(ripple);
                setTimeout(() => ripple.remove(), 600);
            }
        });
    }

    addMagneticEffect() {
        const magneticElements = document.querySelectorAll('.btn-primary, .card');
        
        magneticElements.forEach(element => {
            element.addEventListener('mousemove', (e) => {
                const rect = element.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                
                element.style.transform = `translate(${x * 0.1}px, ${y * 0.1}px) scale(1.02)`;
            });

            element.addEventListener('mouseleave', () => {
                element.style.transform = 'translate(0, 0) scale(1)';
            });
        });
    }

    addTextAnimations() {
        const animatedTexts = document.querySelectorAll('.animate-text');
        
        animatedTexts.forEach(text => {
            const words = text.textContent.split(' ');
            text.innerHTML = words.map(word => `<span class="word">${word}</span>`).join(' ');
            
            const wordSpans = text.querySelectorAll('.word');
            wordSpans.forEach((word, index) => {
                word.style.animationDelay = `${index * 0.1}s`;
                word.classList.add('word-animate');
            });
        });
    }

    addParticleEffect() {
        const hero = document.querySelector('.hero-section');
        if (hero) {
            for (let i = 0; i < 50; i++) {
                const particle = document.createElement('div');
                particle.classList.add('particle');
                particle.style.left = Math.random() * 100 + '%';
                particle.style.animationDelay = Math.random() * 20 + 's';
                particle.style.animationDuration = (Math.random() * 10 + 10) + 's';
                hero.appendChild(particle);
            }
        }
    }
}

// ===== INITIALIZATION =====
class RanWebsite {
    constructor() {
        this.init();
    }

    init() {
        // Wait for DOM to be fully loaded
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.initializeComponents();
            });
        } else {
            this.initializeComponents();
        }
    }

    initializeComponents() {
        try {
            // Initialize loading animation first
            this.loadingManager = new LoadingManager();
            
            // Initialize all components
            this.darkModeManager = new DarkModeManager();
            this.navigationManager = new NavigationManager();
            this.scrollAnimations = new ScrollAnimations();
            this.formManager = new FormManager();
            this.lazyLoader = new LazyLoader();
            this.performanceManager = new PerformanceManager();
            this.accessibilityManager = new AccessibilityManager();
            this.interactiveManager = new InteractiveManager();

            // Initialize page enhancements
            this.initializePage();

            console.log('RAN Website initialized successfully');
        } catch (error) {
            console.error('Error initializing RAN Website:', error);
        }
    }

    initializePage() {
        // Initialize tooltips if Bootstrap is available
        if (typeof bootstrap !== 'undefined') {
            const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
            tooltipTriggerList.map(tooltipTriggerEl => new bootstrap.Tooltip(tooltipTriggerEl));
        }

        // Defer non-critical enhancements to idle time
        const deferEnhancements = () => {
            try {
                this.enhanceElements();
                this.initCustomCursor();
            } catch (e) { console.warn('Enhancements deferred error:', e); }
        };
        if ('requestIdleCallback' in window) {
            requestIdleCallback(deferEnhancements, { timeout: 1000 });
        } else {
            setTimeout(deferEnhancements, 800);
        }
    }

    enhanceElements() {
        // Add ripple class to buttons
        document.querySelectorAll('.btn').forEach(btn => {
            btn.classList.add('btn-ripple');
        });

        // Add glow effect to featured cards
        document.querySelectorAll('.card').forEach((card, index) => {
            if (index % 3 === 0) {
                card.classList.add('card-glow');
            }
        });

        // Add animate-text class to headings
        document.querySelectorAll('h1, h2').forEach(heading => {
            heading.classList.add('animate-text');
        });
    }

    initCustomCursor() {
        const cursor = document.createElement('div');
        cursor.classList.add('custom-cursor');
        document.body.appendChild(cursor);

        document.addEventListener('mousemove', (e) => {
            cursor.style.left = e.clientX + 'px';
            cursor.style.top = e.clientY + 'px';
        });

        document.addEventListener('mousedown', () => cursor.classList.add('cursor-click'));
        document.addEventListener('mouseup', () => cursor.classList.remove('cursor-click'));
    }
}

// ===== UTILITY FUNCTIONS =====
const utils = {
    // Debounce function for performance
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

    // Throttle function for scroll events
    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    // Format phone number
    formatPhone(phone) {
        const cleaned = phone.replace(/\D/g, '');
        if (cleaned.length === 11 && cleaned.startsWith('0')) {
            return `+234 ${cleaned.slice(1, 4)} ${cleaned.slice(4, 7)} ${cleaned.slice(7)}`;
        }
        return phone;
    },

    // Copy to clipboard
    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {
            console.error('Failed to copy text: ', err);
            return false;
        }
    }
};

// ===== START THE APPLICATION =====
const ranWebsite = new RanWebsite();

// Export for potential external use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { RanWebsite, utils };
}