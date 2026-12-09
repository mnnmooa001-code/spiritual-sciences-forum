/**
 * علوم روحانية حقيقية - Forum JavaScript
 * Handles: Admin login, WhatsApp button, animations, modals, toasts
 */

(function() {
    'use strict';

    // ========================================
    // Configuration
    // ========================================
    const CONFIG = {
        adminCredentials: {
            username: 'admin',
            password: 'admin123'
        },
        whatsappNumber: '212640276750',
        animationDuration: 300,
        toastDuration: 4000
    };

    // ========================================
    // State Management
    // ========================================
    const state = {
        isLoggedIn: false,
        currentAdminTab: 'dashboard',
        statsAnimated: false
    };

    // ========================================
    // DOM Elements Cache
    // ========================================
    const elements = {};

    function cacheElements() {
        elements.loginBtn = document.getElementById('loginBtn');
        elements.loginModal = document.getElementById('loginModal');
        elements.adminModal = document.getElementById('adminModal');
        elements.closeModal = document.getElementById('closeModal');
        elements.closeAdminModal = document.getElementById('closeAdminModal');
        elements.loginForm = document.getElementById('loginForm');
        elements.usernameInput = document.getElementById('username');
        elements.passwordInput = document.getElementById('password');
        elements.togglePassword = document.querySelector('.toggle-password');
        elements.submitBtn = document.getElementById('submitBtn');
        elements.btnText = elements.submitBtn?.querySelector('.btn-text');
        elements.btnLoading = elements.submitBtn?.querySelector('.btn-loading');
        elements.adminTabs = document.querySelectorAll('.admin-tab');
        elements.tabContents = document.querySelectorAll('.tab-content');
        elements.whatsappNumberInput = document.getElementById('whatsappNumber');
        elements.showWhatsAppCheckbox = document.getElementById('showWhatsApp');
        elements.whatsappFloat = document.querySelector('.whatsapp-float');
        elements.statNumbers = document.querySelectorAll('.stat-number[data-count]');
        elements.categoryCards = document.querySelectorAll('.category-card');
        elements.topicRows = document.querySelectorAll('.topic-row');
        elements.settingsForm = document.querySelector('.settings-form');
    }

    // ========================================
    // Utility Functions
    // ========================================
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    function animateValue(element, start, end, duration) {
        const range = end - start;
        const startTime = performance.now();

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(start + range * eased);
            element.textContent = current.toLocaleString('ar-EG');

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }

        requestAnimationFrame(update);
    }

    function showToast(type, title, message) {
        const container = document.getElementById('toastContainer');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <div class="toast-icon">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : type === 'warning' ? 'exclamation-triangle' : 'info-circle'}"></i>
            </div>
            <div class="toast-content">
                <div class="toast-title">${title}</div>
                <div class="toast-message">${message}</div>
            </div>
            <button class="toast-close" aria-label="إغلاق"><i class="fas fa-times"></i></button>
        `;

        container.appendChild(toast);

        // Trigger animation
        requestAnimationFrame(() => toast.classList.add('show'));

        // Close button
        toast.querySelector('.toast-close').addEventListener('click', () => hideToast(toast));

        // Auto hide
        setTimeout(() => hideToast(toast), CONFIG.toastDuration);
    }

    function hideToast(toast) {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), CONFIG.animationDuration);
    }

    // ========================================
    // Modal Management
    // ========================================
    function openModal(modal) {
        if (!modal) return;
        modal.classList.add('active');
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        // Focus first focusable element
        const focusable = modal.querySelector('input, button, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (focusable) focusable.focus();
    }

    function closeModal(modal) {
        if (!modal) return;
        modal.classList.remove('active');
        modal.style.display = 'none';
        document.body.style.overflow = '';
    }

    function closeAllModals() {
        closeModal(elements.loginModal);
        closeModal(elements.adminModal);
    }

    // ========================================
    // Admin Login Logic
    // ========================================
    function handleLogin(event) {
        event.preventDefault();

        const username = elements.usernameInput.value.trim();
        const password = elements.passwordInput.value;

        if (!username || !password) {
            showToast('error', 'خطأ', 'يرجى ملء جميع الحقول');
            return;
        }

        setLoadingState(true);

        // Simulate API call
        setTimeout(() => {
            if (username === CONFIG.adminCredentials.username && password === CONFIG.adminCredentials.password) {
                state.isLoggedIn = true;
                closeModal(elements.loginModal);
                openModal(elements.adminModal);
                showToast('success', 'مرحباً', 'تم تسجيل الدخول بنجاح كمسؤول');
                elements.loginForm.reset();
            } else {
                showToast('error', 'فشل الدخول', 'اسم المستخدم أو كلمة المرور غير صحيحة');
                elements.passwordInput.value = '';
                elements.passwordInput.focus();
            }
            setLoadingState(false);
        }, 800);
    }

    function setLoadingState(loading) {
        if (!elements.submitBtn) return;
        elements.submitBtn.disabled = loading;
        if (elements.btnText) elements.btnText.style.display = loading ? 'none' : 'inline-flex';
        if (elements.btnLoading) elements.btnLoading.style.display = loading ? 'inline-flex' : 'none';
    }

    function togglePasswordVisibility() {
        const type = elements.passwordInput.type === 'password' ? 'text' : 'password';
        elements.passwordInput.type = type;
        const icon = elements.togglePassword.querySelector('i');
        icon.className = type === 'password' ? 'fas fa-eye' : 'fas fa-eye-slash';
    }

    // ========================================
    // Admin Panel Tabs
    // ========================================
    function switchAdminTab(tabName) {
        state.currentAdminTab = tabName;

        elements.adminTabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === tabName);
        });

        elements.tabContents.forEach(content => {
            content.classList.toggle('active', content.id === `tab-${tabName}`);
        });
    }

    // ========================================
    // WhatsApp Button
    // ========================================
    function updateWhatsAppButton() {
        if (!elements.whatsappFloat || !elements.whatsappNumberInput) return;

        const number = elements.whatsappNumberInput.value.replace(/\D/g, '');
        const show = elements.showWhatsAppCheckbox?.checked !== false;

        if (number) {
            elements.whatsappFloat.href = `https://wa.me/${number}`;
        }

        elements.whatsappFloat.style.display = show ? 'flex' : 'none';
    }

    // ========================================
    // Statistics Animation
    // ========================================
    function animateStats() {
        if (state.statsAnimated) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    elements.statNumbers.forEach(stat => {
                        const target = parseInt(stat.dataset.count, 10);
                        animateValue(stat, 0, target, 1500);
                    });
                    state.statsAnimated = true;
                    observer.disconnect();
                }
            });
        }, { threshold: 0.5 });

        const statsSection = document.querySelector('.forum-stats');
        if (statsSection) observer.observe(statsSection);
    }

    // ========================================
    // Category Card Interactions
    // ========================================
    function initCategoryCards() {
        elements.categoryCards.forEach(card => {
            card.addEventListener('click', (e) => {
                if (e.target.closest('.category-link')) return;
                const category = card.dataset.category;
                showToast('info', 'القسم', `جاري التوجه إلى قسم: ${category}`);
            });

            // Keyboard support
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    card.click();
                }
            });

            card.setAttribute('tabindex', '0');
            card.setAttribute('role', 'button');
            card.setAttribute('aria-label', `الدخول إلى قسم ${card.dataset.category}`);
        });
    }

    // ========================================
    // Topic Row Interactions
    // ========================================
    function initTopicRows() {
        elements.topicRows.forEach(row => {
            const titleLink = row.querySelector('.topic-title');
            if (titleLink) {
                titleLink.addEventListener('click', (e) => {
                    e.preventDefault();
                    const title = titleLink.textContent.trim();
                    showToast('info', 'الموضوع', `جاري فتح الموضوع: ${title}`);
                });
            }
        });
    }

    // ========================================
    // Settings Form
    // ========================================
    function handleSettingsSave(event) {
        event.preventDefault();
        updateWhatsAppButton();
        showToast('success', 'تم الحفظ', 'تم حفظ الإعدادات بنجاح');
    }

    // ========================================
    // Scroll Animations
    // ========================================
    function initScrollAnimations() {
        const animatedElements = document.querySelectorAll('.category-card, .stat-card, .notice-card, .admin-stat-card');

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

        animatedElements.forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            observer.observe(el);
        });
    }

    // ========================================
    // Smooth Scroll for Anchor Links
    // ========================================
    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                const targetId = this.getAttribute('href');
                if (targetId === '#') return;

                const target = document.querySelector(targetId);
                if (target) {
                    e.preventDefault();
                    const headerHeight = document.querySelector('.main-header').offsetHeight;
                    const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;

                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });

                    // Update URL without scrolling
                    history.pushState(null, '', targetId);
                }
            });
        });
    }

    // ========================================
    // Header Scroll Effect
    // ========================================
    function initHeaderScrollEffect() {
        const header = document.querySelector('.main-header');
        let lastScroll = 0;

        const handleScroll = debounce(() => {
            const currentScroll = window.pageYOffset;

            if (currentScroll > 100) {
                header.style.boxShadow = 'var(--shadow-xl)';
            } else {
                header.style.boxShadow = 'var(--shadow-lg)';
            }

            lastScroll = currentScroll;
        }, 10);

        window.addEventListener('scroll', handleScroll, { passive: true });
    }

    // ========================================
    // Keyboard Navigation
    // ========================================
    function initKeyboardNavigation() {
        document.addEventListener('keydown', (e) => {
            // Escape to close modals
            if (e.key === 'Escape') {
                closeAllModals();
            }

            // Tab navigation in admin panel
            if (e.key === 'Tab' && elements.adminModal?.classList.contains('active')) {
                const focusableElements = elements.adminModal.querySelectorAll(
                    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
                );
                const firstElement = focusableElements[0];
                const lastElement = focusableElements[focusableElements.length - 1];

                if (e.shiftKey && document.activeElement === firstElement) {
                    e.preventDefault();
                    lastElement.focus();
                } else if (!e.shiftKey && document.activeElement === lastElement) {
                    e.preventDefault();
                    firstElement.focus();
                }
            }
        });
    }

    // ========================================
    // Initialize WhatsApp from Config
    // ========================================
    function initWhatsAppConfig() {
        if (elements.whatsappFloat) {
            elements.whatsappFloat.href = `https://wa.me/${CONFIG.whatsappNumber}`;
        }
        if (elements.whatsappNumberInput) {
            elements.whatsappNumberInput.value = `+${CONFIG.whatsappNumber}`;
        }
    }

    // ========================================
    // Event Listeners
    // ========================================
    function bindEvents() {
        // Login button
        if (elements.loginBtn) {
            elements.loginBtn.addEventListener('click', (e) => {
                e.preventDefault();
                openModal(elements.loginModal);
            });
        }

        // Close modals
        if (elements.closeModal) {
            elements.closeModal.addEventListener('click', () => closeModal(elements.loginModal));
        }
        if (elements.closeAdminModal) {
            elements.closeAdminModal.addEventListener('click', () => closeModal(elements.adminModal));
        }

        // Click outside modal to close
        [elements.loginModal, elements.adminModal].forEach(modal => {
            if (modal) {
                modal.addEventListener('click', (e) => {
                    if (e.target === modal) closeModal(modal);
                });
            }
        });

        // Login form
        if (elements.loginForm) {
            elements.loginForm.addEventListener('submit', handleLogin);
        }

        // Toggle password
        if (elements.togglePassword) {
            elements.togglePassword.addEventListener('click', togglePasswordVisibility);
        }

        // Admin tabs
        elements.adminTabs.forEach(tab => {
            tab.addEventListener('click', () => switchAdminTab(tab.dataset.tab));
        });

        // Settings form
        if (elements.settingsForm) {
            elements.settingsForm.addEventListener('submit', handleSettingsSave);
        }

        // WhatsApp settings
        if (elements.whatsappNumberInput) {
            elements.whatsappNumberInput.addEventListener('input', debounce(updateWhatsAppButton, 300));
        }
        if (elements.showWhatsAppCheckbox) {
            elements.showWhatsAppCheckbox.addEventListener('change', updateWhatsAppButton);
        }

        // Category cards
        initCategoryCards();

        // Topic rows
        initTopicRows();

        // Smooth scroll
        initSmoothScroll();

        // Header scroll effect
        initHeaderScrollEffect();

        // Keyboard navigation
        initKeyboardNavigation();
    }

    // ========================================
    // Main Initialization
    // ========================================
    function init() {
        cacheElements();
        initWhatsAppConfig();
        bindEvents();
        animateStats();
        initScrollAnimations();

        // Check for saved login state
        const savedLogin = localStorage.getItem('adminLoggedIn');
        if (savedLogin === 'true') {
            state.isLoggedIn = true;
        }

        console.log('🕌 علوم روحانية حقيقية - المنتدى جاهز');
        console.log('📱 واتساب:', CONFIG.whatsappNumber);
        console.log('👤 تسجيل دخول المسؤول: admin / admin123');
    }

    // ========================================
    // Start when DOM is ready
    // ========================================
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Export for debugging
    window.SpiritualForum = {
        config: CONFIG,
        state,
        showToast,
        openModal,
        closeModal,
        animateValue
    };

})();