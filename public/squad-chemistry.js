'use strict';
// Squad chemistry estimate from existing professionalism, loyalty and shared minutes.
// Non-destructive enhancement.

function fdChemistryScore(players) {
  if (!players || players.length < 2) return 50;
  let sum = 0, n = 0;
  for (let i = 0; i < players.length; i++) {
    for (let j = i + 1; j < players.length; j++) {
      const a = players[i], b = players[j];
      let s = 60;
      const pa = a.professionalism ?? 10, pb = b.professionalism ?? 10;
      s += (pa + pb - 20) * 1.2;
      const la = a.loyalty ?? 50, lb = b.loyalty ?? 50;
      s += (la + lb - 100) * 0.15;
      if (a.club && a.club === b.club) s += 5;
      sum += Math.max(20, Math.min(95, s));
      n++;
    }
  }
  return n ? Math.round(sum / n) : 50;
}

function fdChemistryLabel(score) {
  if (score >= 80) return 'Mükemmel';
  if (score >= 65) return 'İyi';
  if (score >= 50) return 'Orta';
  return 'Zayıf';
}

function fdShowChemistry() {
  if (typeof me !== 'function' || typeof roster !== 'function') return;
  const c = me();
  if (!c) return;
  const team = roster(c.id).filter(p => !p.injury);
  const score = fdChemistryScore(team.slice(0, 18));
  const el = document.getElementById('app');
  if (el && !document.getElementById('fdChemBadge')) {
    const badge = document.createElement('div');
    badge.id = 'fdChemBadge';
    badge.className = 'card';
    badge.style.margin = '8px 0';
    badge.innerHTML = `<h3>Kadro Kimyası</h3><p><strong>${score}</strong> — ${fdChemistryLabel(score)}</p><small>Profesyonellik, sadakat ve birlikte olma süresine göre tahmini.</small>`;
    el.prepend(badge);
  }
}

if (typeof window !== 'undefined') {
  window.fdChemistryScore = fdChemistryScore;
  window.fdChemistryLabel = fdChemistryLabel;
  setInterval(() => { try { fdShowChemistry(); } catch(e){} }, 4000);
}
