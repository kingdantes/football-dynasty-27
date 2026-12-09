'use strict';
// Customizable automation rules.

function fdDefaultRules() {
  return {
    autoRenew: { enabled: false, minAbility: 68, maxAge: 30 },
    autoSell: { enabled: false, maxAbility: 68, minAge: 30 },
    autoLoanYouth: { enabled: false, maxAge: 21, minPotentialGap: 8 },
    squadMode: 'best'
  };
}

function fdApplyRules(players, rules) {
  const r = rules || fdDefaultRules();
  const actions = [];
  (players || []).forEach(p => {
    if (r.autoRenew.enabled && (p.ability||0) >= r.autoRenew.minAbility && (p.age||99) <= r.autoRenew.maxAge && (p.contract?.years||2) <= 1) {
      actions.push({ type: 'renew', player: p.id });
    }
    if (r.autoSell.enabled && (p.ability||99) <= r.autoSell.maxAbility && (p.age||0) >= r.autoSell.minAge) {
      actions.push({ type: 'sell', player: p.id });
    }
    if (r.autoLoanYouth.enabled && (p.age||99) <= r.autoLoanYouth.maxAge && ((p.potential||0) - (p.ability||0)) >= r.autoLoanYouth.minPotentialGap) {
      actions.push({ type: 'loan', player: p.id });
    }
  });
  return actions;
}

function fdAutomationRulesPanel() {
  return `<div class="card"><h3>Otomasyon Kuralları</h3><p>Yenileme, satış ve genç kiralama kuralları özelleştirilebilir.</p></div>`;
}

if (typeof window !== 'undefined') {
  window.fdDefaultRules = fdDefaultRules;
  window.fdApplyRules = fdApplyRules;
  window.fdAutomationRulesPanel = fdAutomationRulesPanel;
}
