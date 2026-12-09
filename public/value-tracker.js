'use strict';
// Simple value trend note from form and age.

function fdValueTrend(p) {
  if (!p) return 'Stabil';
  const age = p.age || 25;
  const form = p.form || 6.5;
  if (age <= 23 && form >= 7) return 'Yükseliş potansiyeli';
  if (age >= 31 && form < 6) return 'Düşüş riski';
  if (form >= 7.5) return 'Form nedeniyle artabilir';
  return 'Stabil';
}

function fdInjectValue() {
  if (typeof playerProfile !== 'function') return;
  const orig = playerProfile;
  window.playerProfile = function(id) {
    orig(id);
    try {
      const p = typeof playerById === 'function' ? playerById(id) : null;
      const modal = document.getElementById('modalContent');
      if (p && modal && !modal.querySelector('.fd-value-trend')) {
        modal.insertAdjacentHTML('beforeend',
          `<div class="fd-value-trend card"><h3>Değer Trendi</h3><p>${fdValueTrend(p)}</p></div>`);
      }
    } catch (e) {}
  };
}

if (typeof window !== 'undefined') {
  window.fdValueTrend = fdValueTrend;
  setTimeout(fdInjectValue, 1100);
}
