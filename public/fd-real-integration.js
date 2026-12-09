'use strict';
// Real integration layer: enhances existing systems without breaking saves or duplicating logic.
// Only activates features that are missing or shallow in the current engine.

(function() {
  function safeInit() {
    if (typeof window === 'undefined') return;

    // 1. Ensure psychology object exists on players without overwriting existing data
    if (typeof fdInitPlayerPsychology === 'function') {
      const origCreate = window.createPlayer;
      if (typeof origCreate === 'function') {
        window.createPlayer = function(...args) {
          const p = origCreate.apply(this, args);
          if (p && !p.psychology) fdInitPlayerPsychology(p);
          // Map existing professionalism/loyalty if present
          if (p && p.professionalism && p.psychology) {
            p.psychology.traits.professionalism = p.professionalism;
          }
          return p;
        };
      }
    }

    // 2. Enhance existing match power with psychology modifier only if not already strong
    if (typeof fdPower === 'function' && typeof fdPsychologyMatchModifier === 'function') {
      const orig = fdPower;
      window.fdPower = function(s) {
        let base = orig(s);
        try {
          const active = (typeof fdActive === 'function' ? fdActive(s) : []) || [];
          if (active.length && !s._psyApplied) {
            const avg = active.reduce((n, p) => n + (fdPsychologyMatchModifier(p) || 1), 0) / active.length;
            base *= (0.97 + avg * 0.03); // light touch so existing balance is preserved
            s._psyApplied = true;
          }
        } catch (e) {}
        return base;
      };
    }

    // 3. Weekly tick only if advance function exists and player has no recent tick
    const weekCandidates = ['advanceWeek', 'nextWeek', 'simWeek'];
    for (const name of weekCandidates) {
      if (typeof window[name] === 'function') {
        const orig = window[name];
        window[name] = function(...a) {
          const res = orig.apply(this, a);
          try {
            if (typeof me === 'function' && typeof roster === 'function' && typeof fdWeeklyPsychologyTick === 'function') {
              const c = me();
              if (c) roster(c.id).forEach(p => {
                if (!p._psyWeek || p._psyWeek !== (S && S.week)) {
                  fdWeeklyPsychologyTick(p, p.minutes || 0, 60);
                  p._psyWeek = S && S.week;
                }
              });
            }
          } catch (e) {}
          return res;
        };
        break;
      }
    }

    // 4. Profile enhancement (append only)
    if (typeof playerProfile === 'function' && typeof fdPsychologyPanelHTML === 'function') {
      const orig = playerProfile;
      window.playerProfile = function(id) {
        orig(id);
        try {
          const p = typeof playerById === 'function' ? playerById(id) : null;
          const modal = document.getElementById('modalContent');
          if (p && modal && !modal.querySelector('.fd-psy-panel')) {
            const html = fdPsychologyPanelHTML(p);
            if (html) modal.insertAdjacentHTML('beforeend', '<div class="fd-psy-panel">' + html + '</div>');
          }
        } catch (e) {}
      };
    }

    console.log('[FD Real Integration] Existing systems enhanced, save-compatible');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', safeInit);
  } else {
    setTimeout(safeInit, 300);
  }
})();
