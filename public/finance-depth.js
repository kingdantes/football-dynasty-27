'use strict';
// Deeper finance: projections, wage bill, sustainability checks

function fdProjectedBalance(club, weeks = 12) {
  const weeklyIncome = (club.revenue || 0) / 52;
  const weeklyWage = (club.wageBill || club.revenue * 0.55) / 52;
  const net = weeklyIncome - weeklyWage;
  return {
    current: club.cash || 0,
    projected: (club.cash || 0) + net * weeks,
    weeklyNet: net,
    risk: net < 0 && (club.cash || 0) < Math.abs(net) * 8 ? 'high' : 'normal'
  };
}

function fdWageBillRatio(club) {
  const wage = club.wageBill || 0;
  const rev = club.revenue || 1;
  return wage / rev;
}

function fdFinancialHealth(club) {
  const ratio = fdWageBillRatio(club);
  const proj = fdProjectedBalance(club);
  if (ratio > 0.75 || proj.risk === 'high') return 'critical';
  if (ratio > 0.6) return 'tight';
  return 'healthy';
}

if (typeof window !== 'undefined') {
  window.fdProjectedBalance = fdProjectedBalance;
  window.fdFinancialHealth = fdFinancialHealth;
  window.fdWageBillRatio = fdWageBillRatio;
}
