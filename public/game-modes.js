'use strict';
// Game mode definitions and rule modifiers

const fdGameModes = {
  classic: { name: 'Klasik Kariyer', rules: { transfers: true, finance: true, board: true } },
  unemployed: { name: 'İşsiz Başlangıç', rules: { startUnemployed: true, lowerOffers: true } },
  realistic: { name: 'Gerçekçi', rules: { strictFinance: true, injuryRealism: true, slowerDev: true } },
  fast: { name: 'Hızlı', rules: { autoDelegation: true, fasterSim: true } },
  academy: { name: 'Altyapı Meydan Okuması', rules: { youthFocus: true, limitedTransfers: true } },
  crisis: { name: 'Kriz Kurtarma', rules: { startDebt: true, lowRep: true } }
};

function fdApplyModeRules(modeKey, state) {
  const mode = fdGameModes[modeKey] || fdGameModes.classic;
  state.modeRules = mode.rules;
  return mode;
}

if (typeof window !== 'undefined') {
  window.fdGameModes = fdGameModes;
  window.fdApplyModeRules = fdApplyModeRules;
}
