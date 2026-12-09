'use strict';
// Bankruptcy risk, points deduction, transfer ban, board confidence, ownership change.

function fdBankruptcyRisk(club) {
  const debt = club?.debt || 0;
  const cash = club?.cash || 0;
  const rev = club?.revenue || 1;
  if (cash < 0 && debt > rev * 1.5) return 'iflas riski';
  if (debt > rev) return 'yüksek';
  if (debt > rev * 0.5) return 'orta';
  return 'düşük';
}

function fdPointsDeduction(severity) {
  return { minor: -3, major: -6, severe: -10 }[severity] || 0;
}

function fdTransferBan(months) {
  return { active: true, monthsLeft: months };
}

function fdBoardConfidence(club, managerRep) {
  const ppg = (club?.stats?.pts || 0) / Math.max(1, club?.stats?.played || 1);
  let conf = 50 + (ppg - 1.4) * 20 + (managerRep - 50) * 0.3;
  return Math.round(Math.max(5, Math.min(98, conf)));
}

function fdOwnershipChange(club) {
  return { newInvestor: true, cashInjection: Math.round((club?.revenue || 20e6) * 0.3) };
}

if (typeof window !== 'undefined') {
  window.fdBankruptcyRisk = fdBankruptcyRisk;
  window.fdPointsDeduction = fdPointsDeduction;
  window.fdTransferBan = fdTransferBan;
  window.fdBoardConfidence = fdBoardConfidence;
  window.fdOwnershipChange = fdOwnershipChange;
}
