'use strict';
// Board confidence, objectives, and sack risk

function fdBoardConfidence(club, manager) {
  let conf = 60;
  if (club.stats) {
    const ppg = (club.stats.points || 0) / Math.max(1, club.stats.played || 1);
    conf += (ppg - 1.5) * 20;
  }
  conf += (fdManagerReputation(manager) - 50) * 0.4;
  if (club.position && club.position > 10) conf -= 8;
  return clamp(conf, 5, 99);
}

function fdSackRisk(confidence) {
  if (confidence < 25) return 'high';
  if (confidence < 40) return 'medium';
  return 'low';
}

function fdSeasonObjective(club) {
  if (club.rep > 80) return 'title';
  if (club.rep > 70) return 'top4';
  if (club.rep > 60) return 'top8';
  return 'survival';
}

if (typeof window !== 'undefined') {
  window.fdBoardConfidence = fdBoardConfidence;
  window.fdSackRisk = fdSackRisk;
  window.fdSeasonObjective = fdSeasonObjective;
}
