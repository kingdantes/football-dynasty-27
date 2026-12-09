'use strict';
// Squad readiness for next match (fitness + availability).

function fdMatchReadiness(players) {
  if (!players || !players.length) return 0;
  const ready = players.filter(p => !p.injury && (p.fitness ?? 80) >= 70);
  return Math.round((ready.length / Math.min(18, players.length)) * 100);
}

function fdShowReadiness() {
  if (typeof me !== 'function' || typeof roster !== 'function') return;
  const c = me();
  if (!c) return;
  const r = fdMatchReadiness(roster(c.id));
  const app = document.getElementById('app');
  if (app && !document.getElementById('fdReady')) {
    const d = document.createElement('div');
    d.id = 'fdReady';
    d.className = 'card';
    d.style.margin = '8px 0';
    d.innerHTML = `<h3>Maç Hazırlığı</h3><p><strong>${r}%</strong> hazır</p><small>Sakat olmayan ve kondisyonu ≥70 olanlar.</small>`;
    app.prepend(d);
  }
}

if (typeof window !== 'undefined') {
  window.fdMatchReadiness = fdMatchReadiness;
  setInterval(() => { try { fdShowReadiness(); } catch(e){} }, 21000);
}
