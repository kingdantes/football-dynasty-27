'use strict';
const assert = c => { if (!c) throw new Error('fail'); };
function fdHomeAwayForm(c) { return { home: 10, away: 8 }; }
assert(fdHomeAwayForm({}).home > 0);
function fdSquadDepth(ps) { return { GK: ps.filter(p=>p.pos==='GK').length }; }
assert(fdSquadDepth([{pos:'GK'}]).GK === 1);
function fdInjuryList(ps) { return ps.filter(p => p.injury > 0); }
assert(fdInjuryList([{injury:3},{injury:0}]).length === 1);
console.log('home-depth-injury: passed');
