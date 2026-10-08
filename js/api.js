/**
 * =============================================================================
 * SMART COMMUNITY INITIATIVES - API ADAPTER LAYER
 * =============================================================================
 * 
 * Bridges page controllers with `js/data-store.js` (the single source of truth
 * in localStorage before Firebase) and `js/auth.js`.
 * =============================================================================
 */

(function (global) {
  'use strict';

  function showUserNotice(message, type = 'info') {
    let noticeContainer = document.getElementById('api-global-notice');
    if (!noticeContainer) {
      noticeContainer = document.createElement('div');
      noticeContainer.id = 'api-global-notice';
      noticeContainer.style.cssText = `
        position: fixed;
        bottom: 24px;
        right: 24px;
        z-index: 9999;
        display: flex;
        flex-direction: column;
        gap: 10px;
        max-width: 420px;
        pointer-events: none;
      `;
      document.body.appendChild(noticeContainer);
    }

    const toast = document.createElement('div');
    const bgColor = type === 'error' ? '#FEF2F2' : type === 'success' ? '#F0FDF4' : '#F0F9FF';
    const borderColor = type === 'error' ? '#FCA5A5' : type === 'success' ? '#86EFAC' : '#BAE6FD';
    const textColor = type === 'error' ? '#991B1B' : type === 'success' ? '#166534' : '#0369A1';
    const icon = type === 'error' ? '⚠️' : type === 'success' ? '✅' : 'ℹ️';

    toast.style.cssText = `
      background-color: ${bgColor};
      border: 1px solid ${borderColor};
      color: ${textColor};
      padding: 12px 18px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.12);
      font-size: 0.875rem;
      font-weight: 500;
      line-height: 1.4;
      pointer-events: auto;
      display: flex;
      align-items: center;
      gap: 10px;
      transition: opacity 0.3s ease, transform 0.3s ease;
    `;
    toast.innerHTML = `<span>${icon}</span><span style="flex:1;">${message}</span>`;
    noticeContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      setTimeout(() => toast.remove(), 350);
    }, 4000);
  }

  function renderLoading() {
    // Synchronous localStorage reads via DataStore do not require spinner flashes
  }

  function renderError(containerId, message = 'Unable to load community data.') {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = `
      <div class="api-error-state" style="background-color: #FEF2F2; border: 1px dashed #FCA5A5; border-radius: 8px; padding: 24px; text-align: center; color: #991B1B;">
        <p style="font-weight: 600; margin-bottom: 4px;">⚠️ Notice</p>
        <p style="font-size: 0.875rem;">${message}</p>
      </div>
    `;
  }

  global.showUserNotice = showUserNotice;
  global.renderLoading = renderLoading;
  global.renderError = renderError;
})(typeof window !== 'undefined' ? window : globalThis);
