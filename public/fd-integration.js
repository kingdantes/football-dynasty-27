'use strict';
// Safe integration layer — wraps existing functions after modules load
// Call this after fd-modules-loader.js

(function integrateFD() {
  function waitForCore(cb) {
    if (typeof playerProfile === 'function' && typeof S !== 'undefined') cb();
    else setTimeout(() => waitForCore(cb), 200);
  }

  waitForCore(() => {
    // 1. Enhance player profile with psychology panel
    if (typeof fdPsychologyPanelHTML === 'function' && typeof playerProfile === 'function') {
      const originalProfile = playerProfile;
      window.playerProfile = function(id) {
        originalProfile(id);
        const p = typeof playerById === 'function' ? playerById(id) : null;
        if (p && document.getElementById('modalContent')) {
          document.getElementById('modalContent').insertAdjacentHTML('beforeend', fdPsychologyPanelHTML(p));
        }
      };
    }

    // 2. Weekly psychology tick hook (if advanceWeek or similar exists)
    const weekFns = ['advanceWeek', 'nextWeek', 'simWeek', 'fdAdvance'];
    for (const name of weekFns) {
      if (typeof window[name] === 'function') {
        const orig = window[name];
        window[name] = function(...args) {
          const result = orig.apply(this, args);
          try {
            if (typeof roster === 'function' && typeof me === 'function' && typeof fdWeeklyPsychologyTick === 'function') {
              const c = me();
              if (c) {
                roster(c.id).forEach(p => {
                  const mins = p.minutesThisWeek || 0;
                  fdWeeklyPsychologyTick(p, mins, 70);
                });
              }
            }
          } catch (e) { console.warn('Psychology tick skipped', e); }
          return result;
        };
        break;
      }
    }

    // 3. Match power modifier (if fdPower exists)
    if (typeof fdPower === 'function' && typeof fdPsychologyMatchModifier === 'function') {
      const origPower = fdPower;
      window.fdPower = function(s) {
        let base = origPower(s);
        try {
          const active = typeof fdActive === 'function' ? fdActive(s) : [];
          if (active.length) {
            const mod = active.reduce((n, p) => n + (fdPsychologyMatchModifier(p) || 1), 0) / active.length;
            base *= mod;
          }
        } catch (e) {}
        return base;
      };
    }

    // 4. Development modifier hook placeholder
    if (typeof fdDevelopmentModifier === 'function') {
      window.fdApplyDevelopment = function(player, baseGain) {
        return (baseGain || 0) * fdDevelopmentModifier(player);
      };
    }

    console.log('[FD Integration] Psychology, profile, weekly tick and match modifiers active');
  });
})();
