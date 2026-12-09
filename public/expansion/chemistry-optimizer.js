'use strict';
// Chemistry network optimization for squad selection.
// Builds on existing fit/score and adds pairwise chemistry bonuses.
// Save-compatible, non-destructive.

function fdPairChemistry(a, b) {
  if (!a || !b || a.id === b.id) return 0;
  let chem = 50;
  // Professionalism alignment
  const pa = a.professionalism ?? 10, pb = b.professionalism ?? 10;
  chem += (20 - Math.abs(pa - pb)) * 0.8;
  // Loyalty
  const la = a.loyalty ?? 50, lb = b.loyalty ?? 50;
  chem += (la + lb - 100) * 0.15;
  // Shared club time proxy
  if (a.club && a.club === b.club) chem += 6;
  // Age proximity (better understanding)
  if (Math.abs((a.age || 25) - (b.age || 25)) <= 4) chem += 4;
  // Explicit relationship if present
  const rel = a.fdWorld?.relationships?.teammates?.[b.id];
  if (rel) chem += (rel - 50) * 0.3;
  return Math.max(15, Math.min(95, chem));
}

function fdNetworkChemistry(players) {
  if (!players || players.length < 2) return 50;
  let sum = 0, n = 0;
  for (let i = 0; i < players.length; i++) {
    for (let j = i + 1; j < players.length; j++) {
      sum += fdPairChemistry(players[i], players[j]);
      n++;
    }
  }
  return n ? Math.round(sum / n) : 50;
}

function fdChemistryAdjustedScore(player, pos, mode, selectedPlayers) {
  // Base score (fallback if core score missing)
  let base = (player.ability || 50) * 1.2 + (player.fitness || 70) * 0.15;
  if (typeof score === 'function') {
    try { base = score(player, pos, mode); } catch (e) {}
  }
  // Chemistry bonus with already selected
  if (selectedPlayers && selectedPlayers.length) {
    const avgChem = selectedPlayers.reduce((s, other) => s + fdPairChemistry(player, other), 0) / selectedPlayers.length;
    base += (avgChem - 50) * 0.35;
  }
  return base;
}

function fdOptimizeXIWithChemistry(roster, formation, mode = 'best') {
  const slots = (typeof formationMap !== 'undefined' && formationMap[formation]) || 
                ['GK','LB','CB','CB','RB','DM','CM','AM','LW','RW','ST'];
  const selected = [];
  const selectedPlayers = [];
  const used = new Set();

  for (const pos of slots) {
    let best = null, bestScore = -Infinity;
    for (const p of roster) {
      if (used.has(p.id) || p.injury || (p.fdBan > 0)) continue;
      const fitVal = (typeof fit === 'function') ? fit(pos, p) : (p.pos === pos ? 1 : 0.5);
      if (fitVal <= 0) continue;
      const s = fdChemistryAdjustedScore(p, pos, mode, selectedPlayers) * (0.7 + 0.3 * fitVal);
      if (s > bestScore) { bestScore = s; best = p; }
    }
    if (best) {
      selected.push(best.id);
      selectedPlayers.push(best);
      used.add(best.id);
    } else {
      selected.push(null);
    }
  }

  return {
    xi: selected,
    chemistry: fdNetworkChemistry(selectedPlayers),
    players: selectedPlayers
  };
}

function fdChemistryOptimizerPanel(result) {
  if (!result) return '';
  return `<div class="card"><h3>Kimya Optimizasyonu</h3>
    <p>Ağ skoru: <strong>${result.chemistry}</strong></p>
    <p>İlk 11 seçildi (${result.xi.filter(Boolean).length} oyuncu)</p>
    <small>İkili profesyonellik, sadakat ve birlikte olma süresine göre.</small></div>`;
}

if (typeof window !== 'undefined') {
  window.fdPairChemistry = fdPairChemistry;
  window.fdNetworkChemistry = fdNetworkChemistry;
  window.fdChemistryAdjustedScore = fdChemistryAdjustedScore;
  window.fdOptimizeXIWithChemistry = fdOptimizeXIWithChemistry;
  window.fdChemistryOptimizerPanel = fdChemistryOptimizerPanel;
}
