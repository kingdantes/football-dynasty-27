'use strict';
// Simple media tone effect on morale using existing systems.

function fdMediaToneEffect(tone) {
  // tone: 'positive', 'neutral', 'critical'
  if (tone === 'positive') return 4;
  if (tone === 'critical') return -5;
  return 0;
}

function fdSuggestMediaResponse(morale) {
  if (morale >= 75) return 'Pozitif açıklama morali destekler.';
  if (morale <= 45) return 'Sakin ve nötr ton tercih edilebilir.';
  return 'Dengeli açıklama uygun.';
}

function fdInjectMedia() {
  if (typeof me !== 'function') return;
  const c = me();
  if (!c) return;
  // Average morale proxy
  let avg = 65;
  try {
    if (typeof roster === 'function') {
      const team = roster(c.id);
      if (team.length) avg = team.reduce((s,p) => s + (p.morale||70), 0) / team.length;
    }
  } catch (e) {}
  const app = document.getElementById('app');
  if (app && !document.getElementById('fdMediaTip')) {
    const d = document.createElement('div');
    d.id = 'fdMediaTip';
    d.className = 'card';
    d.style.margin = '8px 0';
    d.innerHTML = `<h3>Medya İpucu</h3><p>${fdSuggestMediaResponse(avg)}</p><small>Açıklama tonu moral üzerinde küçük etki yaratabilir.</small>`;
    app.prepend(d);
  }
}

if (typeof window !== 'undefined') {
  window.fdMediaToneEffect = fdMediaToneEffect;
  window.fdSuggestMediaResponse = fdSuggestMediaResponse;
  setInterval(() => { try { fdInjectMedia(); } catch(e){} }, 8000);
}
