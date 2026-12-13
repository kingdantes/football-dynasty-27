# Player data sources and rating limits

The live player catalogue is generated at build time from the pinned
OpenFootballBase Data 1.45.3 release (2026-12-09). Its underlying sources are
Wikipedia, Wikidata and OpenFootball. Player identities are joined by Wikidata
ID where possible; ambiguous identities are excluded rather than guessed.

## Imported source fields

- Current-season squad, name, broad position, nationality, shirt number and
  source-page link.
- Verified-precision birth date, height and birthplace when present.
- Prior-season league appearances, goals and assists when the player and club
  match uniquely.
- OpenFootballBase career/performance card rating (45–99), tier and evidence
  totals where the player has a unique source ID.
- OpenFootballBase estimated market value in euros and its source season.

The 45–99 card is an independent career/performance rating. It is not a
Football Manager current-ability or potential rating. The game blends it with
the existing club and performance estimate when creating initial ability.
Position-specific 1–20 attributes, potential, wages, personality, detailed
positions not present in the squad source, and later career changes remain
Football Dynasty simulation values. The value estimate is a modelled market
order of magnitude, not a transfer fee or contract valuation.

The source card and market-value fields are optional; players without a unique
matching record keep the existing fallback model. Existing saves keep their
stored player values and do not receive a retroactive player-data migration.

## Attribution and reuse

The upstream project identifies its data as mainly Wikipedia-derived under
CC BY-SA 4.0, with Wikidata under CC0 and OpenFootball match data in the public
domain. Wikipedia-derived data therefore needs attribution and share-alike
handling. Club logos and photographs have separate rights and are not covered
by the data licence.

Upstream coverage varies by league and season. Current squads can be incomplete
or inferred, and published career totals can be unverified. The game keeps its
source date and source link visible and does not label estimated attributes as
official scouting data.
