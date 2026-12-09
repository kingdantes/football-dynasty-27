'use strict';
// Defensive unit strength from tackling, positioning and fitness.

function fdDefenseStrength(players) {
  if (!players || !players.length) return 50;
  const defs = players.filter(p => ['CB','LB','RB','DM'].includes(p.pos));
  if (!defs.length) return 45;
  let sum = 0;
  defs.forEach(p => {
    const t = p.attrs?.['Top kapma'] || 10;
    const pos = p.attrs?.['Pozisyon alma'] || 10;
    sum += (t + pos) * 2.5;
  });
  return Math.round(Math.max(35, Math.min(92, sum / defs.length)));
}

function fdShowDefense() {
  if (typeof me !== 'function' || typeof roster !== 'function') return;
  const c = me();
  if (!c) return;
  const s = fdDefenseStrength(roster(c.id));
  const app = document.getElementById('app');
  if (app && !document.getElementById('fdDefense')) {
    const d = document.createElement('div');
    d.id = 'fdDefense';
    d.className = 'card';
    d.style.margin = '8px 0';
    d.innerHTML = `<h3>Defansif Dayanıklılık</h3><p><strong>${s}</strong></p><small>Top kapma ve pozisyon alma ortalaması.</small>`;
    app.prepend(d);
  }
}

if (typeof window !== 'undefined') {
  window.fdDefenseStrength = fdDefenseStrength;
  setInterval(() => { try { fdShowDefense(); } catch(e){} }, 15000);
}
