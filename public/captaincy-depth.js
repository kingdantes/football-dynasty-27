'use strict';
// Captain influence estimate from existing leadership-related fields.

function fdCaptainImpact(player) {
  if (!player) return 0;
  const prof = player.professionalism ?? 10;
  const loy = player.loyalty ?? 50;
  const age = player.age || 25;
  let impact = (prof - 10) * 1.5 + (loy - 50) * 0.2;
  if (age >= 28 && age <= 33) impact += 4;
  return Math.round(Math.max(-5, Math.min(15, impact)));
}

function fdShowCaptain() {
  if (typeof me !== 'function' || typeof roster !== 'function') return;
  const c = me();
  if (!c) return;
  const team = roster(c.id);
  const cap = team.find(p => p.captain) || team.sort((a,b) => (b.professionalism||0) - (a.professionalism||0))[0];
  if (!cap) return;
  const imp = fdCaptainImpact(cap);
  const app = document.getElementById('app');
  if (app && !document.getElementById('fdCaptain')) {
    const d = document.createElement('div');
    d.id = 'fdCaptain';
    d.className = 'card';
    d.style.margin = '8px 0';
    d.innerHTML = `<h3>Kaptan Etkisi</h3><p>${cap.name}: <strong>${imp > 0 ? '+' : ''}${imp}</strong></p><small>Profesyonellik, sadakat ve yaşa göre tahmini moral/performans katkısı.</small>`;
    app.prepend(d);
  }
}

if (typeof window !== 'undefined') {
  window.fdCaptainImpact = fdCaptainImpact;
  setInterval(() => { try { fdShowCaptain(); } catch(e){} }, 9000);
}
