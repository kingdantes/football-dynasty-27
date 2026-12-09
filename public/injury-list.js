'use strict';
// Active injury summary.

function fdInjuryList(players) {
  return (players || []).filter(p => p.injury > 0)
    .map(p => ({ name: p.name, weeks: p.injury, pos: p.pos }))
    .sort((a,b) => b.weeks - a.weeks);
}

function fdShowInjuries() {
  if (typeof me !== 'function' || typeof roster !== 'function') return;
  const c = me();
  if (!c) return;
  const list = fdInjuryList(roster(c.id));
  const app = document.getElementById('app');
  if (app && !document.getElementById('fdInjList') && list.length) {
    const d = document.createElement('div');
    d.id = 'fdInjList';
    d.className = 'card';
    d.style.margin = '8px 0';
    d.innerHTML = `<h3>Sakatlıklar (${list.length})</h3>` +
      list.slice(0, 6).map(i => `<p>${i.name} (${i.pos}) — ${i.weeks} hf</p>`).join('') +
      (list.length > 6 ? `<small>+${list.length-6} daha</small>` : '');
    app.prepend(d);
  }
}

if (typeof window !== 'undefined') {
  window.fdInjuryList = fdInjuryList;
  setInterval(() => { try { fdShowInjuries(); } catch(e){} }, 19000);
}
