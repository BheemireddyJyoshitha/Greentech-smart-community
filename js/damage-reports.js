/**
 * Smart Community Initiatives - Damage Reports Page Controller
 * Uses shared `js/data-store.js` and `js/auth.js`.
 * Separates Data Functions (loadDamageReports) from UI Functions (renderDamageReports).
 */

(function () {
  'use strict';

  /**
   * DATA FUNCTION: Load Damage Reports from shared DataStore
   */
  function loadDamageReports() {
    const items = window.getDamageReports ? window.getDamageReports() : [];
    renderDamageReports(items);
    return items;
  }

  /**
   * UI FUNCTION: Render Damage Reports to DOM
   */
  function renderDamageReports(items) {
    const container = document.getElementById('damage-reports-container');
    const countEl = document.getElementById('reports-count');
    if (!container) return;

    if (countEl) countEl.textContent = items.length;

    if (items.length === 0) {
      container.innerHTML = `
        <div style="background-color: #FFFFFF; border: 1px dashed var(--color-border); border-radius: var(--radius-lg); padding: 36px; text-align: center; color: var(--color-text-muted);">
          No damage reports submitted yet. Use the form above to log maintenance issues in your block!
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
      if (statusLower.includes('progress') || statusLower.includes('accepted')) {
        statusBadgeClass = 'status-planning';
      } else if (statusLower.includes('resolved') || statusLower.includes('completed')) {
        statusBadgeClass = 'status-approved';
      }

      const imgHtml = item.image
        ? `<div style="margin-top: 12px; max-width: 200px; border-radius: var(--radius-md); overflow: hidden; border: 1px solid var(--color-border);">
             <img src="${item.image}" alt="Damage report photo" style="width: 100%; height: auto; display: block;" />
           </div>`
        : '';

      card.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px; flex-wrap: wrap; gap: 8px;">
          <div>
            <span class="initiative-category">${escapeHTML(item.damageType)}</span>
            <h3 style="font-size: 1.15rem; font-weight: 700; color: var(--color-text); margin-top: 2px;">
              ${escapeHTML(item.damageType)} · <span style="color: var(--color-primary);">${escapeHTML(item.block)}</span>
            </h3>
          </div>
          <span class="status-badge ${statusBadgeClass}">${escapeHTML(item.status || 'Pending')}</span>
        </div>
        <div style="font-size: 0.85rem; color: var(--color-text); font-weight: 500; margin-bottom: 6px;">
          📍 Location: ${escapeHTML(item.location || 'Within block')}
        </div>
        <p style="font-size: 0.9rem; color: var(--color-text-muted); line-height: 1.5; margin-bottom: 10px;">${escapeHTML(item.description)}</p>
        ${imgHtml}
        <div style="font-size: 0.775rem; color: var(--color-text-subtle); margin-top: 12px;">
          Reported on: ${escapeHTML(item.date || 'Recent')}
        </div>
      `;

      container.appendChild(card);
    });
  }

  function setupForm() {
    const form = document.getElementById('damage-form');
    const alertEl = document.getElementById('report-success-alert');
    const imageInput = document.getElementById('damage-image');
    const previewContainer = document.getElementById('image-preview-container');
    const previewImg = document.getElementById('image-preview');

    let base64Image = null;

    if (imageInput) {
      imageInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (uploadEvent) => {
            base64Image = uploadEvent.target.result;
            if (previewImg && previewContainer) {
              previewImg.src = base64Image;
              previewContainer.style.display = 'block';
            }
          };
          reader.readAsDataURL(file);
        }
      });
    }

    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const blockSelect = document.getElementById('damage-block');
      const locationInput = document.getElementById('damage-loc');
      const typeSelect = document.getElementById('damage-type');
      const descInput = document.getElementById('damage-desc');

      const block = blockSelect ? blockSelect.value : 'Block C';
      const location = locationInput ? locationInput.value.trim() : '';
      const damageType = typeSelect ? typeSelect.value : 'Broken Street Light';
      const description = descInput ? descInput.value.trim() : '';

      if (!location || !description) {
        alert('Please fill out the location and description of the damage.');
        return;
      }

      if (window.createDamageReport) {
        window.createDamageReport({
          damageType: damageType,
          block: block,
          location: location,
          description: description,
          image: base64Image,
          status: 'Pending'
        });
      }

      form.reset();
      base64Image = null;
      if (previewContainer) previewContainer.style.display = 'none';

      if (alertEl) {
        alertEl.style.display = 'flex';
        setTimeout(() => {
          alertEl.style.display = 'none';
        }, 5000);
      }

      loadDamageReports();

      const reportsSection = document.getElementById('my-reports-section');
      if (reportsSection) {
        reportsSection.scrollIntoView({ behavior: 'smooth' });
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
    loadDamageReports();
    setupForm();
    setupMobileMenu();
  }

  window.addEventListener('storage', () => {
    loadDamageReports();
  });

  document.addEventListener('DOMContentLoaded', () => {
    if (window.initializeDataStore) window.initializeDataStore();
    loadPageData();
  });
})();
