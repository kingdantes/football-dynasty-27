'use strict';
// Upcoming fixture difficulty from opponent reputation and form.

function fdFixtureDifficulty(opponent) {
  if (!opponent) return 50;
  const rep = opponent.rep || 60;
  const pts = opponent.stats?.pts || 0;
  const played = Math.max(1, opponent.stats?.played || 1);
  const ppg = pts / played;
  let diff = rep * 0.6 + ppg * 15;
  return Math.round(Math.max(20, Math.min(95, diff)));
}

function fdDifficultyLabel(d) {
  if (d >= 80) return 'Çok zor';
  if (d >= 65) return 'Zor';
  if (d >= 45) return 'Orta';
  return 'Uygun';
}

function fdShowFixtures() {
  if (typeof me !== 'function' || typeof S === 'undefined') return;
  const c = me();
  if (!c || !S.fixtures) return;
  const upcoming = (S.fixtures || []).filter(f => !f.played && (f.a === c.id || f.b === c.id)).slice(0, 3);
  if (!upcoming.length) return;
  const app = document.getElementById('app');
  if (app && !document.getElementById('fdFixtures')) {
    const rows = upcoming.map(f => {
      const oppId = f.a === c.id ? f.b : f.a;
      const opp = typeof club === 'function' ? club(oppId) : null;
      const d = fdFixtureDifficulty(opp);
      return `<p>${opp ? opp.name : 'Rakip'}: <strong>${d}</strong> — ${fdDifficultyLabel(d)}</p>`;
    }).join('');
    const div = document.createElement('div');
    div.id = 'fdFixtures';
    div.className = 'card';
    div.style.margin = '8px 0';
    div.innerHTML = `<h3>Yaklaşan Fikstür Zorluğu</h3>${rows}<small>Rakip itibar ve formuna göre.</small>`;
    app.prepend(div);
  }
}

if (typeof window !== 'undefined') {
  window.fdFixtureDifficulty = fdFixtureDifficulty;
  setInterval(() => { try { fdShowFixtures(); } catch(e){} }, 11000);
}
