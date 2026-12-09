'use strict';
// Detailed negotiation modifiers using existing ambition, loyalty, morale, professionalism.

function fdNegotiationBreakdown(player, offerValue) {
  if (!player) return null;
  const amb = player.ambition ?? 50;
  const loy = player.loyalty ?? 50;
  const mor = player.morale ?? 70;
  const prof = player.professionalism ?? 10;
  let demand = 1;
  const factors = [];
  if (amb >= 75) { demand *= 1.18; factors.push('Yüksek hırs (+talep)'); }
  if (loy >= 75) { demand *= 0.88; factors.push('Yüksek sadakat (−talep)'); }
  if (mor <= 40) { demand *= 1.12; factors.push('Düşük moral (+ayrılma isteği)'); }
  if (prof >= 16) { demand *= 0.95; factors.push('Profesyonel tutum'); }
  demand = Math.max(0.7, Math.min(1.45, demand));
  return {
    multiplier: Math.round(demand * 100) / 100,
    suggested: Math.round((offerValue || 0) * demand),
    factors: factors.join(' · ') || 'Standart pazarlık'
  };
}

function fdInjectNegotiation() {
  // Lightweight: expose for existing transfer UI to call
  window.fdNegotiationBreakdown = fdNegotiationBreakdown;
}

if (typeof window !== 'undefined') fdInjectNegotiation();
