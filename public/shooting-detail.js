'use strict';
// Shooting and penalty strength from existing finishing and composure.

function fdShootingProfile(p) {
  if (!p) return null;
  const fin = p.attrs?.Bitiricilik || 10;
  const comp = p.attrs?.Soğukkanlılık || 10;
  const pen = Math.round((fin * 0.7 + comp * 0.3) * 5);
  const open = Math.round(fin * 5);
  return {
    openPlay: open,
    penalty: pen,
    label: pen >= 75 ? 'Güvenilir penaltıcı' : pen >= 55 ? 'Orta' : 'Riskli'
  };
}

function fdInjectShooting() {
  if (typeof playerProfile !== 'function') return;
  const orig = playerProfile;
  window.playerProfile = function(id) {
    orig(id);
    try {
      const p = typeof playerById === 'function' ? playerById(id) : null;
      const modal = document.getElementById('modalContent');
      if (p && modal && !modal.querySelector('.fd-shoot')) {
        const s = fdShootingProfile(p);
        if (s) {
          modal.insertAdjacentHTML('beforeend',
            `<div class="fd-shoot card"><h3>Şut Profili</h3><p>Açık oyun: ${s.openPlay} · Penaltı: ${s.penalty}</p><p>${s.label}</p></div>`);
        }
      }
    } catch (e) {}
  };
}

if (typeof window !== 'undefined') {
  window.fdShootingProfile = fdShootingProfile;
  setTimeout(fdInjectShooting, 1000);
}
