'use strict';
// Loads all expansion modules. Include only on dev/expansion builds.
(function() {
  const modules = [
    'player-world.js',
    'transfer-world.js',
    'club-management.js',
    'manager-career-exp.js',
    'dynamic-world.js',
    'youth-academy.js',
    'media-fans-exp.js',
    'automation.js',
    'swaps-and-clauses.js',
    'crisis-and-board.js',
    'national-and-awards.js',
    'legends-and-history.js',
    'integration-hooks.js',
    'staff-and-press.js',
    'automation-rules.js',
    'weekly-squad-check.js',
    'chemistry-optimizer.js''''''
  ];
  let i = 0;
  function next() {
    if (i >= modules.length) {
      console.log('[FD Expansion] All systems loaded');
      // Inject summary panels if possible
      setTimeout(() => {
        try {
          const app = document.getElementById('app');
          if (app && typeof fdPlayerWorldPanel === 'function') {
            const note = document.createElement('div');
            note.className = 'card';
            note.innerHTML = '<h3>Genişletme Katmanı Aktif</h3><p>Oyuncu dünyası, transfer, kulüp, menajer, dinamik dünya, altyapı, medya ve otomasyon sistemleri yüklendi.</p>';
            app.prepend(note);
          }
        } catch(e) {}
      }, 1500);
      return;
    }
    const s = document.createElement('script');
    s.src = 'expansion/' + modules[i++];
    s.onload = next;
    s.onerror = next;
    document.head.appendChild(s);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', next);
  else next();
})();
