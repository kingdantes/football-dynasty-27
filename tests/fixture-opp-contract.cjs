'use strict';
const assert = c => { if (!c) throw new Error('fail'); };
function fdFixtureDifficulty(o) { return (o.rep||60) > 80 ? 80 : 50; }
assert(fdFixtureDifficulty({rep:85}) >= 70);
function fdOpponentSnapshot(o) { return 'İtibar ' + (o.rep||60); }
assert(fdOpponentSnapshot({rep:70}).includes('70'));
function fdContractSatisfaction(p) { return (p.contract?.years||2) <= 1 ? 40 : 70; }
assert(fdContractSatisfaction({contract:{years:1}}) < 50);
console.log('fixture-opp-contract: passed');
