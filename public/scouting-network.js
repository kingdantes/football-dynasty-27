'use strict';
// Scouting reports with dated snapshots and reliability

function fdCreateScoutReport(player, scoutLevel = 10) {
  const reliability = clamp(0.4 + scoutLevel * 0.04, 0.4, 0.95);
  const noise = (1 - reliability) * 8;
  return {
    playerId: player.id,
    date: Date.now(),
    ability: clamp(player.ability + (Math.random() - 0.5) * noise, 1, 99),
    potential: clamp((player.potential || player.ability + 10) + (Math.random() - 0.5) * noise, 1, 99),
    value: player.value || 0,
    wage: player.contract?.wage || 0,
    injuryRisk: fdInitPlayerPsychology(player)?.traits?.injury_prone || 10,
    reliability,
    expires: Date.now() + 8 * 7 * 24 * 60 * 60 * 1000
  };
}

function fdScoutRecommendation(report) {
  if (report.potential > 80 && report.ability < 70) return 'future_star';
  if (report.ability > 78) return 'immediate';
  if (report.ability > 65) return 'squad';
  return 'reject';
}

if (typeof window !== 'undefined') {
  window.fdCreateScoutReport = fdCreateScoutReport;
  window.fdScoutRecommendation = fdScoutRecommendation;
}
