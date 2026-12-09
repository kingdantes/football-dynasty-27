'use strict';
// Deeper development curve feedback and modifiers using existing professionalism, age, potential, morale.
// Enhances rather than replaces core development.

function fdDevelopmentOutlook(p) {
  if (!p) return { rate: 1, text: '' };
  const age = p.age || 25;
  const gap = Math.max(0, (p.potential || p.ability) - p.ability);
  const prof = p.professionalism ?? 10;
  const mor = p.morale ?? 70;
  let rate = 1;
  let notes = [];
  if (age <= 21 && gap >= 6) { rate *= 1.25; notes.push('Genç ve yüksek potansiyel boşluğu'); }
  else if (age <= 24 && gap >= 4) { rate *= 1.12; notes.push('Gelişim penceresi açık'); }
  else if (age >= 30) { rate *= 0.65; notes.push('Yaş nedeniyle gelişim yavaş'); }
  if (prof >= 16) { rate *= 1.15; notes.push('Yüksek profesyonellik'); }
  else if (prof <= 8) { rate *= 0.8; notes.push('Düşük profesyonellik'); }
  if (mor >= 75) rate *= 1.08;
  else if (mor <= 40) rate *= 0.85;
  rate = Math.max(0.4, Math.min(1.6, rate));
  return { rate: Math.round(rate * 100) / 100, text: notes.join(', ') || 'Normal gelişim' };
}

function fdInjectDevelopmentPanel() {
  if (typeof playerProfile !== 'function') return;
  const orig = playerProfile;
  window.playerProfile = function(id) {
    orig(id);
    try {
      const p = typeof playerById === 'function' ? playerById(id) : null;
      const modal = document.getElementById('modalContent');
      if (p && modal && !modal.querySelector('.fd-dev-outlook')) {
        const o = fdDevelopmentOutlook(p);
        modal.insertAdjacentHTML('beforeend',
          `<div class="fd-dev-outlook card"><h3>Gelişim Görünümü</h3><p>Çarpan: <strong>${o.rate}x</strong></p><p>${o.text}</p></div>`);
      }
    } catch (e) {}
  };
}

if (typeof window !== 'undefined') {
  window.fdDevelopmentOutlook = fdDevelopmentOutlook;
  setTimeout(fdInjectDevelopmentPanel, 500);
}
