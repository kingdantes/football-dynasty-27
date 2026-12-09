'use strict';
// Set-piece quality estimate from existing attributes.

function fdSetPieceRating(p, type) {
  if (!p) return 10;
  const attrs = p.attrs || {};
  if (type === 'corner' || type === 'freekick') {
    return Math.round(((attrs['Duran top'] || 10) * 0.5 + (attrs.Pas || 10) * 0.3 + (attrs['Oyun görüşü'] || 10) * 0.2));
  }
  if (type === 'penalty') {
    return Math.round(((attrs.Bitiricilik || 10) * 0.6 + (attrs.Soğukkanlılık || 10) * 0.4));
  }
  return 10;
}

function fdSetPieceAdvice(players) {
  if (!players || !players.length) return 'Veri yok';
  const corner = [...players].sort((a,b) => fdSetPieceRating(b,'corner') - fdSetPieceRating(a,'corner'))[0];
  const pen = [...players].sort((a,b) => fdSetPieceRating(b,'penalty') - fdSetPieceRating(a,'penalty'))[0];
  return `Korner önerisi: ${corner?.name || '—'} (${fdSetPieceRating(corner,'corner')}) · Penaltı: ${pen?.name || '—'} (${fdSetPieceRating(pen,'penalty')})`;
}

function fdInjectSetPiece() {
  if (typeof me !== 'function' || typeof roster !== 'function') return;
  const c = me();
  if (!c) return;
  const team = roster(c.id).filter(p => !p.injury).slice(0, 16);
  const app = document.getElementById('app');
  if (app && !document.getElementById('fdSetPiece')) {
    const d = document.createElement('div');
    d.id = 'fdSetPiece';
    d.className = 'card';
    d.style.margin = '8px 0';
    d.innerHTML = `<h3>Duran Top Önerisi</h3><p>${fdSetPieceAdvice(team)}</p><small>Özelliklere göre tahmini.</small>`;
    app.prepend(d);
  }
}

if (typeof window !== 'undefined') {
  window.fdSetPieceRating = fdSetPieceRating;
  window.fdSetPieceAdvice = fdSetPieceAdvice;
  setInterval(() => { try { fdInjectSetPiece(); } catch(e){} }, 7000);
}
