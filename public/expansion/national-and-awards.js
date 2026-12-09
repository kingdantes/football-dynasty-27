'use strict';
// National team management path, Ballon d'Or style awards, Team of the Season.

function fdNationalTeamOffer(managerRep) {
  if (managerRep < 70) return null;
  return { available: true, reputationRequired: 70, wage: 15000 + managerRep * 400 };
}

function fdBallonDorCandidates(players) {
  return [...(players || [])]
    .map(p => ({
      id: p.id,
      name: p.name,
      score: (p.stats?.goals || 0) * 4 + (p.stats?.assists || 0) * 2 + (p.ability || 60) * 0.3
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
}

function fdTeamOfTheSeason(players) {
  const byPos = pos => (players || []).filter(p => p.pos === pos)
    .sort((a, b) => (b.stats?.rating || b.ability || 0) - (a.stats?.rating || a.ability || 0))[0];
  return {
    GK: byPos('GK'),
    DEF: ['CB', 'LB', 'RB'].map(byPos).filter(Boolean),
    MID: ['DM', 'CM', 'AM'].map(byPos).filter(Boolean),
    ATT: ['LW', 'RW', 'ST'].map(byPos).filter(Boolean)
  };
}

if (typeof window !== 'undefined') {
  window.fdNationalTeamOffer = fdNationalTeamOffer;
  window.fdBallonDorCandidates = fdBallonDorCandidates;
  window.fdTeamOfTheSeason = fdTeamOfTheSeason;
}
