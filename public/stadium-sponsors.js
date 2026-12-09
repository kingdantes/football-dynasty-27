'use strict';
// Stadium expansion and sponsor offer basics

function fdStadiumExpansionCost(currentCapacity, target) {
  const seats = Math.max(0, target - currentCapacity);
  return seats * 1800; // simulated cost per seat
}

function fdSponsorOffer(club) {
  const base = (club.rep || 60) * 120000;
  return {
    name: 'Simüle Sponsor',
    yearly: Math.round(base * (0.8 + Math.random() * 0.4)),
    years: 1 + Math.floor(Math.random() * 3),
    bonusOnTitle: Math.round(base * 0.3)
  };
}

function fdTicketRevenue(club, attendanceRatio = 0.75) {
  const capacity = club.stadiumCapacity || 25000;
  const price = 25 + (club.rep || 60) * 0.4;
  return Math.round(capacity * attendanceRatio * price);
}

if (typeof window !== 'undefined') {
  window.fdStadiumExpansionCost = fdStadiumExpansionCost;
  window.fdSponsorOffer = fdSponsorOffer;
  window.fdTicketRevenue = fdTicketRevenue;
}
