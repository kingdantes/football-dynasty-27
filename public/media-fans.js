'use strict';
// Basic media, fan satisfaction, and atmosphere system

function fdFanSatisfaction(club) {
  let sat = 60;
  if (club.stats) {
    const pts = club.stats.points || 0;
    const games = club.stats.played || 1;
    sat += (pts / games - 1.4) * 15;
  }
  if (club.rep) sat += (club.rep - 70) * 0.3;
  return clamp(sat, 15, 98);
}

function fdGenerateHeadline(event) {
  const templates = {
    win: ['Muhteşem zafer!', 'Taraftarlar coştu', 'Teknik direktörün taktiği işe yaradı'],
    loss: ['Hayal kırıklığı', 'Taraftar tepkili', 'Zor gece'],
    signing: ['Transfer bombası!', 'Yeni yıldız imzaladı', 'Kadro güçlendi'],
    sack: ['Teknik direktör görevden alındı', 'Yönetim kararını açıkladı']
  };
  const list = templates[event] || ['Günün haberi'];
  return list[Math.floor(Math.random() * list.length)];
}

function fdPressConferenceEffect(managerMorale, answer) {
  // answer: 'positive', 'neutral', 'defensive'
  let delta = 0;
  if (answer === 'positive') delta = 3;
  if (answer === 'defensive') delta = -2;
  return delta;
}

if (typeof window !== 'undefined') {
  window.fdFanSatisfaction = fdFanSatisfaction;
  window.fdGenerateHeadline = fdGenerateHeadline;
  window.fdPressConferenceEffect = fdPressConferenceEffect;
}
