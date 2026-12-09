'use strict';
// Clearer AI club reasoning using existing reputation, form and squad data.

function fdAIClubReason(club) {
  if (!club) return 'Veri yok';
  const reasons = [];
  const rep = club.rep || 60;
  const pts = club.stats?.pts || 0;
  const played = club.stats?.played || 1;
  const ppg = pts / played;
  if (ppg < 1.0 && rep > 70) reasons.push('Büyük kulüp, düşük puan → menajer baskısı');
  if (ppg > 2.0) reasons.push('Yüksek form → kadroyu koruma eğilimi');
  if ((club.cash || 0) < 5e6 && rep > 65) reasons.push('Nakit darlığı → ucuz veya kiralık hedefler');
  if (!reasons.length) reasons.push('Dengeli sezon → standart plan');
  return reasons.join(' · ');
}

function fdShowAIReason() {
  // Optional debug/info panel for managed club context
  if (typeof me !== 'function') return;
  const c = me();
  if (!c) return;
  const app = document.getElementById('app');
  if (app && !document.getElementById('fdAIReason')) {
    const d = document.createElement('div');
    d.id = 'fdAIReason';
    d.className = 'card';
    d.style.margin = '8px 0';
    d.innerHTML = `<h3>AI Kulüp Mantığı (örnek)</h3><p>${fdAIClubReason(c)}</p><small>Diğer kulüpler benzer kurallarla karar verir.</small>`;
    app.prepend(d);
  }
}

if (typeof window !== 'undefined') {
  window.fdAIClubReason = fdAIClubReason;
  setInterval(() => { try { fdShowAIReason(); } catch(e){} }, 6000);
}
