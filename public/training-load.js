'use strict';
// Training load risk from fitness, age and recent minutes.

function fdTrainingLoadRisk(p) {
  if (!p) return 'Normal';
  const fit = p.fitness ?? 80;
  const age = p.age || 25;
  const mins = p.minutes || 0;
  if (fit < 55 || (age >= 32 && mins > 270)) return 'Yüksek (dinlenme öncelikli)';
  if (fit < 70 || mins > 200) return 'Orta';
  return 'Düşük';
}

function fdInjectTrainingLoad() {
  if (typeof playerProfile !== 'function') return;
  const orig = playerProfile;
  window.playerProfile = function(id) {
    orig(id);
    try {
      const p = typeof playerById === 'function' ? playerById(id) : null;
      const modal = document.getElementById('modalContent');
      if (p && modal && !modal.querySelector('.fd-load')) {
        const risk = fdTrainingLoadRisk(p);
        modal.insertAdjacentHTML('beforeend',
          `<div class="fd-load card"><h3>Antrenman Yükü</h3><p>Risk: <strong>${risk}</strong></p></div>`);
      }
    } catch (e) {}
  };
}

if (typeof window !== 'undefined') {
  window.fdTrainingLoadRisk = fdTrainingLoadRisk;
  setTimeout(fdInjectTrainingLoad, 800);
}
