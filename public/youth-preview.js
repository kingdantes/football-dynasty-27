'use strict';
// Expected youth quality based on club reputation and facilities proxy.

function fdYouthPreview(club) {
  if (!club) return null;
  const rep = club.rep || 60;
  const base = 42 + Math.round(rep * 0.25);
  return {
    expectedAbility: base,
    expectedPotential: base + 12,
    note: rep >= 75 ? 'Güçlü altyapı beklentisi' : 'Standart altyapı'
  };
}

function fdShowYouth() {
  if (typeof me !== 'function') return;
  const c = me();
  if (!c) return;
  const y = fdYouthPreview(c);
  if (!y) return;
  const app = document.getElementById('app');
  if (app && !document.getElementById('fdYouthPrev')) {
    const d = document.createElement('div');
    d.id = 'fdYouthPrev';
    d.className = 'card';
    d.style.margin = '8px 0';
    d.innerHTML = `<h3>Altyapı Beklentisi</h3>
      <p>Ortalama yetenek ~${y.expectedAbility}</p>
      <p>Potansiyel ~${y.expectedPotential}</p>
      <p>${y.note}</p>`;
    app.prepend(d);
  }
}

if (typeof window !== 'undefined') {
  window.fdYouthPreview = fdYouthPreview;
  setInterval(() => { try { fdShowYouth(); } catch(e){} }, 22000);
}
