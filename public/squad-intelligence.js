'use strict';
// Smarter squad selection considering morale, personality, form, and relationships

function fdSquadScore(player, pos, mode) {
  let score = player.ability || 50;
  const psy = fdInitPlayerPsychology(player);
  score *= (0.85 + (psy.morale || 70) * 0.002);
  score *= (0.9 + (psy.form || 50) * 0.002);
  if (mode === 'young' && player.age < 23) score *= 1.15;
  if (mode === 'potential' && player.potential > player.ability + 8) score *= 1.1;
  if (psy.traits.consistency < 8) score *= 0.96;
  if (psy.traits.pressure > 15 && mode === 'cup') score *= 1.06;
  // Position fit bonus (simplified)
  if (player.pos === pos) score *= 1.12;
  else if (player.fdSecondary && player.fdSecondary.pos === pos) score *= 1.05;
  return score;
}

function fdSelectBestXI(roster, formation, mode = 'best') {
  const slots = formationMap[formation] || POS;
  const selected = [];
  const used = new Set();
  for (const pos of slots) {
    let best = null, bestScore = -1;
    for (const p of roster) {
      if (used.has(p.id) || p.injury || p.fdBan > 0) continue;
      const s = fdSquadScore(p, pos, mode);
      if (s > bestScore) { bestScore = s; best = p; }
    }
    if (best) {
      selected.push(best.id);
      used.add(best.id);
    } else selected.push(null);
  }
  return selected;
}

if (typeof window !== 'undefined') {
  window.fdSquadScore = fdSquadScore;
  window.fdSelectBestXI = fdSelectBestXI;
}
