'use strict';
const assert = c => { if (!c) throw new Error('fail'); };
function fdDevelopmentOutlook(p) {
  const gap = (p.potential||p.ability) - p.ability;
  return { rate: p.age <= 21 && gap >= 6 ? 1.25 : 1 };
}
assert(fdDevelopmentOutlook({age:20,ability:60,potential:70}).rate > 1);
function fdChemistryScore(ps) { return ps.length > 1 ? 70 : 50; }
assert(fdChemistryScore([{},{}]) === 70);
function fdFinanceOutlook(c) { return { risk: (c.cash||0) < 0 ? 'Yüksek' : 'Düşük' }; }
assert(fdFinanceOutlook({cash:1e6}).risk === 'Düşük');
console.log('depth-modules: passed');
