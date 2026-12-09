'use strict';
const assert = c => { if (!c) throw new Error('fail'); };
function fdSetPieceRating(p, t) {
  return t === 'penalty' ? (p.attrs?.Bitiricilik || 10) : 10;
}
assert(fdSetPieceRating({attrs:{Bitiricilik:16}}, 'penalty') === 16);
function fdYouthPathway(p) {
  const gap = (p.potential||0) - p.ability;
  return gap >= 10 ? 'star' : 'normal';
}
assert(fdYouthPathway({age:19, ability:60, potential:72}) === 'star');
function fdMediaToneEffect(t) { return t === 'positive' ? 4 : 0; }
assert(fdMediaToneEffect('positive') === 4);
console.log('setpiece-youth-media: passed');
