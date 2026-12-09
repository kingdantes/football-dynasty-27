'use strict';
const assert = c => { if (!c) throw new Error('fail'); };

function fdEnsurePlayerWorld(p) {
  p.fdWorld = p.fdWorld || { unhappiness: 0, transferDemand: false, personality: { ambition: 50 } };
  return p.fdWorld;
}
const p = {};
fdEnsurePlayerWorld(p);
assert(p.fdWorld);

function fdClubFinHealth(c) {
  return { status: (c.debt||0) / (c.revenue||1) > 1 ? 'kriz' : 'sağlıklı' };
}
assert(fdClubFinHealth({debt: 2e6, revenue: 1e6}).status === 'kriz');

function fdAutoRenewRule(p) {
  return (p.contract?.years||2) <= 1 && (p.ability||0) >= 68;
}
assert(fdAutoRenewRule({contract:{years:1}, ability:70}) === true);

console.log('expansion-smoke: passed');
