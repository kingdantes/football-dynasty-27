# v2.19.0 development — spatial match engine

Single development branch develop-v219. No version label change or production release until explicitly agreed and fully validated. Based on the v2.18 candidate; no changes to main.

## Milestone 1: experimental spatial kernel
- 105 × 68 m pitch, 0.2 s fixed timestep, seeded deterministic decisions and physical position/velocity.
- Independent role targets, press selection, fatigue-scaled speed and acceleration, passing lane evaluation, receiving runs and offside filtering.
- Ball flight with segment intersection, interceptions, tackles, shot direction, goal-line crossing and keeper contact. Explicit stoppages/restarts.
- Read-only adapter from the actual live match snapshot; no changes to career results, stats or save schema. The experimental kernel is not selected by fdRunMatch yet.
- Source tests and browser snapshot isolation checks. Balance, laws (offside whistle, fouls, cards, set pieces), match clock, renderer and live career result integration remain incomplete. Do not ship this as a finished match engine.

Next: robust possession/loose-ball handling, calibrate rates over many seeded matches, tactical comparisons, connect experimental render snapshot in a sandbox, then integrate real outcome accounting after equivalence and long-career tests.

### Initial calibration
Reduce instant return passes and immediate repeated decisions; shot spread now responds to distance, pressure, and finishing. Goalkeepers react to projected shot trajectories, saves count only for on-target flights, and loose-pass identity remains intact. Six 10-minute seeded trials are an exploratory smoke sample, not a release-quality balance study. Full 90-minute calibration, laws, and live integration remain open.

### Match clock and second calibration
Explicit 45/90-minute stops, halftime resumption and switched ends; goal attribution and goalkeeper projection follow actual attacking direction. Longer decision intervals, safer passing-lane weighting, fewer speculative shots and more realistic stoppage durations. Non-kickoff restart takers now travel to the restart location. Four complete seeded matches exercised in development. Laws, restart positioning and fatigue still require refinement; no changes to live engine or release label.

### Further balance and fatigue
Lower shot frequency via possession and decision criteria, distance/pressure-sensitive aim, goalkeeper reaction reach, fatigue from movement and press intensity, and more meaningful close tackles. Six seeded complete matches sampled; still exploratory, not league-wide calibration. Real career integration remains disabled.

### Contact laws and marking
Spatial close-contact fouls, location-based penalty decisions, yellow and second-yellow/direct red, dismissed actors removed from active play, simplified seven-player abandonment, penalty shot after taker movement, offside involvement from the pass-time snapshot, unique man-mark assignments and bounded support-space choices. Experimental law model: no advantage, no full restart laws or encroachment, no full offside interference law; pass selection still generally avoids offside targets. No integration with production career accounting.

### Isolated real-time broadcast laboratory
The live match controls expose a local-only experimental dialog, starting a separate 0:0 match with copied current squads and tactics. Canvas draws the actual fixed-step kernel positions and interpolates between snapshots; no scripted pass trajectory, independent score overlay or career write. Fixed-step accumulator with 12-step frame cap, explicit play/pause, 1/5/10/20×, visibility pause, cleanup and measured drawing-loop cadence. Browser test added for actual advancement and unchanged career snapshot. Full integration, realistic restarts, replay and device FPS validation remain open. No release label change.

### Rendering cadence regression
Avoid allocating simulation snapshots when no fixed step occurs. Numeric epsilon prevents floating-point undercount of elapsed steps. Regression checks 4,200 frame intervals at 30/60/120 Hz input cadences and 1/5/10/20× speeds; exact expected ticks, interpolation, bounded catch-up and immutable snapshots. This is a synthetic timing test, not measured browser/device frame rate.

### Follow camera and recorded position replays
Damped, clamped full-pitch/ball-follow camera; motion direction glyphs derived from actor velocity. Capture bounded fixed-step snapshots of real engine events, retain at most 12 clips with up to 8 s pre-roll and 3 s post-roll, prioritize goal/save over related shots, replay without stepping the simulation or mutating career state. Playback is latest-clip only; highlight-only viewing and replay selection are not implemented. Source timing and replay invariants tested; browser/device validation pending.

### Highlight mode, replay archive, tactical control
Bounded 60-step highlight search advances the identical seeded physics engine and stops for recorded clips, halftime and full time. Replays play at normal speed with simulation suspended, auto-return to highlight search, stable IDs for a selectable 12-clip archive. Seven validated live tactical instructions apply only to the isolated manager team. Source regression compares the entire state after a 45-minute full versus highlight run; no career writes. Browser controls test added, browser run pending. This remains experimental, not released.

### Isolated match substitutions
Copy eligible bench players from the real match snapshot. Permit up to five changes and three stoppage windows (pre-match/halftime exempt), no re-entry, red-card replacement, or incompatible position; preserve outgoing actor position and role when swapping. Manager-side controls show legal candidates and remaining windows; actual career state is untouched. Source regression and prior display tests passed. Browser test added, CI/device testing remains pending. The experimental engine does not yet implement automated opponent substitutions or career result accounting.

### Continuous goal restarts and opponent substitutions
Goal restarts now move all active players to their own half and wait for a ready taker, rather than snapping the team into formation. Stoppage IDs preserve the same substitution window across ticks. Opponent substitutions use the legal shared mechanism, condition, quality, yellow cards and time on pitch; a fit star is protected and no re-entry allowed. Pass flight maintains team possession shape. Source regressions cover goal restart movement bounds, tactical bench choice and window accounting. Half-time side changes remain an explicit scene transition; production integration remains off.

### Discrete event display and branch validation
Interpolated frames keep the prior score, owner and player roster until the actual event tick, avoiding an early goal or disappearing player. Replay interruption restores the real live snapshot. Dedicated develop-v219 validation workflow runs the same source and browser regressions as production without deploying or accessing Firebase secrets; newer commits cancel older development-only validation runs. Live branch and version unchanged.

### Individual match performance ledger
Track active match time, open-play distance, possession seconds and actual events by stable actor ID. Preserve substituted and dismissed players. Expandable manager-team table; individual totals reconciled against team statistics in source tests. Rebased over discrete-event synchronization; no career result writes. Browser integration not yet verified.

### Match analysis and assistant advice
Experimental 3–10 ratings after ten played minutes from actual role-weighted actions and disciplinary events; no reputation bonus. Direction-normalized 8×6 position density, top eight completed pass links and controlled-possession share. Read-only manager advice from score, shots, pass accuracy and fatigue; explicit tactical apply and legal substitution suggestions, no forced changes. Source regressions passed; browser/device validation pending. Ratings require calibration. No production release.

### Individual skill differentiation
Acceleration affects speed, decision skill changes decision cadence, passing/composure/pressure and distance affect perpendicular pass dispersion, vision changes leading and range, finishing/composure affect shot spread, tackling/anticipation versus control/dribbling changes duel chance, positioning affects marking, keeper anticipation/positioning affects reach and workrate changes fatigue. Independent controlled attribute tests passed. Eight exploratory paired 90-minute matches (same seeds, reversed strong/weak home side) are not a production balance guarantee. No production release or career write.

### Role and duty behavior
Sixteen role profiles mapped to the existing tactical catalogue, with depth, width/inward movement, defensive recovery, press priority, passing risk, shooting preference and workload. Separate keeper/sweeper positioning; fullback/wingback, winger/inverted winger and false-nine/advanced/pressing forward distinctions. Existing deep-line setting maps to the physical engine's low line. Controlled shape tests and prior engine regressions passed. Roles remain experimental and career integration disabled.

### Coordinated team transitions and opponent tactics
Track actual possession changes; eight-second bounded transition phase accelerates counter-support targets and defensive recovery shapes without teleporting. Primary pressure pursues the carrier, secondary pressure closes passing lanes; high counterpress can use up to three nearby fit outfield players. Opponent-only tactical adaptation every five minutes from score, player count, fatigue, passing and shots; one validated adjustment per review, with bounded reason log. Source regressions passed. Broad tactical balance and browser validation remain open; no production changes.

### Vertical ball motion and aerial deliveries
Add ball height and vertical velocity with ballistic gravity, lofted direct passes and wing crosses, reachable-height contact, nearby descending-ball contests based on heading and anticipation, and headers on reachable attacking crosses. Crossbar height is checked when crossing the goal line. Canvas and replay snapshots show airborne ball offset with its ground shadow. Aerial event counters reconcile with player records. Simplified model: no spin, physical body collision, jumping animation, bouncing or complete keeper aerial laws yet. Source tests passed, no release.

### Rebounds and loose-ball contests
Separate keeper holds from parries using control, anticipation, incoming speed and height; defensive shot blocks deflect instead of granting instant possession. Deflections preserve the last touching team for restart decisions; two opposing players can pursue predicted loose-ball location. Ground rolling loses speed, vertical impacts dissipate energy. Source regressions test both keeper outcomes, independent counts, bounce and contested recovery. Simplified physics and goalkeeper handling still need broad balance and browser validation. No production release.

### Physical set-piece organization
Copy selected penalty/free-kick/corner priorities into isolated teams, choose only active eligible takers, fall back by relevant skills. Corners use actual corner location and organized aerial delivery; direct free kicks set a four-player wall; penalties wait for coordinated positioning; throw-ins and goal kicks use explicit passes. Corner/throw/goal-kick direct receipt offside exemption. Counts and physical trajectories tested. Simplified restarts still omit full encroachment, goalkeeper goal-line details, throw animation, wall collisions and complete indirect-kick laws. No release or career accounting changes.

### Bounded actor contact and shielding
Same-frame tactical targets are computed before movement. Deterministic two-pass soft-body separation respects pre-step speed budget and pitch bounds; strength and ball shielding alter contact resistance. Actual tackles, successful shields and duel wins are separately counted in actor/team ledgers. Skill adapter now includes strength and balance. Source engine/display regressions passed. Set-piece contact, hard-body collision, injury and full foul-law calibration remain open. No release.

### Advantage, injury impairment and added time
Short advantage window on minor non-penalty fouls when possession and forward support remain; recall at the foul spot on lost possession/no gain, or realize on forward progress/shot. Contact-foul injury probability, two impairment levels and injury-first legal substitution advice. Severe injuries are impaired actors, not yet mandatory removals; no long-term medical model. Optional added time derived from stoppage ticks, rounded to minutes and bounded at six, enabled in isolated lab; second-half displayed clock resets to 45. Existing fixed-clock fixtures preserved. Controlled source engine/display tests passed; full laws, penalty extension and balance/browser validation pending. No release.

### Single-leg knockout and shootout
Optional explicit laboratory match format, default league. Drawn knockout proceeds to two 15-minute periods with separate stoppage time and side switches. If still tied, separate seeded penalty series: alternating kicks, early clinch, sudden death, equal active roster counts, priority takers and no repeated taker until cycle complete. Shootout has its own score and ordered results, no match goal or time changes. Source tests cover clock transitions and 100 series. Shootout resolution is probability-based, not physical animation; two-legged aggregate and competition-specific rules, extra-time substitution allowance and career result integration remain open. Browser test added, CI pending. No deployment.

### First match balance calibration
A paired 15-match exploratory run exposed excess non-shot goals, low completion and uniformly capped stoppage time. Deliberate passes now brake toward a bounded receiving point; missed receivers contest a loose ball, self-recovery no longer counts as a completed pass. Pass choice weights open lanes more, target receiver has a modest control reach adjustment. Added-time accounting discounts ordinary restart durations rather than counting all stoppage time. Repeat same seeds to assess effects; not real-world validation. No release.

### Reproducible balance baseline and delivery boundary regression
Added `node tests/spatial-balance.cjs` for 15 seeded games: equal, moderate/large quality gap, high press, direct play. A targeted end-line regression revealed nominal flight duration expired before braking completed; controlled deliveries now remain in flight until the intended point. Source regression passed. Final benchmark: {"matches":15,"goals":36,"shots":453,"onTarget":136,"passes":18350,"completed":13482,"passRate":0.7347138964577656,"fouls":81,"yellows":38,"reds":5,"penalties":19,"corners":0,"addedMinutes":[2,2,2,2,2,2,2,2,2,2,1,2,1,1,1],"results":[{"name":"equal","seed":7,"score":[2,0]},{"name":"equal","seed":42,"score":[2,0]},{"name":"equal","seed":219,"score":[2,2]},{"name":"smallGap","seed":7,"score":[2,0]},{"name":"smallGap","seed":42,"score":[0,2]},{"name":"smallGap","seed":219,"score":[2,0]},{"name":"largeGap","seed":7,"score":[0,0]},{"name":"largeGap","seed":42,"score":[4,1]},{"name":"largeGap","seed":219,"score":[6,0]},{"name":"press","seed":7,"score":[2,1]},{"name":"press","seed":42,"score":[1,1]},{"name":"press","seed":219,"score":[1,1]},{"name":"direct","seed":7,"score":[0,1]},{"name":"direct","seed":42,"score":[0,1]},{"name":"direct","seed":219,"score":[1,1]}]}. Initial pre-calibration sample: 82 total goals, 12 added minutes per match. Intermediate sample: 55 goals, 1–3 added minutes, 2 corners, 14 penalties. These are exploratory values, not real-world acceptance criteria. Further discipline, corner and skill balance required. No deployment.

### Contact discipline and rebound calibration
Deflected shots can travel wide or behind the defender rather than always upfield. In-box tackle foul risk is reduced, with hard tackling still carrying greater risk than normal/easy. Identical 15 seeded matches: goals 36→36, shots 453→436, pass accuracy 73.47%→73.18%, fouls 81→77, penalties 19→4, reds 5→2, corners 0→14. Large-gap wins 3/3. Exploratory only; on-target shots declined 136→103, and broader calibration/browser tests remain pending. No production release.
