'use strict';
// Simple media tone based on recent form and morale.

function fdMediaTone(club) {
  if (!club) return 'Nötr';
  const pts = club.stats?.pts || 0;
  const played = Math.max(1, club.stats?.played || 1);
  const ppg = pts / played;
  if (ppg >= 2.1) return 'Pozitif (başarı vurgusu)';
  if (ppg <= 0.9) return 'Eleştirel (sonuç baskısı)';
  return 'Dengeli';
}

function fdShowMedia() {
  if (typeof me !== 'function') return;
  const c = me();
  if (!c) return;
  const app = document.getElementById('app');
  if (app && !document.getElementById('fdMediaTone')) {
    const d = document.createElement('div');
    d.id = 'fdMediaTone';
    d.className = 'card';
    d.style.margin = '8px 0';
    d.innerHTML = `<h3>Medya Havası</h3><p>${fdMediaTone(c)}</p><small>Güncel puan durumuna göre tahmini.</small>`;
    app.prepend(d);
  }
}

if (typeof window !== 'undefined') {
  window.fdMediaTone = fdMediaTone;
  setInterval(() => { try { fdShowMedia(); } catch(e){} }, 8000);
}
