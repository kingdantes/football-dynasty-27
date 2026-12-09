'use strict';
// Training load, injury risk, and rehabilitation

function fdTrainingEffect(player, intensity = 'normal') {
  const psy = fdInitPlayerPsychology(player);
  let gain = 0.4;
  if (intensity === 'high') gain = 0.7;
  if (intensity === 'low') gain = 0.2;
  gain *= fdDevelopmentModifier(player);
  if (player.age > 30) gain *= 0.6;
  if (player.age < 21) gain *= 1.2;
  return gain;
}

function fdInjuryRisk(player, intensity = 'normal') {
  const psy = fdInitPlayerPsychology(player);
  let risk = 0.02;
  if (intensity === 'high') risk = 0.055;
  if (intensity === 'low') risk = 0.008;
  risk *= (1 + (psy.traits.injury_prone - 10) * 0.08);
  if (player.fitness < 60) risk *= 1.6;
  if (player.age > 32) risk *= 1.3;
  return clamp(risk, 0.005, 0.15);
}

function fdRehabWeeks(severity) {
  if (severity === 'minor') return 1 + Math.floor(Math.random() * 2);
  if (severity === 'moderate') return 3 + Math.floor(Math.random() * 4);
  return 6 + Math.floor(Math.random() * 8);
}

if (typeof window !== 'undefined') {
  window.fdTrainingEffect = fdTrainingEffect;
  window.fdInjuryRisk = fdInjuryRisk;
  window.fdRehabWeeks = fdRehabWeeks;
}
