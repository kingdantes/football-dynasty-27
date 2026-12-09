'use strict';
// Position depth count.

function fdSquadDepth(players) {
  const counts = { GK:0, DEF:0, MID:0, ATT:0 };
  (players || []).forEach(p => {
    if (p.pos === 'GK') counts.GK++;
    else if (['CB','LB','RB'].includes(p.pos)) counts.DEF++;
    else if (['DM','CM','AM','LM','RM'].includes(p.pos)) counts.MID++;
    else counts.ATT++;
  });
  return counts;
}

function fdDepthWarning(counts) {
  const w = [];
  if (counts.GK < 2) w.push('Kaleci yedeği zayıf');
  if (counts.DEF < 5) w.push('Defans derinliği düşük');
  if (counts.ATT < 3) w.push('Hücum seçeneği az');
  return w.join(' · ') || 'Derinlik yeterli';
}

function fdShowDepth() {
  if (typeof me !== 'function' || typeof roster !== 'function') return;
  const c = me();
  if (!c) return;
  const counts = fdSquadDepth(roster(c.id));
  const app = document.getElementById('app');
  if (app && !document.getElementById('fdDepth')) {
    const d = document.createElement('div');
    d.id = 'fdDepth';
    d.className = 'card';
    d.style.margin = '8px 0';
    d.innerHTML = `<h3>Kadro Derinliği</h3>
      <p>KL ${counts.GK} · DEF ${counts.DEF} · ORT ${counts.MID} · HÜC ${counts.ATT}</p>
      <p>${fdDepthWarning(counts)}</p>`;
    app.prepend(d);
  }
}

if (typeof window !== 'undefined') {
  window.fdSquadDepth = fdSquadDepth;
  setInterval(() => { try { fdShowDepth(); } catch(e){} }, 18000);
}
