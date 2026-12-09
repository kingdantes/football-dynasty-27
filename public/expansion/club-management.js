'use strict';
// Ownership, board, debt, stadium, sponsors, bankruptcy risk.

function fdClubFinHealth(club) {
  if (!club) return { status: 'unknown' };
  const debt = club.debt || 0;
  const cash = club.cash || 0;
  const rev = club.revenue || 1;
  const ratio = debt / rev;
  let status = 'sağlıklı';
  if (ratio > 1.2 || cash < 0) status = 'kriz';
  else if (ratio > 0.6) status = 'baskı altında';
  return { status, debtRatio: Math.round(ratio*100), cash };
}

function fdStadiumProject(club, targetCapacity) {
  const current = club.stadiumCapacity || 25000;
  const cost = Math.max(0, targetCapacity - current) * 2200;
  return { current, target: targetCapacity, cost, years: 2 };
}

function fdSponsorDeal(club) {
  const base = (club.rep || 60) * 150000;
  return { yearly: Math.round(base * (0.85 + Math.random()*0.3)), years: 2 + Math.floor(Math.random()*3) };
}

function fdClubManagementPanel(club) {
  const h = fdClubFinHealth(club);
  return `<div class="card"><h3>Kulüp Yönetimi</h3>
    <p>Finansal durum: <strong>${h.status}</strong> (borç/gelir %${h.debtRatio || 0})</p>
    <p>Stadyum ve sponsor sistemleri hazır.</p></div>`;
}

if (typeof window !== 'undefined') {
  window.fdClubFinHealth = fdClubFinHealth;
  window.fdStadiumProject = fdStadiumProject;
  window.fdSponsorDeal = fdSponsorDeal;
  window.fdClubManagementPanel = fdClubManagementPanel;
}
