'use strict';
// Player swaps, obligation-to-buy loans, performance clauses, sell-on tracking.

function fdProposeSwap(outPlayer, inPlayer, cashAdjustment = 0) {
  return {
    type: 'swap',
    out: outPlayer?.id,
    in: inPlayer?.id,
    cash: cashAdjustment,
    fair: Math.abs((outPlayer?.value || 0) - (inPlayer?.value || 0) - cashAdjustment) < (outPlayer?.value || 1) * 0.25
  };
}

function fdLoanWithObligation(player, fee, obligation) {
  return {
    type: 'loan',
    playerId: player?.id,
    fee,
    obligationToBuy: obligation,
    buyPrice: Math.round((player?.value || 0) * 0.85)
  };
}

function fdPerformanceClause(base, goalsTarget, bonus) {
  return { base, goalsTarget, bonus, triggered: false };
}

function fdTrackSellOn(originalFee, sellPrice, rate) {
  return Math.round(Math.max(0, sellPrice - originalFee) * rate);
}

if (typeof window !== 'undefined') {
  window.fdProposeSwap = fdProposeSwap;
  window.fdLoanWithObligation = fdLoanWithObligation;
  window.fdPerformanceClause = fdPerformanceClause;
  window.fdTrackSellOn = fdTrackSellOn;
}
