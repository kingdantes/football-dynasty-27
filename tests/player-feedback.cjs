'use strict';
const assert = c => { if (!c) throw new Error('fail'); };
function fdPlayerStatusSummary(p) {
  const prof = p.professionalism ?? 10;
  return prof >= 16 ? 'high' : 'ok';
}
assert(fdPlayerStatusSummary({professionalism:17}).includes('high'));
assert(fdPlayerStatusSummary({professionalism:9}) === 'ok');
console.log('player-feedback: passed');
