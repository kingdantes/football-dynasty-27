'use strict';
// Compact season numbers for the managed club.

function fdSeasonSummary(club) {
  if (!club || !club.stats) return null;
  const s = club.stats;
  return {
    played: s.played || 0,
    wins: s.w || s.wins || 0,
    draws: s.d || s.draws || 0,
    losses: s.l || s.losses || 0,
    gf: s.gf || 0,
    ga: s.ga || 0,
    pts: s.pts || 0
  };
}

function fdShowSeason() {
  if (typeof me !== 'function') return;
  const c = me();
  if (!c) return;
  const sum = fdSeasonSummary(c);
  if (!sum || !sum.played) return;
  const app = document.getElementById('app');
  if (app && !document.getElementById('fdSeasonSum')) {
    const d = document.createElement('div');
    d.id = 'fdSeasonSum';
    d.className = 'card';
    d.style.margin = '8px 0';
    d.innerHTML = `<h3>Sezon Özeti</h3>
      <p>${sum.played} maç · ${sum.wins}G ${sum.draws}B ${sum.losses}M</p>
      <p>Gol: ${sum.gf}-${sum.ga} · Puan: <strong>${sum.pts}</strong></p>`;
    app.prepend(d);
  }
}

if (typeof window !== 'undefined') {
  window.fdSeasonSummary = fdSeasonSummary;
  setInterval(() => { try { fdShowSeason(); } catch(e){} }, 16000);
}
