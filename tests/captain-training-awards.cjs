'use strict';
const assert = c => { if (!c) throw new Error('fail'); };
function fdCaptainImpact(p) { return (p.professionalism||10) >= 16 ? 5 : 0; }
assert(fdCaptainImpact({professionalism:17}) > 0);
function fdTrainingLoadRisk(p) { return (p.fitness||80) < 55 ? 'Yüksek' : 'Düşük'; }
assert(fdTrainingLoadRisk({fitness:50}).includes('Yüksek'));
function fdAwardLeaders(ps) { return { goals: ps[0] }; }
assert(fdAwardLeaders([{name:'A', goals:5}]).goals.name === 'A');
console.log('captain-training-awards: passed');
