/**
 * Smart Community Initiatives - Polls Page Controller
 * Uses shared `js/data-store.js` and `js/auth.js`.
 * Separates Data Functions (loadPolls) from UI Functions (renderPolls).
 */

(function () {
  'use strict';

  let pollsData = [];

  /**
   * DATA FUNCTION: Load Polls from shared DataStore
   */
  function loadPolls() {
    pollsData = window.getPolls ? window.getPolls() : [];
    renderPolls(pollsData);
    return pollsData;
  }

  /**
   * UI FUNCTION: Render Polls to DOM
   */
  function renderPolls(polls = pollsData) {
    const container = document.getElementById('polls-list-container');
    if (!container) return;

    container.innerHTML = '';

    if (!polls || polls.length === 0) {
      container.innerHTML = `
        <div style="background-color: #FFFFFF; border: 1px dashed var(--color-border); border-radius: var(--radius-lg); padding: 36px; text-align: center; color: var(--color-text-muted);">
          No active community polls at this time.
        </div>
      `;
      return;
    }

    polls.forEach((poll) => {
      const card = document.createElement('div');
      card.className = 'poll-box-card';
      card.id = `poll-card-${poll.id}`;

      const votedOptionId = window.getUserVote ? window.getUserVote(poll.id) : localStorage.getItem(`voted_poll_${poll.id}`);
      const hasVoted = Boolean(votedOptionId);

      const totalVotes = (poll.options || []).reduce((sum, opt) => sum + (Number(opt.votes) || 0), 0);

      let optionsHtml = '';
      (poll.options || []).forEach((opt) => {
        const isSelected = votedOptionId === opt.id;
        const pct = totalVotes > 0 ? Math.round(((Number(opt.votes) || 0) / totalVotes) * 100) : 0;

        if (hasVoted) {
          optionsHtml += `
            <div class="poll-option-label ${isSelected ? 'is-selected' : ''}">
              <div style="flex: 1;">
                <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px;">
                  <span class="poll-option-text">
                    ${escapeHTML(opt.text)} ${isSelected ? '<strong style="color: var(--color-primary);">(Your Choice)</strong>' : ''}
                  </span>
                  <span style="font-size: 0.825rem; font-weight: 700; color: var(--color-primary);">
                    ${pct}% (${opt.votes || 0} votes)
                  </span>
                </div>
                <div class="poll-result-bar-wrap">
                  <div class="poll-result-bar-fill" style="width: ${pct}%;"></div>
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

      const actionHtml = hasVoted
        ? `<div class="poll-footer">
             <div class="poll-voted-msg">
               <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                 <polyline points="20 6 9 17 4 12"></polyline>
               </svg>
               <span>Thank you for voting! Total responses: ${totalVotes}</span>
             </div>
             <button type="button" class="btn-view btn-clear-vote" data-poll-id="${poll.id}" style="font-size: 0.775rem; padding: 6px 12px;">
               Change Vote
             </button>
           </div>`
        : `<div class="poll-footer">
             <span style="font-size: 0.825rem; color: var(--color-text-subtle);">
               ${totalVotes} residents have voted so far
             </span>
             <button type="button" class="btn btn-primary poll-vote-btn" data-poll-id="${poll.id}" style="padding: 10px 24px; font-size: 0.875rem;">
               Submit Vote
             </button>
           </div>`;

      card.innerHTML = `
        <div style="margin-bottom: 12px;">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
            <span class="initiative-category">${escapeHTML(poll.category || 'Resident Vote')}</span>
            <span class="status-badge status-approved">${escapeHTML(poll.status || 'Active')}</span>
          </div>
          <h3 class="poll-question" style="margin-top: 4px;">${escapeHTML(poll.question)}</h3>
        </div>
        <div class="poll-options-list">
          ${optionsHtml}
        </div>
        ${actionHtml}
      `;

      container.appendChild(card);
    });

    container.querySelectorAll('.poll-vote-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const pollId = e.currentTarget.getAttribute('data-poll-id');
        handleVote(pollId);
      });
    });

    container.querySelectorAll('.btn-clear-vote').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const pollId = e.currentTarget.getAttribute('data-poll-id');
        if (window.clearUserVote) {
          window.clearUserVote(pollId);
        }
        loadPolls();
      });
    });
  }

  function handleVote(pollId) {
    const selectedInput = document.querySelector(`input[name="poll-${pollId}"]:checked`);
    if (!selectedInput) {
      alert('Please select an option to submit your vote.');
      return;
    }

    const selectedOptId = selectedInput.value;
    if (window.votePoll) {
      window.votePoll(pollId, selectedOptId);
    }
    loadPolls();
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
    loadPolls();
    setupMobileMenu();
  }

  window.addEventListener('storage', () => {
    loadPolls();
  });

  document.addEventListener('DOMContentLoaded', () => {
    if (window.initializeDataStore) window.initializeDataStore();
    loadPageData();
  });
})();
