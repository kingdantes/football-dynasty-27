'use strict';
// Manager reputation, job offers, wages, sack risk, national team path.

function fdManagerProfile(manager) {
  if (!manager) return null;
  const rep = 40 + (manager.trophies || 0)*5 + Math.min(25, (manager.seasons || 0)*2);
  return {
    reputation: Math.min(99, rep),
    wageExpectation: 20000 + rep * 1200,
    sackRisk: rep < 35 ? 'yüksek' : rep < 55 ? 'orta' : 'düşük'
  };
}

function fdJobOffer(manager, club) {
  const p = fdManagerProfile(manager);
  if (!p || !club) return null;
  if (club.rep > p.reputation + 20) return null;
  return {
    club: club.name,
    years: 2,
    wage: Math.round(p.wageExpectation * (0.8 + club.rep/200)),
    bonus: club.rep > 75 ? 400000 : 80000
  };
}

function fdManagerCareerPanel(manager) {
  const p = fdManagerProfile(manager);
  if (!p) return '';
  return `<div class="card"><h3>Menajer Kariyeri</h3>
    <p>İtibar: ${p.reputation} · Kovulma riski: ${p.sackRisk}</p>
    <p>Beklenen maaş: €${Math.round(p.wageExpectation/1000)}k</p></div>`;
}

if (typeof window !== 'undefined') {
  window.fdManagerProfile = fdManagerProfile;
  window.fdJobOffer = fdJobOffer;
  window.fdManagerCareerPanel = fdManagerCareerPanel;
}
