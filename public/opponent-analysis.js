'use strict';
// Compact opponent snapshot.

function fdOpponentSnapshot(opp) {
  if (!opp) return 'Veri yok';
  const rep = opp.rep || 60;
  const ppg = (opp.stats?.pts || 0) / Math.max(1, opp.stats?.played || 1);
  let style = 'Dengeli';
  if (ppg >= 2) style = 'Formda / hücum ağırlıklı';
  else if (ppg < 1) style = 'Savunma öncelikli / zorlanan';
  return `İtibar ${rep} · PPG ${ppg.toFixed(2)} · ${style}`;
}

function fdShowOpponent() {
  if (typeof me !== 'function') return;
  const c = me();
  if (!c) return;
  // Placeholder: show for a generic high-rep rival if available
  const app = document.getElementById('app');
  if (app && !document.getElementById('fdOpp')) {
    const div = document.createElement('div');
    div.id = 'fdOpp';
    div.className = 'card';
    div.style.margin = '8px 0';
    div.innerHTML = `<h3>Rakip Analizi</h3><p>${fdOpponentSnapshot(c)}</p><small>Örnek şablon; gerçek rakip seçildiğinde aynı format kullanılır.</small>`;
    app.prepend(div);
  }
}

if (typeof window !== 'undefined') {
  window.fdOpponentSnapshot = fdOpponentSnapshot;
  setInterval(() => { try { fdShowOpponent(); } catch(e){} }, 12000);
}
