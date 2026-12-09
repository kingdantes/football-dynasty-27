'use strict';
// Youth academy depth, international scouting, U19, mentoring, loans for growth.

function fdAcademyQuality(club) {
  const rep = club?.rep || 60;
  return Math.round(40 + rep * 0.4);
}

function fdScoutRegionBonus(region) {
  const bonuses = { 'Güney Amerika': 8, 'Afrika': 6, 'Avrupa': 4, 'Asya': 3 };
  return bonuses[region] || 2;
}

function fdYouthLoanRecommendation(player) {
  if (!player || player.age > 22) return null;
  const gap = (player.potential || player.ability) - player.ability;
  if (gap >= 8 && player.age <= 20) return 'Gelişim için alt lig kiralaması önerilir';
  return 'A takım rotasyonu yeterli';
}

function fdYouthAcademyPanel(club) {
  return `<div class="card"><h3>Altyapı</h3>
    <p>Akademi kalitesi: ${fdAcademyQuality(club)}</p>
    <p>Uluslararası keşif ve kiralık gelişim programı hazır.</p></div>`;
}

if (typeof window !== 'undefined') {
  window.fdAcademyQuality = fdAcademyQuality;
  window.fdScoutRegionBonus = fdScoutRegionBonus;
  window.fdYouthLoanRecommendation = fdYouthLoanRecommendation;
  window.fdYouthAcademyPanel = fdYouthAcademyPanel;
}
