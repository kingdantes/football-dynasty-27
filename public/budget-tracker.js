'use strict';
// Remaining transfer budget view.

function fdBudgetStatus(club) {
  if (!club) return null;
  const budget = club.budget || 0;
  const cash = club.cash || 0;
  const available = Math.max(0, Math.min(budget, cash * 0.6));
  return {
    budget: Math.round(budget),
    available: Math.round(available),
    note: available < 2e6 ? 'Sınırlı hareket alanı' : 'Transfer için uygun'
  };
}

function fdShowBudget() {
  if (typeof me !== 'function') return;
  const c = me();
  if (!c) return;
  const b = fdBudgetStatus(c);
  if (!b) return;
  const app = document.getElementById('app');
  if (app && !document.getElementById('fdBudget')) {
    const d = document.createElement('div');
    d.id = 'fdBudget';
    d.className = 'card';
    d.style.margin = '8px 0';
    d.innerHTML = `<h3>Transfer Bütçesi</h3>
      <p>Bütçe: <strong>${(b.budget/1e6).toFixed(1)} Mn</strong></p>
      <p>Kullanılabilir: <strong>${(b.available/1e6).toFixed(1)} Mn</strong></p>
      <p>${b.note}</p>`;
    app.prepend(d);
  }
}

if (typeof window !== 'undefined') {
  window.fdBudgetStatus = fdBudgetStatus;
  setInterval(() => { try { fdShowBudget(); } catch(e){} }, 20000);
}
