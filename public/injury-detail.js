'use strict';
// Richer injury outlook using existing injury weeks and age/professionalism.

function fdInjuryOutlook(p) {
  if (!p || !p.injury) return null;
  const weeks = p.injury;
  const age = p.age || 25;
  const prof = p.professionalism ?? 10;
  let recovery = weeks;
  let note = weeks + ' hafta';
  if (age >= 32) { recovery = Math.ceil(weeks * 1.15); note += ' · Yaş nedeniyle biraz uzun sürebilir'; }
  if (prof >= 16) { recovery = Math.max(1, Math.floor(recovery * 0.9)); note += ' · İyi rehabilitasyon disiplini'; }
  let risk = 'Normal';
  if (weeks >= 8) risk = 'Yüksek (uzun süreli)';
  else if (weeks >= 4) risk = 'Orta';
  return { weeks, estimated: recovery, risk, note };
}

function fdInjectInjury() {
  if (typeof playerProfile !== 'function') return;
  const orig = playerProfile;
  window.playerProfile = function(id) {
    orig(id);
    try {
      const p = typeof playerById === 'function' ? playerById(id) : null;
      const modal = document.getElementById('modalContent');
      if (p && p.injury && modal && !modal.querySelector('.fd-injury-detail')) {
        const o = fdInjuryOutlook(p);
        if (o) {
          modal.insertAdjacentHTML('beforeend',
            `<div class="fd-injury-detail card"><h3>Sakatlık Detayı</h3><p>${o.note}</p><p>Tahmini: ${o.estimated} hafta · Risk: ${o.risk}</p></div>`);
        }
      }
    } catch (e) {}
  };
}

if (typeof window !== 'undefined') {
  window.fdInjuryOutlook = fdInjuryOutlook;
  setTimeout(fdInjectInjury, 600);
}
