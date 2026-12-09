'use strict';
// Youth pathway summary using age, potential gap and professionalism.

function fdYouthPathway(p) {
  if (!p || p.age > 23) return null;
  const gap = Math.max(0, (p.potential || p.ability) - p.ability);
  const prof = p.professionalism ?? 10;
  let path = 'Rotasyon';
  let advice = '';
  if (gap >= 10 && prof >= 14 && p.age <= 20) {
    path = 'Yıldız adayı';
    advice = 'Düzenli süre ve mentorluk önerilir.';
  } else if (gap >= 6) {
    path = 'Gelişim odaklı';
    advice = 'Kademeli süre artışı faydalı.';
  } else if (gap <= 2) {
    path = 'Sınırlı potansiyel';
    advice = 'Rol oyuncusu olarak değerlendir.';
  }
  return { path, advice, gap };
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
            `<div class="fd-youth-path card"><h3>Genç Oyuncu Yolu</h3><p><strong>${y.path}</strong></p><p>${y.advice}</p><small>Potansiyel boşluğu: ${y.gap}</small></div>`);
        }
      }
    } catch (e) {}
  };
}

if (typeof window !== 'undefined') {
  window.fdYouthPathway = fdYouthPathway;
  setTimeout(fdInjectYouth, 700);
}
