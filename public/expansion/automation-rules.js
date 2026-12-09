'use strict';
// Detailed, customizable automation rules.
// Expands existing squad modes and adds fine-grained controls. Save-compatible.

function fdDefaultRules() {
  return {
    squad: {
      mode: 'best',           // best | rotation | youth | opponent | balanced | fitness
      minFitness: 65,
      maxConsecutiveStarts: 3,
      protectYouth: true
    },
    contracts: {
      autoRenew: false,
      renewMinAbility: 68,
      renewMaxAge: 30,
      renewMinYearsLeft: 1,
      renewWageCapMultiplier: 1.15
    },
    transfers: {
      autoSell: false,
      sellMaxAbility: 66,
      sellMinAge: 30,
      sellIfUnhappy: true,
      autoLoanYouth: false,
      loanMaxAge: 21,
      loanMinPotentialGap: 7,
      loanPreferLowerLeague: true
    },
    training: {
      autoLoad: false,
      reduceIfFatigued: true,
      focusYouth: false
    },
    delegation: {
      assistantTactics: false,
      scoutShortlist: false,
      dofNegotiations: false
    }
  };
}

function fdApplySquadRules(players, rules) {
  const r = rules?.squad || fdDefaultRules().squad;
  return (players || []).map(p => {
    let priority = p.ability || 50;
    if (r.mode === 'youth' && (p.age || 99) <= 23) priority += 12;
    if (r.mode === 'fitness' && (p.fitness || 0) >= r.minFitness) priority += 8;
    if (r.mode === 'rotation' && (p.consecutiveStarts || 0) >= r.maxConsecutiveStarts) priority -= 15;
    if (r.protectYouth && (p.age || 99) <= 19 && (p.fitness || 100) < 75) priority -= 10;
    return { id: p.id, priority, eligible: !p.injury && (p.fitness || 0) >= r.minFitness };
  }).sort((a, b) => b.priority - a.priority);
}

function fdApplyContractRules(players, rules) {
  const r = rules?.contracts || fdDefaultRules().contracts;
  const actions = [];
  if (!r.autoRenew) return actions;
  (players || []).forEach(p => {
    const years = p.contract?.years || p.contract || 2;
    if (years <= r.renewMinYearsLeft &&
        (p.ability || 0) >= r.renewMinAbility &&
        (p.age || 99) <= r.renewMaxAge) {
      actions.push({
        type: 'renew',
        playerId: p.id,
        suggestedWage: Math.round((p.contract?.wage || p.wage || 20000) * r.renewWageCapMultiplier)
      });
    }
  });
  return actions;
}

function fdApplyTransferRules(players, rules) {
  const r = rules?.transfers || fdDefaultRules().transfers;
  const actions = [];
  (players || []).forEach(p => {
    if (r.autoSell &&
        (p.ability || 99) <= r.sellMaxAbility &&
        (p.age || 0) >= r.sellMinAge) {
      actions.push({ type: 'sell', playerId: p.id, reason: 'yaş/yetenek kuralı' });
    }
    if (r.sellIfUnhappy && p.fdWorld?.transferDemand) {
      actions.push({ type: 'sell', playerId: p.id, reason: 'transfer talebi' });
    }
    if (r.autoLoanYouth &&
        (p.age || 99) <= r.loanMaxAge &&
        ((p.potential || 0) - (p.ability || 0)) >= r.loanMinPotentialGap) {
      actions.push({ type: 'loan', playerId: p.id, reason: 'gelişim kiralaması' });
    }
  });
  return actions;
}

function fdRulesSummary(rules) {
  const r = rules || fdDefaultRules();
  return {
    squad: r.squad.mode,
    autoRenew: r.contracts.autoRenew,
    autoSell: r.transfers.autoSell,
    autoLoan: r.transfers.autoLoanYouth,
    delegation: Object.entries(r.delegation).filter(([, v]) => v).map(([k]) => k)
  };
}

function fdAutomationRulesPanel() {
  const s = fdRulesSummary();
  return `<div class="card"><h3>Otomasyon Kuralları</h3>
    <p>Kadro modu: <strong>${s.squad}</strong></p>
    <p>Otomatik yenileme: ${s.autoRenew ? 'Açık' : 'Kapalı'}</p>
    <p>Otomatik satış: ${s.autoSell ? 'Açık' : 'Kapalı'}</p>
    <p>Genç kiralama: ${s.autoLoan ? 'Açık' : 'Kapalı'}</p>
    <p>Görev devri: ${s.delegation.length ? s.delegation.join(', ') : 'Yok'}</p>
    <small>Kurallar fdDefaultRules() ile özelleştirilebilir.</small></div>`;
}

if (typeof window !== 'undefined') {
  window.fdDefaultRules = fdDefaultRules;
  window.fdApplySquadRules = fdApplySquadRules;
  window.fdApplyContractRules = fdApplyContractRules;
  window.fdApplyTransferRules = fdApplyTransferRules;
  window.fdRulesSummary = fdRulesSummary;
  window.fdAutomationRulesPanel = fdAutomationRulesPanel;
}
