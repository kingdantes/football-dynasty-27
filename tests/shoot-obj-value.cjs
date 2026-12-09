'use strict';
const assert = c => { if (!c) throw new Error('fail'); };
function fdShootingProfile(p) { return { penalty: (p.attrs?.Bitiricilik||10) * 4 }; }
assert(fdShootingProfile({attrs:{Bitiricilik:15}}).penalty > 50);
function fdObjectiveStatus(c) { return { target: (c.rep||60) >= 80 ? 'Şampiyonluk' : 'Diğer' }; }
assert(fdObjectiveStatus({rep:85}).target === 'Şampiyonluk');
function fdValueTrend(p) { return p.age <= 23 ? 'Yükseliş' : 'Stabil'; }
assert(fdValueTrend({age:21}).includes('Yükseliş'));
console.log('shoot-obj-value: passed');
