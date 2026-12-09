'use strict';
// Weekly squad rules check. Applies automation squad rules at week advance.
// Non-destructive: only logs suggestions unless auto-apply is enabled.

function fdWeeklySquadCheck(clubId) {
  if (typeof roster !== 'function' || typeof fdApplySquadRules !== 'function') return null;
  const players = roster(clubId) || [];
  const rules = (typeof fdDefaultRules === 'function') ? fdDefaultRules() : { squad: { mode: 'best' } };
  // Allow override from save
  if (typeof S !== 'undefined' && S.fdAutoRules) {
    Object.assign(rules, S.fdAutoRules);
  }
  const ranked = fdApplySquadRules(players, rules);
  const xi = ranked.filter(r => r.eligible).slice(0, 11);
  const bench = ranked.filter(r => r.eligible).slice(11, 18);
  const result = {
    week: (typeof S !== 'undefined' && S.week) || 0,
    mode: rules.squad?.mode || 'best',
    xi: xi.map(r => r.id),
    bench: bench.map(r => r.id),
    warnings: []
  };
  // Warnings
  if (xi.length < 11) result.warnings.push('Yeterli sağlıklı oyuncu yok');
  const lowFit = players.filter(p => (p.fitness || 100) < (rules.squad?.minFitness || 65) && !p.injury);
  if (lowFit.length) result.warnings.push(lowFit.length + ' oyuncu düşük kondisyon');
  return result;
}

function fdHookWeeklySquad() {
  const names = ['advanceWeek', 'nextWeek', 'simWeek', 'fdAdvance'];
  for (const n of names) {
    if (typeof window[n] === 'function' && !window[n]._fdSquad) {
      const orig = window[n];
      window[n] = function(...args) {
        const res = orig.apply(this, args);
        try {
          if (typeof me === 'function') {
            const c = me();
            if (c) {
              const check = fdWeeklySquadCheck(c.id);
              if (check && typeof S !== 'undefined') {
                S.fdLastSquadCheck = check;
                console.log('[FD Squad Check]', check.mode, 'XI:', check.xi.length, 'warnings:', check.warnings);
              }
            }
          }
        } catch (e) {}
        return res;
      };
      window[n]._fdSquad = true;
      break;
    }
  }
}

function fdSquadCheckPanel() {
  const last = (typeof S !== 'undefined' && S.fdLastSquadCheck) || null;
  if (!last) return `<div class="card"><h3>Haftalık Kadro Kontrolü</h3><p>Henüz çalışmadı.</p></div>`;
  return `<div class="card"><h3>Haftalık Kadro Kontrolü</h3>
    <p>Mod: <strong>${last.mode}</strong> · Hafta ${last.week}</p>
    <p>İlk 11: ${last.xi.length} oyuncu</p>
    ${last.warnings.length ? `<p>Uyarı: ${last.warnings.join(', ')}</p>` : '<p>Uyarı yok</p>'}
    <small>Sonuç S.fdLastSquadCheck içinde saklanır.</small></div>`;
}

if (typeof window !== 'undefined') {
  window.fdWeeklySquadCheck = fdWeeklySquadCheck;
  window.fdSquadCheckPanel = fdSquadCheckPanel;
  setTimeout(fdHookWeeklySquad, 1500);
}
