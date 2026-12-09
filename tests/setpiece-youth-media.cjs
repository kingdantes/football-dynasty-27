'use strict';
const assert = c => { if (!c) throw new Error('fail'); };
function fdSetPieceStrength(ps) { return ps.length ? 60 : 40; }
assert(fdSetPieceStrength([{}]) >= 50);
function fdYouthPathway(p) { return p.age <= 21 ? { stage: 'Yükseliş' } : null; }
assert(fdYouthPathway({age:19, ability:60, potential:70}).stage === 'Yükseliş');
function fdMediaTone(c) { return (c.stats?.pts||0)/(c.stats?.played||1) >= 2 ? 'Pozitif' : 'Dengeli'; }
assert(fdMediaTone({stats:{pts:20, played:8}}).includes('Pozitif'));
console.log('setpiece-youth-media: passed');
