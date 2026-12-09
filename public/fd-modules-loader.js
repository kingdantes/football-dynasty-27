'use strict';
// Auto-loader for all Football Dynasty simulation modules
// Include this once in index.html to activate the modular systems

(function() {
  const modules = [
    'player-psychology.js',
    'academy-depth.js',
    'transfer-dynamics.js',
    'squad-intelligence.js',
    'media-fans.js',
    'club-ai.js',
    'finance-depth.js',
    'manager-career.js',
    'training-health.js',
    'board-management.js',
    'history-awards.js',
    'game-modes.js',
    'scouting-network.js',
    'stadium-sponsors.js',
    'statistics-center.js'
  ];
  modules.forEach(src => {
    const s = document.createElement('script');
    s.src = src;
    s.async = false;
    document.head.appendChild(s);
  });
  console.log('[FD] Simulation modules loader active');
})();
