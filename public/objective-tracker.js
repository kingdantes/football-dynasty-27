'use strict';
// Season objective progress from current position and points.

function fdObjectiveStatus(club) {
  if (!club) return null;
  const rep = club.rep || 60;
  let target = 'Küme düşmeme';
  if (rep >= 80) target = 'Şampiyonluk';
  else if (rep >= 70) target = 'İlk 4';
  else if (rep >= 60) target = 'İlk 8';
  const pos = club.position || club.stats?.position || 10;
  const pts = club.stats?.pts || 0;
  let status = 'Devam ediyor';
  if (target === 'Şampiyonluk' && pos <= 2) status = 'Hedefte';
  else if (target === 'İlk 4' && pos <= 4) status = 'Hedefte';
  else if (target === 'İlk 8' && pos <= 8) status = 'Hedefte';
  else if (pos > 14) status = 'Riskli';
  return { target, position: pos, points: pts, status };
}

function fdShowObjective() {
  if (typeof me !== 'function') return;
  const c = me();
  if (!c) return;
  const o = fdObjectiveStatus(c);
  if (!o) return;
  const app = document.getElementById('app');
  if (app && !document.getElementById('fdObjective')) {
    const d = document.createElement('div');
    d.id = 'fdObjective';
    d.className = 'card';
    d.style.margin = '8px 0';
    d.innerHTML = `<h3>Sezon Hedefi</h3><p>${o.target}</p><p>Sıra: ${o.position} · Puan: ${o.points} · <strong>${o.status}</strong></p>`;
    app.prepend(d);
  }
}

if (typeof window !== 'undefined') {
  window.fdObjectiveStatus = fdObjectiveStatus;
  setInterval(() => { try { fdShowObjective(); } catch(e){} }, 13000);
}
