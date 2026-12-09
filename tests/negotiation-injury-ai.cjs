'use strict';
const assert = c => { if (!c) throw new Error('fail'); };
function fdNegotiationBreakdown(p) {
  return { multiplier: (p.ambition||50) >= 75 ? 1.18 : 1 };
}
assert(fdNegotiationBreakdown({ambition:80}).multiplier > 1);
function fdInjuryOutlook(p) {
  return { estimated: p.age >= 32 ? Math.ceil(p.injury * 1.15) : p.injury };
}
assert(fdInjuryOutlook({injury:4, age:33}).estimated >= 4);
function fdAIClubReason(c) {
  return (c.stats?.pts||0) / (c.stats?.played||1) < 1 ? 'pressure' : 'ok';
}
assert(fdAIClubReason({stats:{pts:5, played:10}, rep:75}).includes('pressure'));
console.log('negotiation-injury-ai: passed');
