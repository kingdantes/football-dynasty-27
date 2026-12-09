'use strict';
// Transfer demand, dissatisfaction, and personality-driven negotiation

function fdCheckTransferDemand(player) {
  const psy = fdInitPlayerPsychology(player);
  if (!psy) return false;
  let score = 0;
  if (psy.morale < 40) score += 30;
  if (psy.traits.ambition > 16) score += 20;
  if (psy.traits.loyalty < 8) score += 15;
  if (psy.expectations && player.minutesRatio < psy.expectations.playingTime * 0.6) score += 25;
  if (psy.relationships.manager < 40) score += 15;
  return score > 55;
}

function fdNegotiationModifier(player, offer) {
  const psy = fdInitPlayerPsychology(player);
  let mult = 1;
  if (psy.traits.ambition > 15) mult += 0.12;
  if (psy.traits.loyalty > 16) mult -= 0.08;
  if (psy.morale < 45) mult += 0.1;
  if (psy.traits.temperament < 7) mult += 0.05;
  return clamp(mult, 0.75, 1.35);
}

function fdAgentInfluence(player) {
  // Fictional agent effect on wage and demands
  const psy = fdInitPlayerPsychology(player);
  return 1 + (psy.traits.ambition - 10) * 0.015;
}

if (typeof window !== 'undefined') {
  window.fdCheckTransferDemand = fdCheckTransferDemand;
  window.fdNegotiationModifier = fdNegotiationModifier;
  window.fdAgentInfluence = fdAgentInfluence;
}
