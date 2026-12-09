'use strict';
// Manager career, reputation, job offers, and personal wealth basics

function fdManagerReputation(manager) {
  let rep = 50;
  if (manager.trophies) rep += manager.trophies * 4;
  if (manager.seasons) rep += Math.min(20, manager.seasons * 1.5);
  if (manager.winRate) rep += (manager.winRate - 0.4) * 40;
  return clamp(rep, 10, 99);
}

function fdGenerateJobOffer(manager, clubs) {
  const rep = fdManagerReputation(manager);
  const suitable = clubs.filter(c => c.rep <= rep + 15 && c.rep >= rep - 25);
  if (!suitable.length) return null;
  const club = suitable[Math.floor(Math.random() * suitable.length)];
  return {
    clubId: club.id,
    clubName: club.name,
    years: 1 + Math.floor(Math.random() * 3),
    wage: 15000 + Math.floor(rep * 800),
    bonus: club.rep > 75 ? 500000 : 100000
  };
}

function fdPersonalWealthUpdate(manager, wage, weeks = 1) {
  const tax = 0.35;
  const net = wage * weeks * (1 - tax);
  manager.wealth = (manager.wealth || 0) + net;
  return manager.wealth;
}

if (typeof window !== 'undefined') {
  window.fdManagerReputation = fdManagerReputation;
  window.fdGenerateJobOffer = fdGenerateJobOffer;
  window.fdPersonalWealthUpdate = fdPersonalWealthUpdate;
}
