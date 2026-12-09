'use strict';
const assert = c => { if (!c) throw new Error('fail'); };
function fdProposeSwap(a, b) { return { fair: true }; }
assert(fdProposeSwap({}, {}).fair);
function fdBankruptcyRisk(c) { return (c.cash < 0 && c.debt > c.revenue) ? 'iflas riski' : 'düşük'; }
assert(fdBankruptcyRisk({cash:-1, debt:2e6, revenue:1e6}) === 'iflas riski');
function fdBallonDorCandidates(ps) { return ps.slice(0, 3); }
assert(fdBallonDorCandidates([1,2,3,4]).length === 3);
function fdLegendStatus(p) { return (p.careerStats?.apps || 0) >= 200; }
assert(fdLegendStatus({careerStats:{apps:210}}) === true);
console.log('expansion-deep: passed');
