'use strict';
// Simple season award leaders from existing stats.

function fdAwardLeaders(players) {
  if (!players) return {};
  const by = key => [...players].filter(p => (p.stats?.[key] || p[key] || 0) > 0)
    .sort((a,b) => (b.stats?.[key] || b[key] || 0) - (a.stats?.[key] || a[key] || 0))[0];
  return {
    goals: by('goals'),
    assists: by('assists')
  };
}

function fdShowAwards() {
  if (typeof S === 'undefined' || !S.players) return;
  const leaders = fdAwardLeaders(S.players);
  const app = document.getElementById('app');
  if (app && !document.getElementById('fdAwards') && (leaders.goals || leaders.assists)) {
    const d = document.createElement('div');
    d.id = 'fdAwards';
    d.className = 'card';
    d.style.margin = '8px 0';
    d.innerHTML = `<h3>Sezon Liderleri</h3>
      ${leaders.goals ? `<p>Gol: ${leaders.goals.name} (${leaders.goals.stats?.goals || leaders.goals.goals || 0})</p>` : ''}
      ${leaders.assists ? `<p>Asist: ${leaders.assists.name} (${leaders.assists.stats?.assists || leaders.assists.assists || 0})</p>` : ''}`;
    app.prepend(d);
  }
}

if (typeof window !== 'undefined') {
  window.fdAwardLeaders = fdAwardLeaders;
  setInterval(() => { try { fdShowAwards(); } catch(e){} }, 10000);
}
