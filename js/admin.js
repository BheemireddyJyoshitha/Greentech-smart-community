/**
 * Smart Community Initiatives - Administrator Controller
 * Uses shared `js/data-store.js` and `js/auth.js`.
 * Separates Data Functions (load*) from UI Functions (render*).
 */

(function () {
  'use strict';

  const tableRefreshers = [];

  /**
   * 1. ADMIN DASHBOARD STATS
   */
  function loadDashboardStats() {
    const community = window.getCommunity ? window.getCommunity() : { blocks: 8, families: 420, residents: 1280, activeInitiatives: 12 };
    const suggestions = window.getInitiatives ? window.getInitiatives() : [];
    const damageReports = window.getDamageReports ? window.getDamageReports() : [];
    const polls = window.getPolls ? window.getPolls() : [];

    const stats = {
      blocks: community.blocks || 8,
      families: community.families || 420,
      residents: community.residents || 1280,
      activeInitiatives: suggestions.length || community.activeInitiatives || 12,
      pendingSuggestions: suggestions.filter((s) => {
        const st = (s.status || '').toLowerCase();
        return st === 'pending' || st === 'under review' || st === 'planning';
      }).length,
      pendingDamage: damageReports.filter((r) => (r.status || '').toLowerCase() === 'pending').length,
      activePolls: polls.length
    };

    renderDashboardStats(stats);
    return stats;
  }

  function renderDashboardStats(stats) {
    const blocksEl = document.getElementById('stat-blocks');
    const familiesEl = document.getElementById('stat-families');
    const residentsEl = document.getElementById('stat-residents');
    const initiativesEl = document.getElementById('stat-initiatives');
    const pendingSugEl = document.getElementById('stat-pending-sug');
    const pendingDamageEl = document.getElementById('stat-pending-damage');
    const activePollsEl = document.getElementById('stat-active-polls');

    if (blocksEl) blocksEl.textContent = stats.blocks.toLocaleString();
    if (familiesEl) familiesEl.textContent = stats.families.toLocaleString();
    if (residentsEl) residentsEl.textContent = stats.residents.toLocaleString();
    if (initiativesEl) initiativesEl.textContent = stats.activeInitiatives.toLocaleString();
    if (pendingSugEl) pendingSugEl.textContent = stats.pendingSuggestions;
    if (pendingDamageEl) pendingDamageEl.textContent = stats.pendingDamage;
    if (activePollsEl) activePollsEl.textContent = stats.activePolls;
  }

  /**
   * 2. TAB MANAGEMENT IN admin-manage.html
   */
  function initAdminTabs() {
    const tabButtons = document.querySelectorAll('[data-tab-target]');
    const tabPanels = document.querySelectorAll('.admin-tab-panel');

    if (tabButtons.length === 0) return;

    function activateTab(tabId) {
      tabButtons.forEach((btn) => {
        if (btn.getAttribute('data-tab-target') === tabId) {
          btn.classList.add('is-active');
        } else {
          btn.classList.remove('is-active');
        }
      });

      tabPanels.forEach((panel) => {
        if (panel.id === `tab-${tabId}`) {
          panel.classList.add('is-active');
        } else {
          panel.classList.remove('is-active');
        }
      });
    }

    tabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-tab-target');
        activateTab(target);
      });
    });

    const urlParams = new URLSearchParams(window.location.search);
    const requestedTab = urlParams.get('tab');
    if (requestedTab) {
      activateTab(requestedTab);
    }
  }

  /**
   * 3. TAB 1: ANNOUNCEMENTS
   */
  function initAnnouncementsTab() {
    const form = document.getElementById('create-announcement-form');
    const alertEl = document.getElementById('announcement-success-alert');
    const listContainer = document.getElementById('admin-announcements-list');

    function loadAnnouncementsList() {
      if (!listContainer) return;
      const items = window.getAnnouncements ? window.getAnnouncements() : [];
      renderAnnouncementsList(items);
    }

    function renderAnnouncementsList(items = []) {
      if (!listContainer) return;

      if (items.length === 0) {
        listContainer.innerHTML = `
          <tr>
            <td colspan="5" style="text-align: center; color: var(--color-text-muted); padding: 24px;">
              No announcements created yet. Use the form above to broadcast community news to residents!
            </td>
          </tr>
        `;
        return;
      }

      listContainer.innerHTML = '';
      items.forEach((item) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td style="font-weight: 700; color: var(--color-text);">${escapeHTML(item.title)}</td>
          <td><span class="initiative-category">${escapeHTML(item.relatedInitiative || 'General')}</span></td>
          <td>${escapeHTML(item.location || 'Community Grounds')}</td>
          <td>${escapeHTML(item.date)}</td>
          <td>
            <button type="button" class="btn-action-sm btn-reject" data-delete-ann-id="${item.id}">
              Delete
            </button>
          </td>
        `;
        listContainer.appendChild(tr);
      });

      listContainer.querySelectorAll('[data-delete-ann-id]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          const id = e.currentTarget.getAttribute('data-delete-ann-id');
          if (window.deleteAnnouncement) {
            window.deleteAnnouncement(id);
          }
          loadAnnouncementsList();
        });
      });
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();

        const title = document.getElementById('ann-title').value.trim();
        const related = document.getElementById('ann-initiative').value.trim();
        const location = document.getElementById('ann-location').value.trim();
        const date = document.getElementById('ann-date').value.trim();
        const desc = document.getElementById('ann-desc').value.trim();

        if (!title || !desc) {
          alert('Please enter title and description.');
          return;
        }

        if (window.createAnnouncement) {
          window.createAnnouncement({
            title: title,
            relatedInitiative: related || 'Community Initiative',
            location: location || 'Community grounds',
            date: date || new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' }),
            shortDescription: desc,
            details: desc,
            image: '/images/community_hero.jpg'
          });
        }

        form.reset();

        if (alertEl) {
          alertEl.style.display = 'flex';
          setTimeout(() => {
            alertEl.style.display = 'none';
          }, 4000);
        }

        loadAnnouncementsList();
      });
    }

    tableRefreshers.push(loadAnnouncementsList);
    loadAnnouncementsList();
  }

  /**
   * 4. TAB 2: POLLS
   */
  function initPollsTab() {
    const form = document.getElementById('create-poll-form');
    const alertEl = document.getElementById('poll-success-alert');
    const listContainer = document.getElementById('admin-polls-list');

    function loadPollsList() {
      if (!listContainer) return;
      const polls = window.getPolls ? window.getPolls() : [];
      renderPollsList(polls);
    }

    function renderPollsList(polls = []) {
      if (!listContainer) return;

      if (polls.length === 0) {
        listContainer.innerHTML = `
          <tr>
            <td colspan="5" style="text-align: center; color: var(--color-text-muted); padding: 24px;">
              No polls published yet. Use the form above to launch a new community survey!
            </td>
          </tr>
        `;
        return;
      }

      listContainer.innerHTML = '';
      polls.forEach((poll) => {
        const totalVotes = (poll.options || []).reduce((sum, o) => sum + (Number(o.votes) || 0), 0);
        const optionsSummary = (poll.options || [])
          .map((o) => `${escapeHTML(o.text)} (${o.votes || 0})`)
          .join(' · ');

        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>
            <div style="font-weight: 700; color: var(--color-text);">${escapeHTML(poll.question)}</div>
            <div style="font-size: 0.775rem; color: var(--color-primary); margin-top: 2px;">${totalVotes} total votes · ${escapeHTML(poll.status || 'Active')}</div>
          </td>
          <td style="font-size: 0.85rem;">${optionsSummary}</td>
          <td>${escapeHTML(poll.startDate || 'Immediate')}</td>
          <td>${escapeHTML(poll.endDate || 'Open')}</td>
          <td>
            <button type="button" class="btn-action-sm btn-reject" data-delete-poll-id="${poll.id}">
              Delete
            </button>
          </td>
        `;
        listContainer.appendChild(tr);
      });

      listContainer.querySelectorAll('[data-delete-poll-id]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          const id = e.currentTarget.getAttribute('data-delete-poll-id');
          if (window.deletePoll) {
            window.deletePoll(id);
          }
          loadPollsList();
          loadDashboardStats();
        });
      });
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();

        const question = document.getElementById('poll-q').value.trim();
        const opt1 = document.getElementById('poll-opt-1').value.trim();
        const opt2 = document.getElementById('poll-opt-2').value.trim();
        const opt3 = document.getElementById('poll-opt-3').value.trim();
        const opt4 = document.getElementById('poll-opt-4').value.trim();
        const startDate = document.getElementById('poll-start-date').value.trim();
        const endDate = document.getElementById('poll-end-date').value.trim();

        if (!question || !opt1 || !opt2) {
          alert('Please enter at least the question and two options.');
          return;
        }

        const pollId = 'poll-' + Date.now();
        const options = [
          { id: `${pollId}-opt-1`, text: opt1, votes: 0 },
          { id: `${pollId}-opt-2`, text: opt2, votes: 0 }
        ];

        if (opt3) options.push({ id: `${pollId}-opt-3`, text: opt3, votes: 0 });
        if (opt4) options.push({ id: `${pollId}-opt-4`, text: opt4, votes: 0 });

        if (window.createPoll) {
          window.createPoll({
            id: pollId,
            category: 'Official Community Vote',
            question: question,
            options: options,
            startDate: startDate || 'Immediate',
            endDate: endDate || 'Open',
            status: 'Active'
          });
        }

        form.reset();

        if (alertEl) {
          alertEl.style.display = 'flex';
          setTimeout(() => {
            alertEl.style.display = 'none';
          }, 4000);
        }

        loadPollsList();
        loadDashboardStats();
      });
    }

    tableRefreshers.push(loadPollsList);
    loadPollsList();
  }

  /**
   * 5. TAB 3: INITIATIVE SUGGESTIONS
   */
  function initSuggestionsTab() {
    const listContainer = document.getElementById('admin-suggestions-table-body');
    if (!listContainer) return;

    function loadSuggestionsTable() {
      const items = window.getInitiatives ? window.getInitiatives() : [];
      renderSuggestionsTable(items);
    }

    function renderSuggestionsTable(items = []) {
      listContainer.innerHTML = '';

      if (items.length === 0) {
        listContainer.innerHTML = `
          <tr>
            <td colspan="6" style="text-align: center; color: var(--color-text-muted); padding: 24px;">
              No suggestions in queue.
            </td>
          </tr>
        `;
        return;
      }

      items.forEach((item) => {
        const tr = document.createElement('tr');

        let statusClass = 'status-pending';
        const st = (item.status || '').toLowerCase();
        if (st === 'approved' || st === 'in progress') statusClass = 'status-approved';
        else if (st === 'rejected') statusClass = 'status-under-review';
        else if (st === 'completed') statusClass = 'status-completed';

        const isPending = st === 'pending' || st === 'under review' || st === 'planning';

        tr.innerHTML = `
          <td>
            <strong>${escapeHTML(item.name)}</strong>
            <div style="font-size: 0.775rem; color: var(--color-primary);">${escapeHTML(item.category || 'General')}</div>
          </td>
          <td style="max-width: 300px;">
            <div style="font-size: 0.8875rem;">${escapeHTML(item.description || item.shortDescription || '')}</div>
            ${item.expectedBenefit ? `<div style="font-size: 0.8rem; color: var(--color-text-muted); margin-top: 4px;"><em>Benefit:</em> ${escapeHTML(item.expectedBenefit)}</div>` : ''}
          </td>
          <td>${escapeHTML(item.submittedBy || 'Resident')}</td>
          <td>${escapeHTML(item.date || 'Recent')}</td>
          <td><span class="status-badge ${statusClass}">${escapeHTML(item.status || 'Pending')}</span></td>
          <td>
            ${
              isPending
                ? `<div style="display: flex; gap: 8px;">
                     <button type="button" class="btn-action-sm btn-accept" data-action="accept-sug" data-id="${item.id}">
                       Accept
                     </button>
                     <button type="button" class="btn-action-sm btn-reject" data-action="reject-sug" data-id="${item.id}">
                       Reject
                     </button>
                   </div>`
                : `<span style="font-size: 0.8rem; color: var(--color-text-subtle); font-style: italic;">Decision finalized</span>`
            }
          </td>
        `;

        listContainer.appendChild(tr);
      });

      listContainer.querySelectorAll('[data-action="accept-sug"]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          const id = e.currentTarget.getAttribute('data-id');
          updateSuggestionStatus(id, 'Approved');
        });
      });

      listContainer.querySelectorAll('[data-action="reject-sug"]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          const id = e.currentTarget.getAttribute('data-id');
          updateSuggestionStatus(id, 'Rejected');
        });
      });
    }

    function updateSuggestionStatus(id, newStatus) {
      if (window.updateInitiative) {
        window.updateInitiative(id, { status: newStatus });
      }
      loadSuggestionsTable();
      loadDashboardStats();
    }

    tableRefreshers.push(loadSuggestionsTable);
    loadSuggestionsTable();
  }

  /**
   * 6. TAB 4: DAMAGE REPORTS
   */
  function initDamageReportsTab() {
    const listContainer = document.getElementById('admin-damage-table-body');
    if (!listContainer) return;

    function loadDamageTable() {
      const items = window.getDamageReports ? window.getDamageReports() : [];
      renderDamageTable(items);
    }

    function renderDamageTable(items = []) {
      listContainer.innerHTML = '';

      if (items.length === 0) {
        listContainer.innerHTML = `
          <tr>
            <td colspan="6" style="text-align: center; color: var(--color-text-muted); padding: 24px;">
              No damage reports registered.
            </td>
          </tr>
        `;
        return;
      }

      items.forEach((item) => {
        const tr = document.createElement('tr');

        let statusClass = 'status-pending';
        const st = (item.status || '').toLowerCase();
        if (st === 'accepted') statusClass = 'status-planning';
        else if (st === 'in progress') statusClass = 'status-planning';
        else if (st === 'resolved') statusClass = 'status-approved';

        tr.innerHTML = `
          <td>
            <strong>${escapeHTML(item.damageType)}</strong>
          </td>
          <td>
            <span style="font-weight: 600; color: var(--color-primary);">${escapeHTML(item.block)}</span>
            <div style="font-size: 0.8rem; color: var(--color-text-muted);">${escapeHTML(item.location)}</div>
          </td>
          <td style="max-width: 280px; font-size: 0.8875rem;">
            ${escapeHTML(item.description)}
          </td>
          <td>${escapeHTML(item.date || 'Recent')}</td>
          <td><span class="status-badge ${statusClass}">${escapeHTML(item.status || 'Pending')}</span></td>
          <td>
            <select class="status-workflow-select" data-report-id="${item.id}">
              <option value="Pending" ${item.status === 'Pending' ? 'selected' : ''}>Pending</option>
              <option value="Accepted" ${item.status === 'Accepted' ? 'selected' : ''}>Accepted</option>
              <option value="In Progress" ${item.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
              <option value="Resolved" ${item.status === 'Resolved' ? 'selected' : ''}>Resolved</option>
            </select>
          </td>
        `;

        listContainer.appendChild(tr);
      });

      listContainer.querySelectorAll('.status-workflow-select').forEach((select) => {
        select.addEventListener('change', (e) => {
          const id = e.currentTarget.getAttribute('data-report-id');
          const newStatus = e.currentTarget.value;
          if (window.updateDamageStatus) {
            window.updateDamageStatus(id, newStatus);
          }
          loadDamageTable();
          loadDashboardStats();
        });
      });
    }

    tableRefreshers.push(loadDamageTable);
    loadDamageTable();
  }

  /**
   * 7. TAB 5: BEFORE -> AFTER PROJECTS
   */
  function initProjectsTab() {
    const form = document.getElementById('create-project-form');
    const alertEl = document.getElementById('project-success-alert');
    const listContainer = document.getElementById('admin-projects-table-body');
    const beforeSelect = document.getElementById('proj-before-select');
    const beforeFile = document.getElementById('proj-before-file');
    const afterSelect = document.getElementById('proj-after-select');
    const afterFile = document.getElementById('proj-after-file');

    let customBeforeData = null;
    let customAfterData = null;

    if (beforeSelect && beforeFile) {
      beforeSelect.addEventListener('change', () => {
        beforeFile.style.display = beforeSelect.value === 'custom' ? 'block' : 'none';
      });
      beforeFile.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (ev) => {
            customBeforeData = ev.target.result;
          };
          reader.readAsDataURL(file);
        }
      });
    }

    if (afterSelect && afterFile) {
      afterSelect.addEventListener('change', () => {
        afterFile.style.display = afterSelect.value === 'custom' ? 'block' : 'none';
      });
      afterFile.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (ev) => {
            customAfterData = ev.target.result;
          };
          reader.readAsDataURL(file);
        }
      });
    }

    function loadProjectsTable() {
      if (!listContainer) return;
      const items = window.getProjects ? window.getProjects() : [];
      renderProjectsTable(items);
    }

    function renderProjectsTable(items = []) {
      if (!listContainer) return;

      if (items.length === 0) {
        listContainer.innerHTML = `
          <tr>
            <td colspan="5" style="text-align: center; color: var(--color-text-muted); padding: 24px;">
              No community projects registered yet. Use the form above to post a Before → After project!
            </td>
          </tr>
        `;
        return;
      }

      listContainer.innerHTML = '';
      items.forEach((item) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><strong>${escapeHTML(item.name)}</strong></td>
          <td><span class="initiative-category">${escapeHTML(item.relatedInitiative || 'Initiative')}</span></td>
          <td>${escapeHTML(item.communityImpact || 'Significant neighborhood improvement')}</td>
          <td>${escapeHTML(item.completionDate || 'Recent')}</td>
          <td>
            <button type="button" class="btn-action-sm btn-reject" data-delete-project-id="${item.id}">
              Delete
            </button>
          </td>
        `;
        listContainer.appendChild(tr);
      });

      listContainer.querySelectorAll('[data-delete-project-id]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          const id = e.currentTarget.getAttribute('data-delete-project-id');
          if (window.deleteProject) {
            window.deleteProject(id);
          }
          loadProjectsTable();
        });
      });
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('proj-name').value.trim();
        const initiative = document.getElementById('proj-initiative').value.trim();
        const desc = document.getElementById('proj-desc').value.trim();
        const date = document.getElementById('proj-date').value.trim();
        const impact = document.getElementById('proj-impact').value.trim();

        let beforeImg = beforeSelect ? beforeSelect.value : '/images/projects/before-garden.jpg';
        if (beforeImg === 'custom') beforeImg = customBeforeData || '/images/projects/before-garden.jpg';

        let afterImg = afterSelect ? afterSelect.value : '/images/projects/after-garden.jpg';
        if (afterImg === 'custom') afterImg = customAfterData || '/images/projects/after-garden.jpg';

        if (window.createProject) {
          window.createProject({
            name: name,
            relatedInitiative: initiative,
            description: desc,
            beforeImage: beforeImg,
            afterImage: afterImg,
            completionDate: date,
            communityImpact: impact
          });
        }

        form.reset();
        customBeforeData = null;
        customAfterData = null;
        if (beforeFile) beforeFile.style.display = 'none';
        if (afterFile) afterFile.style.display = 'none';

        if (alertEl) {
          alertEl.style.display = 'flex';
          setTimeout(() => {
            alertEl.style.display = 'none';
          }, 4000);
        }

        loadProjectsTable();
      });
    }

    tableRefreshers.push(loadProjectsTable);
    loadProjectsTable();
  }

  /**
   * 8. TAB 6: MONTHLY IMPACT
   */
  function initImpactTab() {
    const form = document.getElementById('update-impact-form');
    const alertEl = document.getElementById('impact-success-alert');
    const tableBody = document.getElementById('admin-impact-table-body');
    const monthSelect = document.getElementById('impact-month');

    function populateFormForMonth(monthName) {
      if (!window.getImpactReports) return;
      const impact = window.getImpactReports();
      const record = (impact.months || []).find((m) => m.month === monthName);
      if (!record) return;

      const statusEl = document.getElementById('impact-status');
      const treesEl = document.getElementById('impact-trees');
      const wasteEl = document.getElementById('impact-waste');
      const waterEl = document.getElementById('impact-water');
      const energyEl = document.getElementById('impact-energy');
      const volEl = document.getElementById('impact-volunteers');
      const initEl = document.getElementById('impact-initiatives');
      const highEl = document.getElementById('impact-highlight');

      if (statusEl) statusEl.value = record.status || 'In Progress';
      if (treesEl) treesEl.value = record.treesPlanted ?? 0;
      if (wasteEl) wasteEl.value = record.wasteRecycledKg ?? 0;
      if (waterEl) waterEl.value = record.waterSavedL ?? 0;
      if (energyEl) energyEl.value = record.energySavedKwh ?? 0;
      if (volEl) volEl.value = record.volunteers ?? 0;
      if (initEl) initEl.value = record.completedInitiatives ?? 0;
      if (highEl) highEl.value = record.highlight || '';
    }

    function loadImpactTable() {
      if (!tableBody) return;
      const data = window.getImpactReports ? window.getImpactReports() : { months: [] };
      renderImpactTable(data.months || []);
    }

    function renderImpactTable(months = []) {
      if (!tableBody) return;
      tableBody.innerHTML = '';

      months.forEach((m) => {
        const isCompleted = m.status === 'Completed';
        const badgeClass = isCompleted ? 'status-approved' : 'status-in-progress';
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><strong>${escapeHTML(m.month)}</strong></td>
          <td>${Number(m.treesPlanted || 0).toLocaleString()} Trees</td>
          <td>${Number(m.wasteRecycledKg || 0).toLocaleString()} kg</td>
          <td>${Number(m.waterSavedL || 0).toLocaleString()} L</td>
          <td>${Number(m.energySavedKwh || 0).toLocaleString()} kWh</td>
          <td>${Number(m.volunteers || 0).toLocaleString()} volunteers</td>
          <td>${Number(m.completedInitiatives || 0).toLocaleString()} initiatives</td>
          <td><span class="status-badge ${badgeClass}">${escapeHTML(m.status || 'In Progress')}</span></td>
        `;
        tableBody.appendChild(tr);
      });
    }

    if (monthSelect) {
      monthSelect.addEventListener('change', () => {
        populateFormForMonth(monthSelect.value);
      });
      populateFormForMonth(monthSelect.value);
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const month = monthSelect ? monthSelect.value : 'October 2026';
        const status = document.getElementById('impact-status').value;
        const treesPlanted = Number(document.getElementById('impact-trees').value) || 0;
        const wasteRecycledKg = Number(document.getElementById('impact-waste').value) || 0;
        const waterSavedL = Number(document.getElementById('impact-water').value) || 0;
        const energySavedKwh = Number(document.getElementById('impact-energy').value) || 0;
        const volunteers = Number(document.getElementById('impact-volunteers').value) || 0;
        const completedInitiatives = Number(document.getElementById('impact-initiatives').value) || 0;
        const highlight = document.getElementById('impact-highlight').value.trim();

        if (window.updateMonthlyImpact) {
          window.updateMonthlyImpact(month, {
            status,
            treesPlanted,
            wasteRecycledKg,
            waterSavedL,
            energySavedKwh,
            volunteers,
            completedInitiatives,
            highlight
          });
        }

        if (alertEl) {
          alertEl.style.display = 'flex';
          setTimeout(() => {
            alertEl.style.display = 'none';
          }, 4000);
        }

        loadImpactTable();
      });
    }

    tableRefreshers.push(loadImpactTable);
    loadImpactTable();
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
    if (window.protectAdminPage && !window.protectAdminPage()) {
      return;
    }
    const currentUser = window.getCurrentUser ? window.getCurrentUser() : null;
    if (currentUser && currentUser.name) {
      document.querySelectorAll('.user-name').forEach((el) => {
        el.textContent = currentUser.name;
      });
    }
    loadDashboardStats();
    initAdminTabs();
    initAnnouncementsTab();
    initPollsTab();
    initSuggestionsTab();
    initDamageReportsTab();
    initProjectsTab();
    initImpactTab();
  }

  window.addEventListener('storage', () => {
    loadDashboardStats();
    tableRefreshers.forEach((fn) => {
      try {
        fn();
      } catch (err) {
        console.warn('Error refreshing admin table:', err);
      }
    });
  });

  document.addEventListener('DOMContentLoaded', () => {
    if (window.initializeDataStore) window.initializeDataStore();
    loadPageData();
  });
})();
