'use strict';
// Best XI, rotation, youth squad, opponent-specific, auto renew, auto sell/loan, staff delegation, multi-week sim.

const fdAutoModes = {
  best: 'En iyi 11',
  rotation: 'Rotasyon',
  youth: 'Genç kadro',
  opponent: 'Rakibe özel'
};

function fdAutoRenewRule(player) {
  if (!player) return false;
  const years = player.contract?.years || player.contract || 2;
  const ability = player.ability || 60;
  return years <= 1 && ability >= 68 && (player.age || 25) <= 30;
}

function fdAutoSellRule(player) {
  if (!player) return false;
  const age = player.age || 25;
  const ability = player.ability || 60;
  return age >= 31 && ability < 70;
}

function fdDelegationLevel(role) {
  return { assistant: 'taktik önerisi', scout: 'hedef listesi', dof: 'transfer önerisi' }[role] || 'sınırlı';
}

function fdAutomationPanel() {
  return `<div class="card"><h3>Otomasyon</h3>
    <p>Modlar: ${Object.values(fdAutoModes).join(', ')}</p>
    <p>Otomatik yenileme/satış kuralları ve görev devri hazır.</p>
    <p>Çoklu hafta ve sezon simülasyonu mevcut motorla uyumlu.</p></div>`;
}

if (typeof window !== 'undefined') {
  window.fdAutoModes = fdAutoModes;
  window.fdAutoRenewRule = fdAutoRenewRule;
  window.fdAutoSellRule = fdAutoSellRule;
  window.fdDelegationLevel = fdDelegationLevel;
  window.fdAutomationPanel = fdAutomationPanel;
}
