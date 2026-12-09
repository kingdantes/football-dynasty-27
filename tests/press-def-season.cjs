'use strict';
const assert = c => { if (!c) throw new Error('fail'); };
function fdPressingStrength(ps) { return ps.length ? 60 : 40; }
assert(fdPressingStrength([{}]) >= 50);
function fdDefenseStrength(ps) { return ps.some(p => p.pos === 'CB') ? 70 : 45; }
assert(fdDefenseStrength([{pos:'CB'}]) > 50);
function fdSeasonSummary(c) { return { pts: c.stats?.pts || 0 }; }
assert(fdSeasonSummary({stats:{pts:30}}).pts === 30);
console.log('press-def-season: passed');
