'use strict';
// Home and away form split from existing results if available.

function fdHomeAwayForm(club) {
  if (!club || !club.stats) return null;
  const s = club.stats;
  return {
    home: s.homePts != null ? s.homePts : Math.round((s.pts || 0) * 0.55),
    away: s.awayPts != null ? s.awayPts : Math.round((s.pts || 0) * 0.45),
    note: 'Tahmini dağılım (detaylı veri yoksa)'
  };
}

function fdShowHomeAway() {
  if (typeof me !== 'function') return;
  const c = me();
  if (!c) return;
  const f = fdHomeAwayForm(c);
  if (!f) return;
  const app = document.getElementById('app');
  if (app && !document.getElementById('fdHomeAway')) {
    const d = document.createElement('div');
    d.id = 'fdHomeAway';
    d.className = 'card';
    d.style.margin = '8px 0';
    d.innerHTML = `<h3>İç / Dış Saha</h3><p>İç: <strong>${f.home}</strong> · Dış: <strong>${f.away}</strong></p><small>${f.note}</small>`;
    app.prepend(d);
  }
}

if (typeof window !== 'undefined') {
  window.fdHomeAwayForm = fdHomeAwayForm;
  setInterval(() => { try { fdShowHomeAway(); } catch(e){} }, 17000);
}
