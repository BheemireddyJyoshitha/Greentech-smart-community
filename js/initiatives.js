/**
 * Smart Community Initiatives - Initiatives Page Controller
 * Uses shared `js/data-store.js` and `js/auth.js`.
 * Separates Data Functions (loadInitiatives) from UI Functions (renderInitiatives).
 */

(function () {
  'use strict';

  /**
   * DATA FUNCTION: Load Initiatives from shared DataStore
   */
  function loadInitiatives() {
    const items = window.getInitiatives ? window.getInitiatives() : [];
    renderInitiatives(items);
    return items;
  }

  /**
   * UI FUNCTION: Render Initiatives to DOM
   */
  function renderInitiatives(items) {
    const container = document.getElementById('suggestions-container');
    const countEl = document.getElementById('suggestions-count');
    if (!container) return;

    if (countEl) countEl.textContent = items.length;

    if (items.length === 0) {
      container.innerHTML = `
        <div style="background-color: #FFFFFF; border: 1px dashed var(--color-border); border-radius: var(--radius-lg); padding: 36px; text-align: center; color: var(--color-text-muted);">
          No suggestions submitted yet. Use the form above to propose your first community initiative!
        </div>
      `;
      return;
    }

    container.innerHTML = '';

    items.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'suggestion-item-card';

      let statusBadgeClass = 'status-pending';
      const statusLower = (item.status || '').toLowerCase();
      if (statusLower.includes('approved') || statusLower.includes('progress')) {
        statusBadgeClass = 'status-approved';
      } else if (statusLower.includes('completed')) {
        statusBadgeClass = 'status-completed';
      } else if (statusLower.includes('rejected')) {
        statusBadgeClass = 'status-under-review';
      }

      card.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px; flex-wrap: wrap; gap: 8px;">
          <div>
            <span class="initiative-category">${escapeHTML(item.category || 'General')}</span>
            <h3 style="font-size: 1.15rem; font-weight: 700; color: var(--color-text); margin-top: 2px;">${escapeHTML(item.name)}</h3>
          </div>
          <span class="status-badge ${statusBadgeClass}">${escapeHTML(item.status || 'Pending')}</span>
        </div>
        <p style="font-size: 0.9rem; color: var(--color-text-muted); line-height: 1.5; margin-bottom: 10px;">${escapeHTML(item.description || item.shortDescription || '')}</p>
        <div style="background-color: #FAFBF9; border: 1px solid var(--color-border-subtle); border-radius: var(--radius-md); padding: 10px 14px; margin-bottom: 10px; font-size: 0.85rem;">
          <strong style="color: var(--color-primary);">Expected Benefit:</strong> <span style="color: var(--color-text);">${escapeHTML(item.expectedBenefit || 'Community betterment')}</span>
        </div>
        <div style="font-size: 0.775rem; color: var(--color-text-subtle);">
          Submitted: ${escapeHTML(item.date || 'Recent')}
        </div>
      `;

      container.appendChild(card);
    });
  }

  function setupForm() {
    const form = document.getElementById('initiative-form');
    const alertEl = document.getElementById('form-success-alert');

    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameInput = document.getElementById('init-name');
      const categorySelect = document.getElementById('init-category');
      const descInput = document.getElementById('init-desc');
      const benefitInput = document.getElementById('init-benefit');

      const name = nameInput ? nameInput.value.trim() : '';
      const category = categorySelect ? categorySelect.value : 'Community';
      const description = descInput ? descInput.value.trim() : '';
      const expectedBenefit = benefitInput ? benefitInput.value.trim() : '';

      if (!name || !description || !expectedBenefit) {
        alert('Please fill out all required fields.');
        return;
      }

      const currentUser = window.getCurrentUser ? window.getCurrentUser() : null;

      if (window.createInitiative) {
        window.createInitiative({
          name: name,
          category: category,
          description: description,
          shortDescription: description,
          expectedBenefit: expectedBenefit,
          status: 'Pending',
          submittedBy: currentUser ? currentUser.name : 'Resident'
        });
      }

      form.reset();

      if (alertEl) {
        alertEl.style.display = 'flex';
        setTimeout(() => {
          alertEl.style.display = 'none';
        }, 5000);
      }

      loadInitiatives();

      const suggestionsSection = document.getElementById('my-suggestions-section');
      if (suggestionsSection) {
        suggestionsSection.scrollIntoView({ behavior: 'smooth' });
      }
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
    loadInitiatives();
    setupForm();
    setupMobileMenu();
  }

  window.addEventListener('storage', () => {
    loadInitiatives();
  });

  document.addEventListener('DOMContentLoaded', () => {
    if (window.initializeDataStore) window.initializeDataStore();
    loadPageData();
  });
})();
