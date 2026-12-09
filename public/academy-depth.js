'use strict';
// Academy and youth generation depth
// Produces new players each season with personality, potential, and realistic distribution

function fdGenerateYouthPlayer(club, age = null) {
  age = age || (16 + Math.floor(Math.random() * 3));
  const posPool = ['GK','LB','CB','CB','RB','DM','CM','AM','LW','RW','ST','ST'];
  const pos = posPool[Math.floor(Math.random() * posPool.length)];
  const baseAbility = 38 + Math.floor(Math.random() * 22) + (club.quality ? Math.floor(club.quality * 0.15) : 0);
  const potential = clamp(baseAbility + 8 + Math.floor(Math.random() * 18), baseAbility + 4, 92);
  const p = {
    id: Date.now() + Math.floor(Math.random() * 10000),
    name: fdRandomName(club.country || 'Türkiye'),
    pos,
    age,
    ability: baseAbility,
    potential,
    fitness: 100,
    form: 50,
    morale: 65,
    club: club.id,
    attrs: fdGenerateYouthAttrs(pos, baseAbility),
    contract: { years: 3, wage: 8000 + Math.floor(Math.random() * 12000) }
  };
  fdInitPlayerPsychology(p);
  // Young players tend to have higher ambition / lower professionalism variance
  if (p.psychology) {
    p.psychology.traits.ambition = clamp(p.psychology.traits.ambition + 2, 1, 20);
    p.psychology.traits.professionalism = clamp(p.psychology.traits.professionalism - 1, 1, 20);
  }
  return p;
}

function fdGenerateYouthAttrs(pos, ability) {
  const base = Math.max(4, Math.floor(ability / 5));
  const a = {};
  const keys = ['Bitiricilik','Pas','İlk kontrol','Top sürme','Teknik','Orta','Uzaktan şut','Top kapma','Markaj','Kafa vuruşu','Hız','Hızlanma','Dayanıklılık','Güç','Karar alma','Soğukkanlılık','Konsantrasyon','Pozisyon alma','Oyun görüşü','Çalışkanlık'];
  for (const k of keys) a[k] = clamp(base + Math.floor(Math.random() * 7) - 3, 1, 20);
  if (pos === 'GK') {
    a.Refleks = clamp(base + 4, 1, 20);
    a['Top tutma'] = clamp(base + 3, 1, 20);
  }
  if (['ST','LW','RW'].includes(pos)) a.Bitiricilik = clamp(a.Bitiricilik + 3, 1, 20);
  if (['CB','DM'].includes(pos)) a.Markaj = clamp(a.Markaj + 3, 1, 20);
  return a;
}

function fdRandomName(country) {
  const pools = {
    'Türkiye': [['Emir','Arda','Kerem','Mert','Ege','Kaan','Deniz','Yusuf'], ['Demir','Kaya','Aydın','Yılmaz','Arslan','Şahin']],
    'default': [['Alex','Leo','Noah','Lucas','Finn'], ['Silva','Costa','Müller','Rossi','Smith']]
  };
  const p = pools[country] || pools.default;
  return p[0][Math.floor(Math.random()*p[0].length)] + ' ' + p[1][Math.floor(Math.random()*p[1].length)];
}

function fdSeasonYouthIntake(club, count = 4) {
  const youths = [];
  for (let i = 0; i < count; i++) {
    youths.push(fdGenerateYouthPlayer(club));
  }
  return youths;
}

if (typeof window !== 'undefined') {
  window.fdGenerateYouthPlayer = fdGenerateYouthPlayer;
  window.fdSeasonYouthIntake = fdSeasonYouthIntake;
}
