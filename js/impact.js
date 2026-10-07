/**
 * Smart Community Initiatives - Monthly Impact Page Controller
 * Uses shared `js/data-store.js` and `js/auth.js`.
 * Separates Data Functions (loadImpact) from UI Functions (renderImpact).
 */

(function () {
  'use strict';

  function formatNum(n) {
    if (typeof n !== 'number' || isNaN(n)) return '0';
    return n.toLocaleString('en-US');
  }

  /**
   * DATA FUNCTION: Load impact reports from shared DataStore
   */
  function loadImpact() {
    const data = window.getImpactReports ? window.getImpactReports() : { summary: {}, months: [] };
    renderImpact(data);
    return data;
  }

  /**
   * UI FUNCTION: Render impact summary and monthly timeline
   */
  function renderImpact(data) {
    renderSummary(data.summary || {});
    renderMonthlyTimeline(data.months || []);
  }

  function renderSummary(summary) {
    const treesEl = document.getElementById('summary-trees');
    const wasteEl = document.getElementById('summary-waste');
    const waterEl = document.getElementById('summary-water');
    const energyEl = document.getElementById('summary-energy');
    const volunteersEl = document.getElementById('summary-volunteers');
    const initiativesEl = document.getElementById('summary-initiatives');

    if (treesEl) treesEl.textContent = formatNum(Number(summary.totalTreesPlanted) || 0);
    if (wasteEl) wasteEl.textContent = formatNum(Number(summary.totalWasteRecycledKg) || 0) + ' kg';
    if (waterEl) waterEl.textContent = formatNum(Number(summary.totalWaterSavedL) || 0) + ' L';
    if (energyEl) energyEl.textContent = formatNum(Number(summary.totalEnergySavedKwh) || 0) + ' kWh';
    if (volunteersEl) volunteersEl.textContent = formatNum(Number(summary.totalVolunteers) || 0);
    if (initiativesEl) initiativesEl.textContent = formatNum(Number(summary.totalCompletedInitiatives) || 0);
  }

  function renderMonthlyTimeline(months) {
    const container = document.getElementById('monthly-impact-container');
    if (!container) return;

    container.innerHTML = '';

    months.forEach((m) => {
      const card = document.createElement('div');
      card.className = 'monthly-card';

      const isCompleted = m.status === 'Completed';
      const statusBadge = isCompleted
        ? `<span class="status-badge status-approved">Completed</span>`
        : `<span class="status-badge status-in-progress">In Progress</span>`;

      function createMetricItem(label, value, target, unit = '') {
        const valNum = Number(value) || 0;
        const targetNum = Number(target) || 1;
        const pct = Math.min(Math.round((valNum / targetNum) * 100), 100);
        return `
          <div class="impact-metric-row">
            <div style="display: flex; justify-content: space-between; font-size: 0.9rem; margin-bottom: 4px;">
              <span style="font-weight: 600; color: var(--color-text);">${formatNum(valNum)} ${unit} ${label}</span>
              <span style="color: var(--color-text-muted); font-size: 0.8rem;">Goal: ${formatNum(targetNum)} ${unit} (${pct}%)</span>
            </div>
            <div class="poll-result-bar-wrap" style="height: 7px;">
              <div class="poll-result-bar-fill" style="width: ${pct}%;"></div>
            </div>
          </div>
        `;
      }

      card.innerHTML = `
        <div class="monthly-header">
          <div>
            <span class="initiative-category">Community Record</span>
            <h3 style="font-size: 1.35rem; font-weight: 700; color: var(--color-text); margin-top: 2px;">
              ${escapeHTML(m.month)}
            </h3>
          </div>
          <div>${statusBadge}</div>
        </div>

        <div class="impact-metrics-6grid">
          ${createMetricItem('Trees Planted', m.treesPlanted, m.treesTarget)}
          ${createMetricItem('Waste Recycled', m.wasteRecycledKg, m.wasteTarget, 'kg')}
          ${createMetricItem('Water Saved', m.waterSavedL, m.waterTarget, 'L')}
          ${createMetricItem('Energy Saved', m.energySavedKwh, m.energyTarget, 'kWh')}
          ${createMetricItem('Volunteers', m.volunteers, m.volunteersTarget)}
          ${createMetricItem('Initiatives Completed', m.completedInitiatives, m.completedInitiativesTarget)}
        </div>

        <div style="background-color: #FAFBF9; border: 1px solid var(--color-border-subtle); border-radius: var(--radius-md); padding: 12px 16px; margin-top: 16px;">
          <strong style="color: var(--color-primary); font-size: 0.825rem; text-transform: uppercase; letter-spacing: 0.04em;">Monthly Highlight</strong>
          <p style="color: var(--color-text-muted); font-size: 0.9rem; line-height: 1.5; margin: 2px 0 0 0;">
            ${escapeHTML(m.highlight)}
          </p>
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
    loadImpact();
    setupMobileMenu();
  }

  window.addEventListener('storage', () => {
    loadImpact();
  });

  document.addEventListener('DOMContentLoaded', () => {
    if (window.initializeDataStore) window.initializeDataStore();
    loadPageData();
  });
})();
