/**
 * Smart Community Initiatives - Resident Dashboard Controller
 * Uses shared `js/data-store.js` and `js/auth.js`.
 * Separates Data Functions (load*) from UI Functions (render*).
 */

(function () {
  'use strict';

  let currentAnnouncements = [];
  let currentPolls = [];

  function formatNumber(num) {
    if (typeof num !== 'number' || isNaN(num)) return '0';
    return num.toLocaleString('en-US');
  }

  /**
   * 1. Check Session & Protect Resident Page
   */
  function initSession() {
    if (window.protectResidentPage && !window.protectResidentPage()) {
      return false;
    }
    const user = (window.getCurrentUser && window.getCurrentUser()) || { name: 'Resident User', role: 'resident' };
    const userName = user.name || 'Resident User';

    const greetingEl = document.getElementById('greeting-name');
    const profileNameEl = document.getElementById('profile-name');
    const profileAvatarEl = document.getElementById('profile-avatar');

    if (greetingEl) greetingEl.textContent = `Welcome back, ${userName} 👋`;
    if (profileNameEl) profileNameEl.textContent = userName;
    if (profileAvatarEl) profileAvatarEl.textContent = userName.charAt(0).toUpperCase();
    return true;
  }

  /**
   * 2. Community Overview Stats
   */
  function loadCommunityOverview() {
    const data = window.getCommunity ? window.getCommunity() : { blocks: 8, families: 420, residents: 1280, activeInitiatives: 12 };
    renderCommunityOverview(data);
  }

  function renderCommunityOverview(data) {
    const blocksEl = document.getElementById('stat-blocks');
    const familiesEl = document.getElementById('stat-families');
    const residentsEl = document.getElementById('stat-residents');
    const initiativesEl = document.getElementById('stat-initiatives');

    if (blocksEl) blocksEl.textContent = formatNumber(data.blocks);
    if (familiesEl) familiesEl.textContent = formatNumber(data.families);
    if (residentsEl) residentsEl.textContent = formatNumber(data.residents);
    if (initiativesEl) initiativesEl.textContent = formatNumber(data.activeInitiatives);
  }

  /**
   * 3. Latest Announcements
   */
  function loadAnnouncements() {
    currentAnnouncements = window.getAnnouncements ? window.getAnnouncements() : [];
    renderAnnouncements(currentAnnouncements);
  }

  function renderAnnouncements(announcements) {
    const container = document.getElementById('announcements-container');
    if (!container) return;

    if (!announcements || announcements.length === 0) {
      container.innerHTML = `<div style="padding: 24px; text-align: center; color: var(--color-text-muted);">No announcements available.</div>`;
      return;
    }

    container.innerHTML = '';

    announcements.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'announcement-card';

      const imgHtml = item.image
        ? `<div class="announcement-img-wrap">
             <img src="${item.image}" alt="${escapeHTML(item.title)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentElement.innerHTML='<div class=\\'announcement-img-fallback\\'><svg width=\\'32\\' height=\\'32\\' viewBox=\\'0 0 24 24\\' fill=\\'none\\' stroke=\\'currentColor\\' stroke-width=\\'2\\'><path d=\\'m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\\'/></svg></div>'"/>
           </div>`
        : `<div class="announcement-img-wrap">
             <div class="announcement-img-fallback">
               <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                 <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"></path>
                 <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"></path>
               </svg>
             </div>
           </div>`;

      card.innerHTML = `
        ${imgHtml}
        <div class="announcement-content">
          <div class="announcement-meta">
            <span class="related-tag">${escapeHTML(item.relatedInitiative || 'General Announcement')}</span>
            <span aria-hidden="true">·</span>
            <span>${escapeHTML(item.date || '')}</span>
          </div>
          <h3 class="announcement-title">${escapeHTML(item.title)}</h3>
          <p class="announcement-desc">${escapeHTML(item.shortDescription || item.description || '')}</p>
          <button type="button" class="btn-view" data-action="view-announcement" data-id="${item.id}">
            View
          </button>
        </div>
      `;

      container.appendChild(card);
    });

    container.querySelectorAll('[data-action="view-announcement"]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        openAnnouncementModal(id);
      });
    });
  }

  /**
   * 4. Active Initiatives
   */
  function loadInitiatives() {
    const initiatives = window.getInitiatives ? window.getInitiatives() : [];
    renderInitiatives(initiatives);
  }

  function renderInitiatives(initiatives) {
    const container = document.getElementById('initiatives-container');
    if (!container) return;

    if (!initiatives || initiatives.length === 0) {
      container.innerHTML = `<div style="padding: 24px; text-align: center; color: var(--color-text-muted);">No active initiatives at this time.</div>`;
      return;
    }

    container.innerHTML = '';

    initiatives.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'initiative-item-card';

      let statusClass = 'status-in-progress';
      const statusLower = (item.status || '').toLowerCase();
      if (statusLower.includes('planning') || statusLower.includes('pending')) {
        statusClass = 'status-planning';
      } else if (statusLower.includes('review') || statusLower.includes('proposed') || statusLower.includes('rejected')) {
        statusClass = 'status-under-review';
      } else if (statusLower.includes('approved') || statusLower.includes('completed')) {
        statusClass = 'status-approved';
      }

      card.innerHTML = `
        <div>
          <div class="initiative-top-row">
            <span class="initiative-category">${escapeHTML(item.category || 'Initiative')}</span>
            <span class="status-badge ${statusClass}">${escapeHTML(item.status || 'Active')}</span>
          </div>
          <h3 class="initiative-name">${escapeHTML(item.name)}</h3>
          <p class="initiative-desc">${escapeHTML(item.shortDescription || item.description || '')}</p>
        </div>
        <div class="initiative-date">
          <span>${escapeHTML(item.date || '')}</span>
        </div>
      `;

      container.appendChild(card);
    });
  }

  /**
   * 5. Active Polls
   */
  function loadPolls() {
    currentPolls = window.getPolls ? window.getPolls() : [];
    renderPolls(currentPolls);
  }

  function renderPolls(polls) {
    const container = document.getElementById('polls-container');
    if (!container) return;

    container.innerHTML = '';

    polls.forEach((poll) => {
      const votedOptionId = window.getUserVote ? window.getUserVote(poll.id) : localStorage.getItem(`voted_${poll.id}`);
      const hasVoted = Boolean(votedOptionId);

      const card = document.createElement('div');
      card.className = 'poll-box-card';
      card.id = `poll-card-${poll.id}`;

      const totalVotes = (poll.options || []).reduce((sum, opt) => sum + (Number(opt.votes) || 0), 0);

      let optionsHtml = '';
      (poll.options || []).forEach((opt) => {
        const isChecked = votedOptionId === opt.id;
        const percentage = totalVotes > 0 ? Math.round(((Number(opt.votes) || 0) / totalVotes) * 100) : 0;

        if (hasVoted) {
          optionsHtml += `
            <div class="poll-option-label ${isChecked ? 'is-selected' : ''}">
              <div style="flex: 1;">
                <div style="display: flex; align-items: center; justify-content: space-between;">
                  <span class="poll-option-text">
                    ${escapeHTML(opt.text)} ${isChecked ? '<strong>(Your Vote)</strong>' : ''}
                  </span>
                  <span style="font-size: 0.8rem; font-weight: 600; color: var(--color-primary);">
                    ${percentage}% (${opt.votes || 0})
                  </span>
                </div>
                <div class="poll-result-bar-wrap">
                  <div class="poll-result-bar-fill" style="width: ${percentage}%;"></div>
                </div>
              </div>
            </div>
          `;
        } else {
          optionsHtml += `
            <label class="poll-option-label">
              <input
                type="radio"
                name="poll-${poll.id}"
                value="${opt.id}"
                class="poll-radio"
              />
              <span class="poll-option-text">${escapeHTML(opt.text)}</span>
            </label>
          `;
        }
      });

      const footerHtml = hasVoted
        ? `<div class="poll-voted-msg">
             <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
               <polyline points="20 6 9 17 4 12"></polyline>
             </svg>
             <span>Vote recorded · ${totalVotes} total community votes</span>
           </div>`
        : `<button type="button" class="btn btn-primary poll-vote-btn" data-poll-id="${poll.id}" style="padding: 9px 20px; font-size: 0.875rem;">
             Vote
           </button>`;

      card.innerHTML = `
        <h3 class="poll-question">${escapeHTML(poll.question)}</h3>
        <div class="poll-options-list">
          ${optionsHtml}
        </div>
        <div class="poll-footer">
          <span style="font-size: 0.8rem; color: var(--color-text-subtle);">
            ${hasVoted ? '' : `${totalVotes} residents have voted`}
          </span>
          ${footerHtml}
        </div>
      `;

      container.appendChild(card);
    });

    container.querySelectorAll('.poll-vote-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const pollId = e.currentTarget.getAttribute('data-poll-id');
        handleVote(pollId);
      });
    });
  }

  function handleVote(pollId) {
    const selectedInput = document.querySelector(`input[name="poll-${pollId}"]:checked`);
    if (!selectedInput) {
      alert('Please select an option before casting your vote.');
      return;
    }

    const selectedOptId = selectedInput.value;
    if (window.votePoll) {
      window.votePoll(pollId, selectedOptId);
    }

    loadPolls();
  }

  function openAnnouncementModal(id) {
    const item = currentAnnouncements.find((a) => String(a.id) === String(id));
    if (!item) return;

    const modal = document.getElementById('announcement-modal');
    const titleEl = document.getElementById('modal-ann-title');
    const tagEl = document.getElementById('modal-ann-tag');
    const dateEl = document.getElementById('modal-ann-date');
    const descEl = document.getElementById('modal-ann-desc');
    const detailsEl = document.getElementById('modal-ann-details');
    const imgEl = document.getElementById('modal-ann-image');

    if (titleEl) titleEl.textContent = item.title;
    if (tagEl) tagEl.textContent = item.relatedInitiative || 'General Announcement';
    if (dateEl) dateEl.textContent = item.date || '';
    if (descEl) descEl.textContent = item.shortDescription || '';
    if (detailsEl) detailsEl.textContent = item.details || item.shortDescription || '';

    if (imgEl) {
      if (item.image) {
        imgEl.src = item.image;
        imgEl.style.display = 'block';
      } else {
        imgEl.style.display = 'none';
      }
    }

    if (modal) {
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
    }
  }

  function setupModals() {
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const modalId = e.currentTarget.getAttribute('data-close-modal');
        const modal = modalId
          ? document.getElementById(modalId)
          : e.currentTarget.closest('.modal-backdrop');
        if (modal) {
          modal.classList.remove('is-open');
          modal.setAttribute('aria-hidden', 'true');
        }
      });
    });

    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) {
          backdrop.classList.remove('is-open');
          backdrop.setAttribute('aria-hidden', 'true');
        }
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop.is-open').forEach((modal) => {
          modal.classList.remove('is-open');
          modal.setAttribute('aria-hidden', 'true');
        });
      }
    });

    // Suggest Initiative Modal Form -> saves to shared DataStore
    const suggestForm = document.getElementById('suggest-initiative-form');
    if (suggestForm) {
      suggestForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const titleInput = document.getElementById('suggest-title');
        const categoryInput = document.getElementById('suggest-category');
        const descInput = document.getElementById('suggest-desc');
        const title = titleInput ? titleInput.value.trim() : '';
        const category = categoryInput ? categoryInput.value : 'Community';
        const desc = descInput ? descInput.value.trim() : '';

        if (!title) return;

        if (window.createInitiative) {
          window.createInitiative({
            name: title,
            description: desc,
            shortDescription: desc,
            category: category,
            expectedBenefit: desc || 'Community betterment',
            status: 'Pending'
          });
        }

        if (window.showUserNotice) {
          window.showUserNotice(`Thank you! Your initiative "${title}" has been submitted for review.`, 'success');
        } else {
          alert(`Thank you! Your initiative "${title}" has been submitted for review.`);
        }
        suggestForm.reset();
        const modal = document.getElementById('suggest-initiative-modal');
        if (modal) modal.classList.remove('is-open');
        loadInitiatives();
        loadCommunityOverview();
      });
    }

    // Report Damage Modal Form -> saves to shared DataStore
    const reportForm = document.getElementById('report-damage-form');
    if (reportForm) {
      reportForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const typeSelect = document.getElementById('damage-type');
        const locationInput = document.getElementById('damage-location');
        const detailsInput = document.getElementById('damage-details');
        const dmgType = typeSelect ? typeSelect.value : 'General Maintenance';
        const loc = locationInput ? locationInput.value.trim() : 'Community area';
        const details = detailsInput ? detailsInput.value.trim() : '';

        if (window.createDamageReport) {
          window.createDamageReport({
            damageType: dmgType,
            location: loc,
            block: loc.split(' ')[0] || 'Block C',
            description: details,
            status: 'Pending'
          });
        }

        if (window.showUserNotice) {
          window.showUserNotice(`Report registered successfully for ${loc}! Maintenance staff notified.`, 'success');
        } else {
          alert(`Report registered successfully for ${loc}! Maintenance staff has been notified.`);
        }
        reportForm.reset();
        const modal = document.getElementById('report-damage-modal');
        if (modal) modal.classList.remove('is-open');
      });
    }
  }

  function setupQuickActions() {
    const suggestBtn = document.getElementById('action-suggest');
    if (suggestBtn) {
      suggestBtn.addEventListener('click', () => {
        const modal = document.getElementById('suggest-initiative-modal');
        if (modal) modal.classList.add('is-open');
      });
    }

    const damageBtn = document.getElementById('action-damage');
    if (damageBtn) {
      damageBtn.addEventListener('click', () => {
        const modal = document.getElementById('report-damage-modal');
        if (modal) modal.classList.add('is-open');
      });
    }

    const pollsBtn = document.getElementById('action-polls');
    if (pollsBtn) {
      pollsBtn.addEventListener('click', () => {
        const pollsSection = document.getElementById('polls-section');
        if (pollsSection) {
          pollsSection.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }

    const impactBtn = document.getElementById('action-impact');
    if (impactBtn) {
      impactBtn.addEventListener('click', () => {
        const impactSection = document.getElementById('impact-section');
        if (impactSection) {
          impactSection.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }
  }

  function setupNavigation() {
    const mobileToggle = document.getElementById('portal-mobile-toggle');
    const sidebar = document.getElementById('portal-sidebar');
    const closeSidebarBtn = document.getElementById('close-sidebar-btn');

    if (mobileToggle && sidebar) {
      mobileToggle.addEventListener('click', () => {
        sidebar.classList.toggle('is-open');
      });
    }

    if (closeSidebarBtn && sidebar) {
      closeSidebarBtn.addEventListener('click', () => {
        sidebar.classList.remove('is-open');
      });
    }

    const navLinks = document.querySelectorAll('.portal-nav-item a[href^="#"]');
    navLinks.forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href').substring(1);
        const targetEl = document.getElementById(targetId);

        document.querySelectorAll('.portal-nav-item').forEach((item) => item.classList.remove('active'));
        link.parentElement.classList.add('active');

        if (sidebar && window.innerWidth <= 1024) {
          sidebar.classList.remove('is-open');
        }

        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });

    const damageNavItem = document.getElementById('nav-damage-reports');
    if (damageNavItem) {
      damageNavItem.addEventListener('click', (e) => {
        e.preventDefault();
        const modal = document.getElementById('report-damage-modal');
        if (modal) modal.classList.add('is-open');
      });
    }
  }

  /**
   * 6. Ongoing Community Projects (on Resident Dashboard)
   */
  function loadDashboardProjects() {
    const projectsSection = document.getElementById('projects-section');
    if (!projectsSection || !window.getProjects) return;

    const projects = window.getProjects();
    if (!projects || projects.length === 0) return;

    let listWrap = document.getElementById('dashboard-projects-list');
    if (!listWrap) {
      // Find existing static card inside #projects-section and replace with dynamic container
      const existingCard = projectsSection.querySelector('div[style*="background-color: #FFFFFF"]');
      listWrap = document.createElement('div');
      listWrap.id = 'dashboard-projects-list';
      listWrap.style.cssText = 'display: flex; flex-direction: column; gap: 16px;';
      if (existingCard) {
        existingCard.replaceWith(listWrap);
      } else {
        projectsSection.appendChild(listWrap);
      }
    }

    listWrap.innerHTML = '';
    projects.forEach((proj) => {
      const card = document.createElement('div');
      card.style.cssText =
        'background-color: #FFFFFF; border: 1px solid var(--color-border); border-radius: var(--radius-lg); padding: 28px 24px; box-shadow: var(--shadow-card);';
      card.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px; flex-wrap: wrap; gap: 8px;">
          <div>
            <span class="initiative-category">${escapeHTML(proj.relatedInitiative || 'Community Project')}</span>
            <h3 style="font-size: 1.15rem; font-weight: 700; color: var(--color-text); margin-top: 2px;">${escapeHTML(proj.name)}</h3>
            <p style="color: var(--color-text-muted); font-size: 0.9rem; margin-top: 4px;">${escapeHTML(proj.description)}</p>
          </div>
          <span class="status-badge status-approved">Completed · ${escapeHTML(proj.completionDate || 'Recent')}</span>
        </div>
        <div style="background-color: var(--color-light-green); border-radius: var(--radius-full); height: 8px; width: 100%; overflow: hidden; margin-bottom: 12px;">
          <div style="background-color: var(--color-primary); height: 100%; width: 100%; border-radius: var(--radius-full);"></div>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
          <p style="font-size: 0.85rem; font-weight: 600; color: var(--color-primary); margin: 0;">Impact: ${escapeHTML(proj.communityImpact || 'Tangible neighborhood improvement')}</p>
          <a href="projects.html" class="btn-view" style="text-decoration: none; font-size: 0.8rem;">View Before & After →</a>
        </div>
      `;
      listWrap.appendChild(card);
    });
  }

  /**
   * 7. Community Impact Summary (on Resident Dashboard)
   */
  function loadDashboardImpact() {
    const impactSection = document.getElementById('impact-section');
    if (!impactSection || !window.getImpactReports) return;

    const impact = window.getImpactReports();
    const summary = impact && impact.summary ? impact.summary : null;
    if (!summary) return;

    const pEl = impactSection.querySelector('p');
    if (pEl) {
      pEl.textContent = `Through active resident engagement across 8 blocks and 420 families, our community has planted ${formatNumber(summary.totalTreesPlanted)} trees, recycled ${formatNumber(summary.totalWasteRecycledKg)} kg of waste, conserved ${formatNumber(summary.totalWaterSavedL)} L of water, and saved ${formatNumber(summary.totalEnergySavedKwh)} kWh of energy across ${formatNumber(summary.totalCompletedInitiatives)} completed initiatives.`;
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

  function refreshDashboardData() {
    if (!initSession()) return;
    loadCommunityOverview();
    loadAnnouncements();
    loadInitiatives();
    loadPolls();
    loadDashboardProjects();
    loadDashboardImpact();
  }

  function loadPageData() {
    refreshDashboardData();
    setupModals();
    setupQuickActions();
    setupNavigation();
  }

  window.addEventListener('storage', () => {
    refreshDashboardData();
  });

  document.addEventListener('DOMContentLoaded', () => {
    if (window.initializeDataStore) window.initializeDataStore();
    loadPageData();
  });
})();
