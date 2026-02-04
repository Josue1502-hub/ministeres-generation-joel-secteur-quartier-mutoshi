/**
 * MGJ MUTOSHI TV - AMÉLIORATIONS MODERNES
 * Fichier complémentaire pour ajouter des fonctionnalités avancées
 */

// ============================================================================
// 1. ANIMATIONS AU SCROLL (Intersection Observer)
// ============================================================================

function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');
                // Optionnel: arrêter d'observer après animation
                // observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observer tous les éléments avec la classe animate-on-scroll
    document.querySelectorAll('.animate-on-scroll').forEach(el => {
        observer.observe(el);
    });
}

// ============================================================================
// 2. SMOOTH SCROLL AMÉLIORÉ
// ============================================================================

function enhanceSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            
            if (href === '#') return;
            
            e.preventDefault();
            
            const target = document.querySelector(href);
            if (target) {
                const headerHeight = document.querySelector('.header').offsetHeight;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight - 20;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
                
                // Mise à jour de l'URL sans recharger
                history.pushState(null, null, href);
            }
        });
    });
}

// ============================================================================
// 3. HEADER SCROLL EFFECTS
// ============================================================================

function initHeaderScrollEffects() {
    const header = document.querySelector('.header');
    let lastScroll = 0;
    
    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        
        // Ajouter/retirer la classe scrolled
        if (currentScroll > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        
        // Auto-hide header on scroll down
        if (currentScroll > lastScroll && currentScroll > 500) {
            header.style.transform = 'translateY(-100%)';
        } else {
            header.style.transform = 'translateY(0)';
        }
        
        header.style.transition = 'transform 0.3s ease, background 0.3s ease';
        lastScroll = currentScroll;
    });
}

// ============================================================================
// 4. PARALLAX EFFECT
// ============================================================================

function initParallaxEffect() {
    const hero = document.querySelector('.hero');
    
    if (hero) {
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            const rate = scrolled * 0.5;
            
            hero.style.transform = `translate3d(0, ${rate}px, 0)`;
        });
    }
}

// ============================================================================
// 5. THEME TOGGLE (Dark/Light Mode)
// ============================================================================

function initThemeToggle() {
    // Créer le bouton toggle
    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'theme-toggle';
    toggleBtn.innerHTML = '<i class="fas fa-moon"></i>';
    toggleBtn.setAttribute('aria-label', 'Basculer le thème');
    toggleBtn.setAttribute('title', 'Changer de thème');
    
    document.body.appendChild(toggleBtn);
    
    // Charger le thème sauvegardé
    const savedTheme = localStorage.getItem('theme') || 'dark';
    if (savedTheme === 'light') {
        document.body.classList.add('light-theme');
        toggleBtn.innerHTML = '<i class="fas fa-sun"></i>';
    }
    
    // Toggle theme
    toggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('light-theme');
        
        if (document.body.classList.contains('light-theme')) {
            toggleBtn.innerHTML = '<i class="fas fa-sun"></i>';
            localStorage.setItem('theme', 'light');
        } else {
            toggleBtn.innerHTML = '<i class="fas fa-moon"></i>';
            localStorage.setItem('theme', 'dark');
        }
    });
}

// ============================================================================
// 6. VIDEO CARDS LAZY LOADING
// ============================================================================

function initLazyLoading() {
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    if (img.dataset.src) {
                        img.src = img.dataset.src;
                        img.removeAttribute('data-src');
                    }
                    observer.unobserve(img);
                }
            });
        });

        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }
}

// ============================================================================
// 7. FORM VALIDATION AMÉLIORÉE
// ============================================================================

function enhanceFormValidation() {
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
        const inputs = form.querySelectorAll('input, textarea');
        
        inputs.forEach(input => {
            // Validation en temps réel
            input.addEventListener('blur', () => {
                validateInput(input);
            });
            
            // Supprimer l'erreur lors de la saisie
            input.addEventListener('input', () => {
                if (input.classList.contains('error')) {
                    input.classList.remove('error');
                    removeErrorMessage(input);
                }
            });
        });
    });
}

function validateInput(input) {
    const value = input.value.trim();
    let isValid = true;
    let errorMessage = '';
    
    if (input.hasAttribute('required') && !value) {
        isValid = false;
        errorMessage = 'Ce champ est requis';
    } else if (input.type === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            isValid = false;
            errorMessage = 'Email invalide';
        }
    } else if (input.type === 'tel' && value) {
        const phoneRegex = /^[\d\s\+\-\(\)]+$/;
        if (!phoneRegex.test(value)) {
            isValid = false;
            errorMessage = 'Numéro de téléphone invalide';
        }
    }
    
    if (!isValid) {
        input.classList.add('error');
        showErrorMessage(input, errorMessage);
    } else {
        input.classList.remove('error');
        removeErrorMessage(input);
    }
    
    return isValid;
}

function showErrorMessage(input, message) {
    removeErrorMessage(input);
    
    const error = document.createElement('small');
    error.className = 'error-message';
    error.style.color = 'var(--danger-color)';
    error.style.display = 'block';
    error.style.marginTop = '5px';
    error.textContent = message;
    
    input.parentElement.appendChild(error);
}

function removeErrorMessage(input) {
    const error = input.parentElement.querySelector('.error-message');
    if (error) {
        error.remove();
    }
}

// ============================================================================
// 8. COUNTER ANIMATION POUR LES STATS
// ============================================================================

function initCounterAnimation() {
    const counters = document.querySelectorAll('[data-count]');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const target = parseInt(counter.getAttribute('data-count'));
                const duration = 2000; // 2 secondes
                const increment = target / (duration / 16); // 60 FPS
                let current = 0;
                
                const updateCounter = () => {
                    current += increment;
                    if (current < target) {
                        counter.textContent = Math.floor(current).toLocaleString();
                        requestAnimationFrame(updateCounter);
                    } else {
                        counter.textContent = target.toLocaleString();
                    }
                };
                
                updateCounter();
                observer.unobserve(counter);
            }
        });
    }, { threshold: 0.5 });
    
    counters.forEach(counter => observer.observe(counter));
}

// ============================================================================
// 9. TOAST NOTIFICATIONS AMÉLIORÉES
// ============================================================================

function showToastEnhanced(message, type = 'info', duration = 3000) {
    const container = document.getElementById('toastContainer') || createToastContainer();
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    
    toast.innerHTML = `
        <i class="fas ${icons[type] || icons.info}"></i>
        <span>${message}</span>
        <button class="toast-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    toast.style.cssText = `
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 15px 20px;
        margin-bottom: 10px;
        border-radius: 10px;
        color: white;
        font-size: 0.9rem;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        cursor: pointer;
    `;
    
    container.appendChild(toast);
    
    // Auto-remove
    setTimeout(() => {
        toast.style.animation = 'slide-out-right 0.4s ease-out';
        setTimeout(() => toast.remove(), 400);
    }, duration);
    
    // Remove on click
    toast.addEventListener('click', () => toast.remove());
}

function createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toastContainer';
    container.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        z-index: 10000;
        max-width: 400px;
    `;
    document.body.appendChild(container);
    return container;
}

// ============================================================================
// 10. MODAL AMÉLIORÉ AVEC KEYBOARD NAVIGATION
// ============================================================================

function enhanceModals() {
    const modals = document.querySelectorAll('.modal');
    
    modals.forEach(modal => {
        // Close on ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.style.display !== 'none') {
                closeModal(modal);
            }
        });
        
        // Close on backdrop click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal(modal);
            }
        });
        
        // Trap focus inside modal
        const focusableElements = modal.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        if (focusableElements.length > 0) {
            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];
            
            modal.addEventListener('keydown', (e) => {
                if (e.key === 'Tab') {
                    if (e.shiftKey) {
                        if (document.activeElement === firstElement) {
                            lastElement.focus();
                            e.preventDefault();
                        }
                    } else {
                        if (document.activeElement === lastElement) {
                            firstElement.focus();
                            e.preventDefault();
                        }
                    }
                }
            });
        }
    });
}

function closeModal(modal) {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// ============================================================================
// 11. COPY TO CLIPBOARD FUNCTIONALITY
// ============================================================================

function initCopyButtons() {
    document.querySelectorAll('[data-copy]').forEach(btn => {
        btn.addEventListener('click', async () => {
            const textToCopy = btn.getAttribute('data-copy') || btn.textContent;
            
            try {
                await navigator.clipboard.writeText(textToCopy);
                showToastEnhanced('Copié dans le presse-papier !', 'success', 2000);
                
                // Visual feedback
                const originalHTML = btn.innerHTML;
                btn.innerHTML = '<i class="fas fa-check"></i>';
                setTimeout(() => {
                    btn.innerHTML = originalHTML;
                }, 1500);
            } catch (err) {
                showToastEnhanced('Erreur lors de la copie', 'error');
            }
        });
    });
}

// ============================================================================
// 12. PROGRESS BAR POUR DONATION GOAL
// ============================================================================

function updateDonationProgress() {
    const goalElement = document.getElementById('donationGoal');
    if (!goalElement) return;
    
    const goalText = goalElement.textContent;
    const percentage = parseInt(goalText);
    
    if (!isNaN(percentage)) {
        const progressBar = document.createElement('div');
        progressBar.style.cssText = `
            width: 100%;
            height: 8px;
            background: rgba(255, 255, 255, 0.1);
            border-radius: 10px;
            margin-top: 10px;
            overflow: hidden;
        `;
        
        const progress = document.createElement('div');
        progress.style.cssText = `
            height: 100%;
            background: var(--gradient);
            border-radius: 10px;
            width: 0%;
            transition: width 1.5s cubic-bezier(0.65, 0, 0.35, 1);
        `;
        
        progressBar.appendChild(progress);
        
        const parent = goalElement.closest('.stat-card');
        if (parent && !parent.querySelector('.progress-bar')) {
            progressBar.className = 'progress-bar';
            parent.appendChild(progressBar);
            
            // Animate progress
            setTimeout(() => {
                progress.style.width = `${Math.min(percentage, 100)}%`;
            }, 100);
        }
    }
}

// ============================================================================
// 13. SEARCH FUNCTIONALITY
// ============================================================================

function initSearchFunctionality() {
    const searchBtn = document.querySelector('.btn-search');
    if (!searchBtn) return;
    
    searchBtn.addEventListener('click', () => {
        const searchOverlay = createSearchOverlay();
        document.body.appendChild(searchOverlay);
        setTimeout(() => {
            searchOverlay.querySelector('input').focus();
        }, 100);
    });
}

function createSearchOverlay() {
    const overlay = document.createElement('div');
    overlay.className = 'search-overlay';
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.95);
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
        animation: fade-in 0.3s ease-out;
    `;
    
    overlay.innerHTML = `
        <div style="width: 90%; max-width: 600px;">
            <input type="search" 
                   placeholder="Rechercher des émissions, enseignements..." 
                   style="width: 100%; padding: 20px 25px; font-size: 1.2rem; 
                          background: rgba(255,255,255,0.1); border: 2px solid rgba(255,255,255,0.2);
                          border-radius: 15px; color: white;" />
            <button onclick="this.closest('.search-overlay').remove()" 
                    style="position: absolute; top: 20px; right: 20px; 
                           background: none; border: none; color: white; 
                           font-size: 2rem; cursor: pointer;">
                <i class="fas fa-times"></i>
            </button>
            <div class="search-results" style="margin-top: 20px; color: white;">
                <!-- Results will appear here -->
            </div>
        </div>
    `;
    
    // Close on ESC
    overlay.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            overlay.remove();
        }
    });
    
    // Close on backdrop click
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
            overlay.remove();
        }
    });
    
    return overlay;
}

// ============================================================================
// 14. PERFORMANCE MONITORING
// ============================================================================

function monitorPerformance() {
    if ('PerformanceObserver' in window) {
        // Monitor Largest Contentful Paint
        const lcpObserver = new PerformanceObserver((list) => {
            const entries = list.getEntries();
            const lastEntry = entries[entries.length - 1];
            console.log('LCP:', lastEntry.renderTime || lastEntry.loadTime);
        });
        
        lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
        
        // Monitor First Input Delay
        const fidObserver = new PerformanceObserver((list) => {
            const entries = list.getEntries();
            entries.forEach(entry => {
                console.log('FID:', entry.processingStart - entry.startTime);
            });
        });
        
        fidObserver.observe({ entryTypes: ['first-input'] });
    }
}

// ============================================================================
// 15. SERVICE WORKER POUR PWA (OPTIONNEL)
// ============================================================================

function initServiceWorker() {
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js')
                .then(reg => console.log('Service Worker enregistré:', reg))
                .catch(err => console.log('Erreur Service Worker:', err));
        });
    }
}

// ============================================================================
// INITIALISATION GLOBALE
// ============================================================================

document.addEventListener('DOMContentLoaded', function() {
    console.log('🎨 Initialisation des améliorations modernes...');
    
    // Initialiser toutes les fonctionnalités
    initScrollAnimations();
    enhanceSmoothScroll();
    initHeaderScrollEffects();
    initParallaxEffect();
    initThemeToggle();
    initLazyLoading();
    enhanceFormValidation();
    initCounterAnimation();
    enhanceModals();
    initCopyButtons();
    updateDonationProgress();
    initSearchFunctionality();
    
    // Performance monitoring (seulement en développement)
    if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
        monitorPerformance();
    }
    
    // Ajouter les classes d'animation aux sections
    document.querySelectorAll('.section > .container > *').forEach(el => {
        if (!el.classList.contains('animate-on-scroll')) {
            el.classList.add('animate-on-scroll');
        }
    });
    
    console.log('✅ Améliorations chargées avec succès !');
});

// ============================================================================
// EXPORTS POUR UTILISATION GLOBALE
// ============================================================================

window.MGJEnhancements = {
    showToast: showToastEnhanced,
    validateInput,
    closeModal
};
