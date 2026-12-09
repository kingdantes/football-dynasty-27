'use strict';
// Enhanced player psychology, morale, and relationship dynamics
// Foundation layer for deep simulation systems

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
  if (!player.psychology) {
    player.psychology = {
      traits: {},
      morale: 70,
      form: 50,
      confidence: 60,
      relationships: {
        manager: 60,
        teammates: {}
      },
      expectations: {
        role: 'rotation',
        playingTime: 0.4
      },
      history: []
    };
    // Initialize traits based on ability and age
    for (const [key, def] of Object.entries(fdPersonalityTraits)) {
      let base = 8 + Math.floor(Math.random() * 7);
      if (player.ability > 75) base += 2;
      if (player.age > 28) base += 1;
      player.psychology.traits[key] = clamp(base, def.range[0], def.range[1]);
    }
  }
  return player.psychology;
}

function fdUpdateMorale(player, event) {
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
  // Personality modifiers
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

function fdRelationshipEffect(player, targetId) {
  const psy = fdInitPlayerPsychology(player);
  const rel = psy.relationships.teammates[targetId] || 50;
  return (rel - 50) * 0.01; // -0.5 to +0.5 modifier
}

// Export for use in other modules
if (typeof window !== 'undefined') {
  window.fdInitPlayerPsychology = fdInitPlayerPsychology;
  window.fdUpdateMorale = fdUpdateMorale;
  window.fdGetMoraleLabel = fdGetMoraleLabel;
  window.fdPersonalityTraits = fdPersonalityTraits;
}
