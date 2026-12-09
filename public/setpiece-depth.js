'use strict';
// Set-piece strength estimate from existing player attributes.

function fdSetPieceStrength(players, type) {
  if (!players || !players.length) return 50;
  const key = type === 'corner' ? 'Orta' : type === 'freekick' ? 'Uzaktan şut' : 'Bitiricilik';
  let sum = 0, n = 0;
  players.forEach(p => {
    const v = p.attrs?.[key] || p.attrs?.['Duran top'] || 10;
    sum += v;
    n++;
  });
  const avg = n ? sum / n : 10;
  return Math.round(40 + avg * 3);
}

function fdSetPieceLabel(score) {
  if (score >= 75) return 'Çok güçlü';
  if (score >= 60) return 'İyi';
  if (score >= 45) return 'Orta';
  return 'Zayıf';
}

function fdShowSetPieces() {
  if (typeof me !== 'function' || typeof roster !== 'function') return;
  const c = me();
  if (!c) return;
  const team = roster(c.id).slice(0, 16);
  const corner = fdSetPieceStrength(team, 'corner');
  const fk = fdSetPieceStrength(team, 'freekick');
  const app = document.getElementById('app');
  if (app && !document.getElementById('fdSetPiece')) {
    const d = document.createElement('div');
    d.id = 'fdSetPiece';
    d.className = 'card';
    d.style.margin = '8px 0';
    d.innerHTML = `<h3>Duran Top Gücü</h3>
      <p>Korner: <strong>${corner}</strong> — ${fdSetPieceLabel(corner)}</p>
      <p>Serbest vuruş: <strong>${fk}</strong> — ${fdSetPieceLabel(fk)}</p>
      <small>Mevcut orta, uzak şut ve duran top niteliklerine göre.</small>`;
    app.prepend(d);
  }
}

if (typeof window !== 'undefined') {
  window.fdSetPieceStrength = fdSetPieceStrength;
  setInterval(() => { try { fdShowSetPieces(); } catch(e){} }, 7000);
}
