'use strict';
// Club legends, historical records, rivalry intensity.

function fdLegendStatus(player) {
  if (!player) return false;
  const apps = player.careerStats?.apps || player.stats?.apps || 0;
  const goals = player.careerStats?.goals || player.stats?.goals || 0;
  return apps >= 200 || goals >= 80 || (player.age >= 32 && apps >= 120);
}

function fdRecordTracker(record, value) {
  return { type: record, value, date: Date.now() };
}

function fdDerbyIntensity(clubA, clubB) {
  // Simple rivalry score
  const sameCountry = clubA?.country === clubB?.country;
  const bothBig = (clubA?.rep || 0) > 75 && (clubB?.rep || 0) > 75;
  return sameCountry && bothBig ? 90 : sameCountry ? 60 : 30;
}

if (typeof window !== 'undefined') {
  window.fdLegendStatus = fdLegendStatus;
  window.fdRecordTracker = fdRecordTracker;
  window.fdDerbyIntensity = fdDerbyIntensity;
}
