'use strict';
// Enhanced player psychology, morale, and relationship dynamics
// Foundation + integration + UI helpers

const fdPersonalityTraits = {
  professionalism: { name: 'Profesyonellik', range: [1, 20], effects: ['training', 'development', 'discipline'] },
  ambition: { name: 'Hırs', range: [1, 20], effects: ['transfer', 'performance', 'demands'] },
  loyalty: { name: 'Sadakat', range: [1, 20], effects: ['contract', 'transfer', 'morale'] },
  pressure: { name: 'Baskı altında performans', range: [1, 20], effects: ['bigmatch', 'consistency'] },
  temperament: { name: 'Mizaç', range: [1, 20], effects: ['cards', 'conflicts', 'media'] },
  leadership: { name: 'Liderlik', range: [1, 20], effects: ['morale', 'performance', 'captain'] },
  teamwork: { name: 'Takım oyunu', range: [1, 20], effects: ['chemistry', 'assists', 'morale'] },
  injury_prone: { name: 'Sakatlik yatkinligi', range: [1, 20], effects: ['injury', 'availability'] },
  adaptability: { name: 'Uyum', range: [1, 20], effects: ['newclub', 'position', 'morale'] },
  consistency: { name: 'Tutarlilik', range: [1, 20], effects: ['form', 'performance'] }
};

function fdInitPlayerPsychology(player) {
  if (!player || player.psychology) return player?.psychology;
  player.psychology = {
    traits: {},
    morale: 70,
    form: 50,
    confidence: 60,
    relationships: { manager: 60, teammates: {} },
    expectations: { role: 'rotation', playingTime: 0.4 },
    history: []
  };
  for (const [key, def] of Object.entries(fdPersonalityTraits)) {
    let base = 8 + Math.floor(Math.random() * 7);
    if (player.ability > 75) base += 2;
    if (player.age > 28) base += 1;
    player.psychology.traits[key] = clamp(base, def.range[0], def.range[1]);
  }
  return player.psychology;
}

function fdUpdateMorale(player, event) {
  if (!player) return 70;
  const psy = fdInitPlayerPsychology(player);
  let change = 0;
  switch (event.type) {
    case 'win': change = 4 + (psy.traits.teamwork > 14 ? 2 : 0); break;
    case 'loss': change = -5 - (psy.traits.ambition > 15 ? 2 : 0); break;
    case 'goal': change = 6; break;
    case 'assist': change = 3; break;
    case 'playing_time_low': change = -3 - (psy.traits.ambition > 14 ? 3 : 0); break;
    case 'playing_time_high': change = 2; break;
    case 'injury': change = -4; break;
    case 'transfer_request': change = -8; break;
    case 'praise': change = 5; break;
    case 'criticism': change = -4; break;
  }
  if (event.type.includes('playing') && psy.traits.loyalty > 15) change *= 0.6;
  if (event.bigMatch && psy.traits.pressure < 8) change *= 1.4;
  psy.morale = clamp(psy.morale + change, 1, 100);
  psy.history.push({ week: event.week || 0, type: event.type, change, morale: psy.morale });
  if (psy.history.length > 40) psy.history.shift();
  return psy.morale;
}

function fdGetMoraleLabel(morale) {
  if (morale >= 85) return 'Mükemmel';
  if (morale >= 70) return 'Yüksek';
  if (morale >= 50) return 'Normal';
  if (morale >= 30) return 'Düşük';
  return 'Kritik';
}

function fdWeeklyPsychologyTick(player, playedMinutes, expectedMinutes) {
  const psy = fdInitPlayerPsychology(player);
  psy.form = clamp(psy.form + (Math.random() - 0.45) * 8, 20, 95);
  if (expectedMinutes > 0) {
    const ratio = playedMinutes / expectedMinutes;
    if (ratio < 0.4) fdUpdateMorale(player, { type: 'playing_time_low' });
    else if (ratio > 0.8) fdUpdateMorale(player, { type: 'playing_time_high' });
  }
  if (psy.morale < 55) psy.morale += 1;
  if (psy.morale > 80) psy.morale -= 0.5;
  return psy;
}

function fdPsychologyMatchModifier(player) {
  const psy = fdInitPlayerPsychology(player);
  let mod = 1;
  mod *= (0.85 + psy.morale * 0.003);
  mod *= (0.92 + (psy.traits.consistency - 10) * 0.008);
  mod *= (0.95 + (psy.traits.pressure - 10) * 0.006);
  if (psy.traits.temperament < 7) mod *= 0.97;
  return clamp(mod, 0.75, 1.25);
}

function fdDevelopmentModifier(player) {
  const psy = fdInitPlayerPsychology(player);
  let mod = 1;
  mod *= (0.8 + psy.traits.professionalism * 0.02);
  mod *= (0.9 + (psy.morale - 50) * 0.004);
  if (player.age < 23 && psy.traits.ambition > 14) mod *= 1.08;
  return clamp(mod, 0.6, 1.4);
}

function fdPsychologyPanelHTML(player) {
  const psy = fdInitPlayerPsychology(player);
  const traits = Object.entries(fdPersonalityTraits).map(([k, def]) =>
    `<tr><td>${def.name}</td><td>${psy.traits[k]}</td></tr>`
  ).join('');
  return `
    <div class="card">
      <h3>Kişilik ve Moral</h3>
      <p><strong>Moral:</strong> ${Math.round(psy.morale)} — ${fdGetMoraleLabel(psy.morale)}</p>
      <p><strong>Form:</strong> ${Math.round(psy.form)} &nbsp; <strong>Özgüven:</strong> ${Math.round(psy.confidence)}</p>
      <div class="tablewrap"><table>
        <tr><th>Özellik</th><th>Değer</th></tr>
        ${traits}
      </table></div>
    </div>`;
}

if (typeof window !== 'undefined') {
  window.fdInitPlayerPsychology = fdInitPlayerPsychology;
  window.fdUpdateMorale = fdUpdateMorale;
  window.fdGetMoraleLabel = fdGetMoraleLabel;
  window.fdWeeklyPsychologyTick = fdWeeklyPsychologyTick;
  window.fdPsychologyMatchModifier = fdPsychologyMatchModifier;
  window.fdDevelopmentModifier = fdDevelopmentModifier;
  window.fdPsychologyPanelHTML = fdPsychologyPanelHTML;
  window.fdPersonalityTraits = fdPersonalityTraits;
}
