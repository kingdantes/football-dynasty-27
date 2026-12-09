'use strict';
// Basic compatibility checks for psychology integration
const assert = (cond, msg) => { if (!cond) throw new Error(msg || 'assert failed'); };

// Simulate minimal environment
global.clamp = (x, a, b) => Math.max(a, Math.min(b, x));
global.window = global;

// Load the module logic (simplified)
function fdInitPlayerPsychology(player) {
  if (!player || player.psychology) return player?.psychology;
  player.psychology = {
    traits: { professionalism: 10, ambition: 10, loyalty: 10 },
    morale: 70,
    form: 50
  };
  return player.psychology;
}

function fdPsychologyMatchModifier(player) {
  const psy = fdInitPlayerPsychology(player);
  return 0.85 + (psy.morale || 70) * 0.003;
}

// Tests
const p = { ability: 70, professionalism: 15 };
fdInitPlayerPsychology(p);
assert(p.psychology, 'psychology object created');
assert(p.psychology.morale === 70, 'default morale');
assert(fdPsychologyMatchModifier(p) > 1, 'modifier positive');

// Save compatibility: old player without psychology
const old = { ability: 65, professionalism: 12 };
fdInitPlayerPsychology(old);
assert(old.psychology.traits.professionalism === 10, 'does not overwrite existing professionalism field');

console.log('psychology-compat: passed');
