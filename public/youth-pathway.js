'use strict';
// Youth pathway outlook using age, potential and current ability.

function fdYouthPathway(p) {
  if (!p || p.age > 23) return null;
  const gap = Math.max(0, (p.potential || p.ability) - p.ability);
  const age = p.age;
  let stage = 'Gelişim';
  let advice = 'Düzenli süre ve antrenman.';
  if (age <= 18 && gap >= 10) { stage = 'Yüksek potansiyel'; advice = 'Altyapı + kademeli A takım süresi.'; }
  else if (age <= 21 && gap >= 6) { stage = 'Yükseliş'; advice = 'Rotasyon ve kupa maçları faydalı.'; }
  else if (gap < 3) { stage = 'Plato'; advice = 'Rol netleştirme veya kiralık düşünülebilir.'; }
  return { stage, gap, advice };
}

function fdInjectYouth() {
  if (typeof playerProfile !== 'function') return;
  const orig = playerProfile;
  window.playerProfile = function(id) {
    orig(id);
    try {
      const p = typeof playerById === 'function' ? playerById(id) : null;
      const modal = document.getElementById('modalContent');
      if (p && p.age <= 23 && modal && !modal.querySelector('.fd-youth-path')) {
        const y = fdYouthPathway(p);
        if (y) {
          modal.insertAdjacentHTML('beforeend',
            `<div class="fd-youth-path card"><h3>Genç Oyuncu Yolu</h3><p>Aşama: <strong>${y.stage}</strong> (boşluk ${y.gap})</p><p>${y.advice}</p></div>`);
        }
      }
    } catch (e) {}
  };
}

if (typeof window !== 'undefined') {
  window.fdYouthPathway = fdYouthPathway;
  setTimeout(fdInjectYouth, 700);
}
