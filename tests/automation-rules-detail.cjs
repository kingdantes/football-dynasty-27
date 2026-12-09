'use strict';
const assert = c => { if (!c) throw new Error('fail'); };

function fdDefaultRules() {
  return {
    squad: { mode: 'best', minFitness: 65 },
    contracts: { autoRenew: false, renewMinAbility: 68 },
    transfers: { autoSell: false, autoLoanYouth: false }
  };
}
function fdApplyContractRules(players, rules) {
  if (!rules.contracts.autoRenew) return [];
  return players.filter(p => (p.ability||0) >= rules.contracts.renewMinAbility).map(p => ({ type: 'renew', playerId: p.id }));
}
const rules = fdDefaultRules();
rules.contracts.autoRenew = true;
const actions = fdApplyContractRules([{ id: 1, ability: 70, contract: { years: 1 } }], rules);
assert(actions.length === 1 && actions[0].type === 'renew');
assert(fdApplyContractRules([{ ability: 60 }], rules).length === 0);
console.log('automation-rules-detail: passed');
