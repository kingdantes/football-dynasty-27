'use strict';
const assert = c => { if (!c) throw new Error('fail'); };
function fdBudgetStatus(c) { return { available: Math.min(c.budget||0, (c.cash||0)*0.6) }; }
assert(fdBudgetStatus({budget:10e6, cash:8e6}).available > 0);
function fdMatchReadiness(ps) { return ps.filter(p => !p.injury).length * 10; }
assert(fdMatchReadiness([{injury:0},{injury:2}]) === 10);
function fdYouthPreview(c) { return { expectedAbility: 40 + (c.rep||60)*0.2 }; }
assert(fdYouthPreview({rep:80}).expectedAbility > 50);
console.log('budget-ready-youth: passed');
