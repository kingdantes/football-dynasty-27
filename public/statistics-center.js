'use strict';
// Per-90, career totals, and comparison helpers

function fdPer90(value, minutes) {
  if (!minutes || minutes < 1) return 0;
  return Math.round((value / minutes) * 90 * 100) / 100;
}

function fdPlayerComparison(a, b) {
  return {
    ability: [a.ability, b.ability],
    age: [a.age, b.age],
    potential: [a.potential || a.ability, b.potential || b.ability],
    morale: [fdInitPlayerPsychology(a).morale, fdInitPlayerPsychology(b).morale],
    value: [a.value || 0, b.value || 0]
  };
}

function fdCareerSummary(player) {
  const s = player.careerStats || {};
  return {
    apps: s.apps || 0,
    goals: s.goals || 0,
    assists: s.assists || 0,
    per90Goals: fdPer90(s.goals || 0, s.minutes || 0),
    per90Assists: fdPer90(s.assists || 0, s.minutes || 0)
  };
}

if (typeof window !== 'undefined') {
  window.fdPer90 = fdPer90;
  window.fdPlayerComparison = fdPlayerComparison;
  window.fdCareerSummary = fdCareerSummary;
}
