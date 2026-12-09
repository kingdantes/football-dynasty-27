'use strict';
// Connects expansion systems to existing profile and weekly flow.
// Non-destructive, save-compatible.

(function() {
  function injectPanels() {
    // Player profile enrichment
    if (typeof playerProfile === 'function' && typeof fdPlayerWorldPanel === 'function') {
      const orig = playerProfile;
      if (!orig._fdExp) {
        window.playerProfile = function(id) {
          orig(id);
          try {
            const p = typeof playerById === 'function' ? playerById(id) : null;
            const modal = document.getElementById('modalContent');
            if (p && modal && !modal.querySelector('.fd-exp-injected')) {
              let html = '<div class="fd-exp-injected">';
              html += fdPlayerWorldPanel(p);
              if (typeof fdYouthLoanRecommendation === 'function' && p.age <= 22) {
                html += `<div class="card"><p>${fdYouthLoanRecommendation(p)}</p></div>`;
              }
              if (typeof fdLegendStatus === 'function' && fdLegendStatus(p)) {
                html += `<div class="card"><h3>Efsane Adayı</h3><p>Kulüp tarihinde iz bırakacak seviyede.</p></div>`;
              }
              html += '</div>';
              modal.insertAdjacentHTML('beforeend', html);
            }
          } catch (e) {}
        };
        window.playerProfile._fdExp = true;
      }
    }

    // Club-level panels
    if (typeof me === 'function') {
      const app = document.getElementById('app');
      if (app && !document.getElementById('fdExpSummary')) {
        const c = me();
        if (c) {
          const d = document.createElement('div');
          d.id = 'fdExpSummary';
          d.innerHTML = `
            ${typeof fdClubManagementPanel === 'function' ? fdClubManagementPanel(c) : ''}
            ${typeof fdManagerCareerPanel === 'function' && typeof S !== 'undefined' ? fdManagerCareerPanel(S.manager) : ''}
            ${typeof fdMediaFansPanel === 'function' ? fdMediaFansPanel(c) : ''}
            ${typeof fdYouthAcademyPanel === 'function' ? fdYouthAcademyPanel(c) : ''}
            ${typeof fdTransferWorldPanel === 'function' ? fdTransferWorldPanel() : ''}
            ${typeof fdAutomationPanel === 'function' ? fdAutomationPanel() : ''}
            ${typeof fdDynamicWorldPanel === 'function' ? fdDynamicWorldPanel() : ''}
          `;
          app.prepend(d);
        }
      }
    }
  }

  // Weekly tick hook
  function hookWeekly() {
    const names = ['advanceWeek', 'nextWeek', 'simWeek', 'fdAdvance'];
    for (const n of names) {
      if (typeof window[n] === 'function' && !window[n]._fdExp) {
        const orig = window[n];
        window[n] = function(...args) {
          const res = orig.apply(this, args);
          try {
            if (typeof me === 'function' && typeof roster === 'function') {
              const c = me();
              if (c) {
                roster(c.id).forEach(p => {
                  if (typeof fdUpdateRelationships === 'function') {
                    if ((p.minutes || 0) < 20) fdUpdateRelationships(p, 'low_minutes');
                    if ((p.form || 6) >= 7.5) fdUpdateRelationships(p, 'good_form');
                  }
                  if (typeof fdRetirementCheck === 'function' && fdRetirementCheck(p)) {
                    p.fdRetiring = true;
                  }
                });
              }
            }
          } catch (e) {}
          return res;
        };
        window[n]._fdExp = true;
        break;
      }
    }
  }

  function init() {
    injectPanels();
    hookWeekly();
    setInterval(injectPanels, 8000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(init, 1200));
  } else {
    setTimeout(init, 1200);
  }

  console.log('[FD Expansion] Integration hooks active');
})();
