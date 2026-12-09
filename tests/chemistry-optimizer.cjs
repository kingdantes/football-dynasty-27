'use strict';
const assert = c => { if (!c) throw new Error('fail'); };

function fdPairChemistry(a, b) {
  let c = 50;
  if (a.club && a.club === b.club) c += 6;
  return c;
}
function fdNetworkChemistry(players) {
  if (players.length < 2) return 50;
  return fdPairChemistry(players[0], players[1]);
}
const p1 = { id: 1, club: 5, professionalism: 15 };
const p2 = { id: 2, club: 5, professionalism: 14 };
assert(fdPairChemistry(p1, p2) > 50);
assert(fdNetworkChemistry([p1, p2]) > 50);
console.log('chemistry-optimizer: passed');
