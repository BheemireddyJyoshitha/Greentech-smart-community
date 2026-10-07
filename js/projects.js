/**
 * Smart Community Initiatives - Projects Page Controller
 * Uses shared `js/data-store.js` and `js/auth.js`.
 * Separates Data Functions (loadProjects) from UI Functions (renderProjects).
 */

(function () {
  'use strict';

  /**
   * DATA FUNCTION: Load community projects from shared DataStore
   */
  function loadProjects() {
    const list = window.getProjects ? window.getProjects() : [];
    renderProjects(list);
    return list;
  }

  /**
   * UI FUNCTION: Render projects list to DOM
   */
  function renderProjects(projects = []) {
    const container = document.getElementById('projects-showcase-container');
    if (!container) return;

    container.innerHTML = '';

    projects.forEach((project) => {
      const card = document.createElement('article');
      card.className = 'project-showcase-card';

      card.innerHTML = `
        <div class="project-showcase-header">
          <div>
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
              <span class="role-badge badge-resident" style="font-weight: 700; letter-spacing: 0.06em;">BEFORE → AFTER</span>
              <span class="initiative-category">${escapeHTML(project.relatedInitiative || 'Community Initiative')}</span>
            </div>
            <h2 style="font-size: 1.55rem; font-weight: 700; color: var(--color-text); margin-top: 4px;">
              ${escapeHTML(project.name)}
            </h2>
          </div>
          <div style="text-align: right;">
            <span class="status-badge status-approved">Completed</span>
            <div style="font-size: 0.8rem; color: var(--color-text-subtle); margin-top: 4px;">
              ${escapeHTML(project.completionDate || 'Recent')}
            </div>
          </div>
        </div>

        <p style="color: var(--color-text-muted); font-size: 0.95rem; line-height: 1.6; margin-bottom: 20px;">
          ${escapeHTML(project.description)}
        </p>

        <!-- Visual BEFORE -> AFTER Comparison -->
        <div class="before-after-grid">
          <div class="before-after-column">
            <div class="before-after-label label-before">BEFORE</div>
            <div class="before-after-img-frame">
              <img
                src="${project.beforeImage || '/images/projects/before-garden.jpg'}"
                alt="Before ${escapeHTML(project.name)}"
                loading="lazy"
                referrerpolicy="no-referrer"
                onerror="this.src='/images/projects/before-garden.jpg'"
              />
            </div>
            <div class="before-after-caption">Prior site condition before community intervention.</div>
          </div>

          <div class="before-after-column">
            <div class="before-after-label label-after">AFTER</div>
            <div class="before-after-img-frame">
              <img
                src="${project.afterImage || '/images/projects/after-garden.jpg'}"
                alt="After ${escapeHTML(project.name)}"
                loading="lazy"
                referrerpolicy="no-referrer"
                onerror="this.src='/images/projects/after-garden.jpg'"
              />
            </div>
            <div class="before-after-caption">Completed transformation delivered by resident volunteers.</div>
          </div>
        </div>

        <!-- Community Impact Highlight Box -->
        <div class="project-impact-box">
          <div style="display: flex; align-items: center; gap: 8px; color: var(--color-primary); font-weight: 700; font-size: 0.9rem; margin-bottom: 4px;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
            </svg>
            <span>Community Impact</span>
          </div>
          <div style="font-size: 0.95rem; font-weight: 600; color: var(--color-text);">
            ${escapeHTML(project.communityImpact || 'Tangible neighborhood enhancement')}
          </div>
        </div>
      `;

      container.appendChild(card);
    });
  }

  function setupMobileMenu() {
    const toggle = document.getElementById('portal-mobile-toggle');
    const sidebar = document.getElementById('portal-sidebar');
    if (toggle && sidebar) {
      toggle.addEventListener('click', () => {
        sidebar.classList.toggle('is-open');
      });
    }
  }

  function escapeHTML(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function loadPageData() {
    if (window.protectResidentPage && !window.protectResidentPage()) {
      return;
    }
    loadProjects();
    setupMobileMenu();
  }

  window.addEventListener('storage', () => {
    loadProjects();
  });

  document.addEventListener('DOMContentLoaded', () => {
    if (window.initializeDataStore) window.initializeDataStore();
    loadPageData();
  });
})();
