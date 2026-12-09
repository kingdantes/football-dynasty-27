'use strict';
// Loads all simulation modules then the integration layer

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
    'statistics-center.js',
    'fd-real-integration.js',
    'match-viewer.js',
    'player-feedback.js',
    'development-depth.js',
    'squad-chemistry.js',
    'finance-view.js',
    'transfer-negotiation.js',
    'injury-detail.js',
    'ai-club-depth.js',
    'setpiece-depth.js',
    'youth-pathway.js',
    'media-interaction.js',
    'captaincy-depth.js',
    'training-load.js',
    'awards-preview.js',
    'fixture-difficulty.js',
    'opponent-analysis.js',
    'contract-satisfaction.js',
    'shooting-detail.js',
    'objective-tracker.js',
    'value-tracker.js',
    'pressing-depth.js',
    'defense-depth.js',
    'season-summary.js',
    'home-away-form.js',
    'squad-depth.js',
    'injury-list.js',
    'budget-tracker.js',
    'match-readiness.js',
    'youth-preview.js',
    'setpiece-depth.js',
    'youth-pathway.js',
    'media-interaction.js',
    'captaincy-depth.js',
    'training-load.js',
    'awards-preview.js',
    'fixture-difficulty.js',
    'opponent-analysis.js',
    'contract-satisfaction.js',
    'shooting-detail.js',
    'objective-tracker.js',
    'value-tracker.js',
    'pressing-depth.js',
    'defense-depth.js',
    'season-summary.js',
    'home-away-form.js',
    'squad-depth.js',
    'injury-list.js',
    'budget-tracker.js',
    'match-readiness.js',
    'youth-preview.js'
  ];
  let loaded = 0;
  function loadNext() {
    if (loaded >= modules.length) {
      console.log('[FD] All modules + integration loaded');
      return;
    }
    const s = document.createElement('script');
    s.src = modules[loaded++];
    s.onload = loadNext;
    s.onerror = loadNext;
    document.head.appendChild(s);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadNext);
  } else {
    loadNext();
  }
})();
