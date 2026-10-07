/**
 * Smart Community Initiatives - Landing Page Controller
 * Uses shared `js/data-store.js` and `js/auth.js`.
 * Preserves active login session when user navigates to Home or clicks Logo.
 */

(function () {
  'use strict';

  const elements = {
    blocksCount: document.getElementById('stat-blocks'),
    familiesCount: document.getElementById('stat-families'),
    residentsCount: document.getElementById('stat-residents'),
    initiativesCount: document.getElementById('stat-initiatives'),
    mobileToggle: document.getElementById('mobile-toggle'),
    navMenu: document.getElementById('nav-menu'),
    loginButtons: document.querySelectorAll('[data-action="login"]'),
    exploreButton: document.querySelector('[data-action="explore"]'),
    modalBackdrop: document.getElementById('login-modal'),
    modalCloseBtn: document.getElementById('modal-close-btn')
  };

  function formatNumber(num) {
    if (typeof num !== 'number' || isNaN(num)) return '0';
    return num.toLocaleString('en-US');
  }

  function animateValue(element, targetValue, duration = 1000) {
    if (!element) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      element.textContent = formatNumber(targetValue);
      element.classList.remove('stat-loading');
      return;
    }

    const startTimestamp = performance.now();
    const startValue = 0;

    function step(timestamp) {
      const elapsed = timestamp - startTimestamp;
      const progress = Math.min(elapsed / duration, 1);
      const easeOutProgress = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(startValue + (targetValue - startValue) * easeOutProgress);

      element.textContent = formatNumber(current);
      element.classList.remove('stat-loading');

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        element.textContent = formatNumber(targetValue);
      }
    }

    requestAnimationFrame(step);
  }

  /**
   * DATA FUNCTION: Load community stats from shared DataStore
   */
  function loadCommunityData() {
    const data = window.getCommunity
      ? window.getCommunity()
      : { blocks: 8, families: 420, residents: 1280, activeInitiatives: 12 };
    renderStats(data);
  }

  /**
   * UI FUNCTION: Render statistics to the DOM
   */
  function renderStats(data) {
    if (elements.blocksCount && data.blocks !== undefined) {
      animateValue(elements.blocksCount, data.blocks, 800);
    }
    if (elements.familiesCount && data.families !== undefined) {
      animateValue(elements.familiesCount, data.families, 1000);
    }
    if (elements.residentsCount && data.residents !== undefined) {
      animateValue(elements.residentsCount, data.residents, 1200);
    }
    if (elements.initiativesCount && data.activeInitiatives !== undefined) {
      animateValue(elements.initiativesCount, data.activeInitiatives, 900);
    }
  }

  /**
   * Role-aware Navbar and Hero buttons on Home page:
   * - If nobody is logged in:
   *     Navbar: Login
   *     Hero: Explore Community + Login
   * - If RESIDENT is logged in:
   *     Navbar: My Dashboard + Logout
   *     Hero: My Dashboard (calls goToDashboard)
   * - If ADMIN is logged in:
   *     Navbar: Admin Dashboard + Logout
   *     Hero: Admin Dashboard (calls goToDashboard)
   */
  function syncAuthButtons() {
    const user = window.getCurrentUser ? window.getCurrentUser() : null;
    const navAuthBtn = document.getElementById('nav-auth-btn');
    const navLogoutBtn = document.getElementById('nav-logout-btn');
    const heroAuthBtn = document.getElementById('hero-auth-btn');

    if (!user || !window.isLoggedIn || !window.isLoggedIn()) {
      if (navAuthBtn) {
        navAuthBtn.textContent = 'Login';
        navAuthBtn.setAttribute('href', 'login.html');
        navAuthBtn.onclick = null;
      }
      if (navLogoutBtn) {
        navLogoutBtn.style.display = 'none';
      }
      if (heroAuthBtn) {
        heroAuthBtn.textContent = 'Login';
        heroAuthBtn.setAttribute('href', 'login.html');
        heroAuthBtn.onclick = null;
      }
      return;
    }

    const isAdminUser = user.role === 'admin';
    const targetUrl = isAdminUser ? 'admin-dashboard.html' : 'user-dashboard.html';
    const labelText = isAdminUser ? 'Admin Dashboard' : 'My Dashboard';

    if (navAuthBtn) {
      navAuthBtn.textContent = labelText;
      navAuthBtn.setAttribute('href', targetUrl);
      navAuthBtn.onclick = function (e) {
        if (window.goToDashboard) {
          window.goToDashboard(e);
        }
      };
    }

    if (navLogoutBtn) {
      navLogoutBtn.style.display = 'inline-flex';
      navLogoutBtn.onclick = function () {
        if (window.logout) window.logout();
      };
    }

    if (heroAuthBtn) {
      heroAuthBtn.textContent = labelText;
      heroAuthBtn.setAttribute('href', targetUrl);
      heroAuthBtn.onclick = function (e) {
        if (window.goToDashboard) {
          window.goToDashboard(e);
        }
      };
    }
  }

  function initMobileMenu() {
    if (!elements.mobileToggle || !elements.navMenu) return;

    elements.mobileToggle.addEventListener('click', function () {
      const isExpanded = elements.navMenu.classList.toggle('is-open');
      elements.mobileToggle.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
    });

    const navLinks = elements.navMenu.querySelectorAll('.nav-link');
    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        elements.navMenu.classList.remove('is-open');
        elements.mobileToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  function initLoginModal() {
    if (!elements.modalBackdrop) return;

    function openModal(e) {
      if (e) e.preventDefault();
      elements.modalBackdrop.classList.add('is-open');
      elements.modalBackdrop.setAttribute('aria-hidden', 'false');
      if (elements.modalCloseBtn) elements.modalCloseBtn.focus();
    }

    function closeModal() {
      elements.modalBackdrop.classList.remove('is-open');
      elements.modalBackdrop.setAttribute('aria-hidden', 'true');
    }

    elements.loginButtons.forEach((btn) => {
      btn.addEventListener('click', openModal);
    });

    if (elements.modalCloseBtn) {
      elements.modalCloseBtn.addEventListener('click', closeModal);
    }

    elements.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === elements.modalBackdrop) {
        closeModal();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && elements.modalBackdrop.classList.contains('is-open')) {
        closeModal();
      }
    });
  }

  function initSmoothNavigation() {
    if (elements.exploreButton) {
      elements.exploreButton.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.getElementById('at-a-glance');
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }

    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link[href^="#"]');

    function highlightNavOnScroll() {
      const scrollY = window.pageYOffset + 120;

      sections.forEach((section) => {
        const sectionHeight = section.offsetHeight;
        const sectionTop = section.offsetTop;
        const sectionId = section.getAttribute('id');

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          navLinks.forEach((link) => {
            if (link.getAttribute('href') === `#${sectionId}`) {
              link.classList.add('active');
            } else {
              link.classList.remove('active');
            }
          });
        }
      });
    }

    window.addEventListener('scroll', highlightNavOnScroll, { passive: true });
  }

  function loadPageData() {
    syncAuthButtons();
    loadCommunityData();
    initMobileMenu();
    initLoginModal();
    initSmoothNavigation();
  }

  window.addEventListener('storage', () => {
    syncAuthButtons();
    loadCommunityData();
  });

  function boot() {
    if (window.initializeDataStore) window.initializeDataStore();
    loadPageData();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
