'use strict';
// Dynamic player personalities, career goals, relationships, transfer demands, retirement.
// Expands existing professionalism/loyalty/ambition fields. Save-compatible.

const fdCareerGoals = ['starter', 'europe', 'trophy', 'money', 'legacy', 'development'];

function fdEnsurePlayerWorld(p) {
  if (!p || p.fdWorld) return p?.fdWorld;
  p.fdWorld = {
    personality: {
      ambition: p.ambition ?? (40 + Math.floor(Math.random()*40)),
      loyalty: p.loyalty ?? (40 + Math.floor(Math.random()*40)),
      professionalism: p.professionalism ?? (8 + Math.floor(Math.random()*10)),
      temperament: 8 + Math.floor(Math.random()*10),
      pressure: 8 + Math.floor(Math.random()*10)
    },
    careerGoal: fdCareerGoals[Math.floor(Math.random()*fdCareerGoals.length)],
    relationships: { manager: 55 + Math.floor(Math.random()*30), teammates: {} },
    transferDemand: false,
    unhappiness: 0,
    agent: { name: 'Bağımsız', fee: 0.05 + Math.random()*0.08 }
  };
  return p.fdWorld;
}

function fdUpdateRelationships(p, event) {
  const w = fdEnsurePlayerWorld(p);
  if (event === 'praise') w.relationships.manager = Math.min(100, w.relationships.manager + 6);
  if (event === 'criticism') w.relationships.manager = Math.max(10, w.relationships.manager - 8);
  if (event === 'low_minutes' && w.personality.ambition > 70) w.unhappiness = Math.min(100, w.unhappiness + 12);
  if (event === 'good_form') w.unhappiness = Math.max(0, w.unhappiness - 5);
  w.transferDemand = w.unhappiness > 65 || (w.personality.ambition > 80 && w.relationships.manager < 40);
  return w;
}

function fdRetirementCheck(p) {
  if (!p || p.age < 33) return false;
  const w = fdEnsurePlayerWorld(p);
  if (p.age >= 36 && (p.ability || 60) < 68) return true;
  if (p.age >= 34 && w.personality.ambition < 40 && (p.form || 6) < 6) return Math.random() < 0.15;
  return false;
}

function fdPlayerWorldPanel(p) {
  const w = fdEnsurePlayerWorld(p);
  return `<div class="card fd-player-world"><h3>Kariyer Dünyası</h3>
    <p>Hedef: ${w.careerGoal} · Mutsuzluk: ${w.unhappiness}</p>
    <p>Menajer ilişkisi: ${w.relationships.manager} · Transfer talebi: ${w.transferDemand ? 'Evet' : 'Hayır'}</p>
    <p>Temsilci komisyon: %${Math.round(w.agent.fee*100)}</p></div>`;
}

if (typeof window !== 'undefined') {
  window.fdEnsurePlayerWorld = fdEnsurePlayerWorld;
  window.fdUpdateRelationships = fdUpdateRelationships;
  window.fdRetirementCheck = fdRetirementCheck;
  window.fdPlayerWorldPanel = fdPlayerWorldPanel;
}
