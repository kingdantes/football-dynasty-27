# v2.20.0 — Player depth

Initial scope: dated OpenFootballBase profile evidence, exact Wikidata identity, licensed Commons portraits with attribution, source club/national history separate from simulated career. Missing values remain unknown. No FM data, salary, market-value, or attribute import without licensed source. No deployment.

Validation: Python evidence tests, generated coverage counts, existing full engine/world/browser suite. Profile schema retains save compatibility by reading source metadata outside player saves. Current source snapshot remains dated 2026-12-08; actual coverage awaits dataset build.

## Second package
First dataset build confirmed 61 playable leagues, 56 federations, 932 clubs, 26,868 players; 17,604 have club history, 12,660 national history, 4,538 prior league records. Strict photo gate accepted zero. Add per-player rejection diagnostics and top license labels without loosening licensing policy. Add profile overview with source coverage and explicit simulated financial values. Browser assertions included; new commit awaits CI. No data added to saved players.

## Third package
Dataset diagnostic: 8,132 existing image URLs lack license metadata, 10,100 missing URL, 8,636 missing stable identity. Add bounded Commons metadata pilot (120 identities, batches of 20, Türkiye priority), exact Commons filename match and existing strict license gate. Review result before catalog integration. Persist explicit match-engine selection locally, no career save changes; classic default remains for new browsers. Full CI pending.
