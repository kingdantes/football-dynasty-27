'use strict';
// Contract satisfaction from wage vs ability and years left.

function fdContractSatisfaction(p) {
  if (!p) return 50;
  const ability = p.ability || 60;
  const wage = p.contract?.wage || p.wage || 20000;
  const years = p.contract?.years || p.contract || 2;
  let sat = 60;
  const expected = ability * 800;
  if (wage >= expected * 1.1) sat += 15;
  else if (wage < expected * 0.7) sat -= 20;
  if (years <= 1) sat -= 10;
  if (years >= 4) sat += 5;
  return Math.round(Math.max(15, Math.min(95, sat)));
}

function fdSatLabel(s) {
  if (s >= 75) return 'Memnun';
  if (s >= 50) return 'Nötr';
  return 'Rahatsız';
}

function fdInjectContract() {
  if (typeof playerProfile !== 'function') return;
  const orig = playerProfile;
  window.playerProfile = function(id) {
    orig(id);
    try {
      const p = typeof playerById === 'function' ? playerById(id) : null;
      const modal = document.getElementById('modalContent');
      if (p && modal && !modal.querySelector('.fd-contract-sat')) {
        const s = fdContractSatisfaction(p);
        modal.insertAdjacentHTML('beforeend',
          `<div class="fd-contract-sat card"><h3>Sözleşme Memnuniyeti</h3><p><strong>${s}</strong> — ${fdSatLabel(s)}</p></div>`);
      }
    } catch (e) {}
  };
}

if (typeof window !== 'undefined') {
  window.fdContractSatisfaction = fdContractSatisfaction;
  setTimeout(fdInjectContract, 900);
}
