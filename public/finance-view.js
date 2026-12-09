'use strict';
// Clearer financial outlook using existing cash, revenue, wage data.

function fdFinanceOutlook(club) {
  if (!club) return null;
  const cash = club.cash || 0;
  const rev = club.revenue || 0;
  const wage = club.wageBill || rev * 0.55;
  const weeklyNet = (rev - wage) / 52;
  const weeks = 16;
  const projected = cash + weeklyNet * weeks;
  let risk = 'Düşük';
  if (weeklyNet < 0 && cash < Math.abs(weeklyNet) * 10) risk = 'Yüksek';
  else if (weeklyNet < 0) risk = 'Orta';
  return {
    cash, weeklyNet: Math.round(weeklyNet),
    projected: Math.round(projected),
    risk,
    ratio: rev ? Math.round((wage / rev) * 100) : 0
  };
}

function fdInjectFinance() {
  if (typeof me !== 'function') return;
  const c = me();
  if (!c) return;
  const o = fdFinanceOutlook(c);
  if (!o) return;
  const app = document.getElementById('app');
  if (app && !document.getElementById('fdFinOutlook')) {
    const d = document.createElement('div');
    d.id = 'fdFinOutlook';
    d.className = 'card';
    d.style.margin = '8px 0';
    d.innerHTML = `<h3>Finansal Görünüm</h3>
      <p>Nakit: <strong>${(o.cash/1e6).toFixed(1)} Mn</strong></p>
      <p>Haftalık net: <strong>${(o.weeklyNet/1000).toFixed(0)} Bin</strong></p>
      <p>16 hafta projeksiyon: <strong>${(o.projected/1e6).toFixed(1)} Mn</strong></p>
      <p>Maaş/Gelir: ${o.ratio}% · Risk: ${o.risk}</p>`;
    app.prepend(d);
  }
}

if (typeof window !== 'undefined') {
  window.fdFinanceOutlook = fdFinanceOutlook;
  setInterval(() => { try { fdInjectFinance(); } catch(e){} }, 5000);
}
