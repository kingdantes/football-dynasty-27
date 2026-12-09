# v2.19.0 development — spatial match engine

Single development branch develop-v219. No version label change or production release until explicitly agreed and fully validated. Based on the v2.18 candidate; no changes to main.

## Milestone 1: experimental spatial kernel
- 105 × 68 m pitch, 0.2 s fixed timestep, seeded deterministic decisions and physical position/velocity.
- Independent role targets, press selection, fatigue-scaled speed and acceleration, passing lane evaluation, receiving runs and offside filtering.
- Ball flight with segment intersection, interceptions, tackles, shot direction, goal-line crossing and keeper contact. Explicit stoppages/restarts.
- Read-only adapter from the actual live match snapshot; no changes to career results, stats or save schema. The experimental kernel is not selected by fdRunMatch yet.
- Source tests and browser snapshot isolation checks. Balance, laws (offside whistle, fouls, cards, set pieces), match clock, renderer and live career result integration remain incomplete. Do not ship this as a finished match engine.

Next: robust possession/loose-ball handling, calibrate rates over many seeded matches, tactical comparisons, connect experimental render snapshot in a sandbox, then integrate real outcome accounting after equivalence and long-career tests.
