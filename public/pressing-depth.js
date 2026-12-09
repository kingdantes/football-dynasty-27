'use strict';
// Team pressing estimate from work rate and fitness.

function fdPressingStrength(players) {
  if (!players || !players.length) return 50;
  let sum = 0;
  players.slice(0, 14).forEach(p => {
    const wr = p.attrs?.Çalışkanlık || 10;
    const fit = p.fitness ?? 80;
    sum += wr * 3 + (fit - 70) * 0.2;
  });
  return Math.round(Math.max(30, Math.min(90, sum / Math.min(14, players.length))));
}

function fdPressLabel(s) {
  if (s >= 75) return 'Yoğun pres';
  if (s >= 55) return 'Dengeli';
  return 'Düşük pres';
}

function fdShowPress() {
  if (typeof me !== 'function' || typeof roster !== 'function') return;
  const c = me();
  if (!c) return;
  const team = roster(c.id);
  const s = fdPressingStrength(team);
  const app = document.getElementById('app');
  if (app && !document.getElementById('fdPress')) {
    const d = document.createElement('div');
    d.id = 'fdPress';
    d.className = 'card';
    d.style.margin = '8px 0';
    d.innerHTML = `<h3>Pres Gücü</h3><p><strong>${s}</strong> — ${fdPressLabel(s)}</p><small>Çalışkanlık ve kondisyona göre.</small>`;
    app.prepend(d);
  }
}

if (typeof window !== 'undefined') {
  window.fdPressingStrength = fdPressingStrength;
  setInterval(() => { try { fdShowPress(); } catch(e){} }, 14000);
}
