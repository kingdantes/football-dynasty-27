'use strict';
// Season awards, records, and history archive helpers

function fdAwardCandidates(players, stat = 'goals') {
  return [...players]
    .filter(p => (p.stats?.[stat] || 0) > 0)
    .sort((a, b) => (b.stats?.[stat] || 0) - (a.stats?.[stat] || 0))
    .slice(0, 10);
}

function fdSeasonAwards(players) {
  return {
    goldenBoot: fdAwardCandidates(players, 'goals')[0] || null,
    mostAssists: fdAwardCandidates(players, 'assists')[0] || null,
    bestPlayer: fdAwardCandidates(players, 'rating')[0] || null,
    youngPlayer: fdAwardCandidates(players.filter(p => p.age <= 21), 'rating')[0] || null
  };
}

function fdArchiveSeason(seasonData) {
  return {
    year: seasonData.year,
    champion: seasonData.champion,
    awards: seasonData.awards,
    topScorer: seasonData.topScorer,
    archivedAt: Date.now()
  };
}

if (typeof window !== 'undefined') {
  window.fdSeasonAwards = fdSeasonAwards;
  window.fdArchiveSeason = fdArchiveSeason;
  window.fdAwardCandidates = fdAwardCandidates;
}
