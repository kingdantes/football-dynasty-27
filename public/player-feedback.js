'use strict';
// Detailed player feedback using existing professionalism, form, morale and development data.
// Does not overwrite core systems.

function fdPlayerStatusSummary(p) {
  if (!p) return '';
  const prof = p.professionalism ?? 10;
  const mor = p.morale ?? 70;
  const form = p.form ?? 6.5;
  const potGap = (p.potential || p.ability) - p.ability;
  let lines = [];
  if (prof >= 16) lines.push('Yüksek profesyonellik: antrenman verimi iyi.');
  else if (prof <= 8) lines.push('Düşük profesyonellik: gelişim yavaşlayabilir.');
  if (mor >= 80) lines.push('Moral yüksek, performans artışı beklenir.');
  else if (mor <= 40) lines.push('Moral düşük, dikkat ve karar kalitesi etkilenebilir.');
  if (form >= 7.5) lines.push('Formda.');
  else if (form <= 5.5) lines.push('Form düşüşte.');
  if (potGap >= 8 && p.age <= 23) lines.push('Yüksek potansiyel: düzenli süre ile gelişebilir.');
  if (p.injury > 0) lines.push('Sakat: ' + p.injury + ' hafta.');
  return lines.join(' ');
}

function fdInjectFeedback() {
  if (typeof playerProfile !== 'function') return;
  const orig = playerProfile;
  window.playerProfile = function(id) {
    orig(id);
    try {
      const p = typeof playerById === 'function' ? playerById(id) : null;
      const modal = document.getElementById('modalContent');
      if (p && modal && !modal.querySelector('.fd-feedback')) {
        const txt = fdPlayerStatusSummary(p);
        if (txt) {
          modal.insertAdjacentHTML('beforeend',
            '<div class="fd-feedback card"><h3>Durum Özeti</h3><p>' + txt + '</p></div>');
        }
      }
    } catch (e) {}
  };
}

if (typeof window !== 'undefined') {
  window.fdPlayerStatusSummary = fdPlayerStatusSummary;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fdInjectFeedback);
  } else setTimeout(fdInjectFeedback, 400);
}
