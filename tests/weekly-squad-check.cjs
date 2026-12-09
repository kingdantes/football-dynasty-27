'use strict';
const assert = c => { if (!c) throw new Error('fail'); };
function fdApplySquadRules(players) {
  return players.map(p => ({ id: p.id, eligible: !p.injury, priority: p.ability || 50 }));
}
function fdWeeklySquadCheck(players) {
  const ranked = fdApplySquadRules(players);
  return { xi: ranked.filter(r => r.eligible).slice(0, 11).map(r => r.id) };
}
const res = fdWeeklySquadCheck([{id:1, ability:80}, {id:2, injury:1, ability:90}, {id:3, ability:70}]);
assert(res.xi.length === 2);
assert(!res.xi.includes(2));
console.log('weekly-squad-check: passed');
