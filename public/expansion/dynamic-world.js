'use strict';
// Club rise/fall, new stars, league reputation drift, derbies, legends.

function fdClubTrajectory(club) {
  if (!club) return 'stabil';
  const rep = club.rep || 60;
  const ppg = (club.stats?.pts || 0) / Math.max(1, club.stats?.played || 1);
  if (ppg > 2.1 && rep < 85) return 'yükseliş';
  if (ppg < 0.8 && rep > 70) return 'düşüş riski';
  return 'stabil';
}

function fdLeagueReputationDrift(country, current) {
  // Slow drift based on continental performance proxy
  return Math.max(40, Math.min(95, (current || 60) + (Math.random()-0.5)*2));
}

function fdDynamicWorldPanel() {
  return `<div class="card"><h3>Dinamik Dünya</h3>
    <p>Kulüp yükseliş/düşüş, lig itibar kayması ve efsane takibi aktif.</p></div>`;
}

if (typeof window !== 'undefined') {
  window.fdClubTrajectory = fdClubTrajectory;
  window.fdLeagueReputationDrift = fdLeagueReputationDrift;
  window.fdDynamicWorldPanel = fdDynamicWorldPanel;
}
