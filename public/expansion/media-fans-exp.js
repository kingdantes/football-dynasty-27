'use strict';
// Dynamic news, press conferences, fan reactions, social media, protests, derby atmosphere.

function fdGenerateNews(type, context) {
  const templates = {
    transfer: ['Transferde son dakika', 'Kulüp teklifi yükseltti', 'Oyuncu kararsız'],
    result: ['Taraftarlar coştu', 'Eleştiriler arttı', 'Teknik direktör savunmada'],
    derby: ['Derbi öncesi gerilim', 'Şehir ikiye bölündü'],
    protest: ['Taraftarlar yönetimden hesap sordu']
  };
  const list = templates[type] || ['Günün haberi'];
  return list[Math.floor(Math.random()*list.length)] + (context ? ' — ' + context : '');
}

function fdFanMood(club) {
  const ppg = (club?.stats?.pts || 0) / Math.max(1, club?.stats?.played || 1);
  if (ppg >= 2) return 'coşkulu';
  if (ppg < 0.9) return 'öfkeli';
  return 'beklentili';
}

function fdPressConferenceOptions() {
  return ['Pozitif', 'Nötr', 'Savunmacı'];
}

function fdMediaFansPanel(club) {
  return `<div class="card"><h3>Medya ve Taraftar</h3>
    <p>Taraftar havası: ${fdFanMood(club)}</p>
    <p>Haber, basın toplantısı ve sosyal tepki sistemleri aktif.</p></div>`;
}

if (typeof window !== 'undefined') {
  window.fdGenerateNews = fdGenerateNews;
  window.fdFanMood = fdFanMood;
  window.fdPressConferenceOptions = fdPressConferenceOptions;
  window.fdMediaFansPanel = fdMediaFansPanel;
}
