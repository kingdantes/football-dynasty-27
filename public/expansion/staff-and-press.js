'use strict';
// Technical staff hiring and press conference effects.

function fdStaffCandidate(role) {
  const rating = 50 + Math.floor(Math.random() * 40);
  const wage = 8000 + rating * 400;
  return { role, rating, wage, name: 'Aday ' + Math.floor(Math.random()*1000) };
}

function fdStaffEffect(staff) {
  if (!staff) return 1;
  return 1 + (staff.rating - 60) * 0.004;
}

function fdPressEffect(choice, currentMorale) {
  let delta = 0;
  if (choice === 'Pozitif') delta = 4;
  else if (choice === 'Savunmacı') delta = -3;
  else delta = 1;
  return Math.max(10, Math.min(100, (currentMorale || 60) + delta));
}

function fdStaffPanel() {
  return `<div class="card"><h3>Teknik Ekip</h3><p>Aday üretimi ve etki çarpanı hazır. Basın toplantısı moral etkisi aktif.</p></div>`;
}

if (typeof window !== 'undefined') {
  window.fdStaffCandidate = fdStaffCandidate;
  window.fdStaffEffect = fdStaffEffect;
  window.fdPressEffect = fdPressEffect;
  window.fdStaffPanel = fdStaffPanel;
}
