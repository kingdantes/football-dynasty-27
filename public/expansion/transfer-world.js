'use strict';
// Transfer competition, rumors, swaps, sell-on, buy-back, deadline day.

function fdCreateRumor(player, fromClub, toClub) {
  return {
    id: Date.now() + Math.random(),
    playerId: player?.id,
    playerName: player?.name || 'Bilinmeyen',
    from: fromClub,
    to: toClub,
    strength: 30 + Math.floor(Math.random()*50),
    week: (typeof S !== 'undefined' && S.week) || 1
  };
}

function fdSellOnClause(baseValue, rate = 0.1) {
  return { rate, futureShare: Math.round(baseValue * rate) };
}

function fdBuyBackOption(value, years = 2) {
  return { value: Math.round(value * 1.15), expiresYear: ((typeof S !== 'undefined' && S.year) || 2026) + years };
}

function fdDeadlineDayModifier() {
  // Last days of window increase urgency
  const week = (typeof S !== 'undefined' && S.week) || 1;
  return (week % 20 > 16) ? 1.25 : 1;
}

function fdTransferWorldPanel() {
  return `<div class="card"><h3>Transfer Dünyası</h3>
    <p>Söylenti, takas, sonraki satıştan pay, geri alma ve son gün çarpanı aktif.</p>
    <p>Son gün çarpanı: ${fdDeadlineDayModifier().toFixed(2)}x</p></div>`;
}

if (typeof window !== 'undefined') {
  window.fdCreateRumor = fdCreateRumor;
  window.fdSellOnClause = fdSellOnClause;
  window.fdBuyBackOption = fdBuyBackOption;
  window.fdDeadlineDayModifier = fdDeadlineDayModifier;
  window.fdTransferWorldPanel = fdTransferWorldPanel;
}
