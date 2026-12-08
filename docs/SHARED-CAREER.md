# Shared career — design and safety gates (not implemented)
The current production client uses private per-user Realtime Database paths. The Hosting deployment identity has no confirmed database administration rights. Do not change production rules from a Hosting-only workflow or expose existing private saves.

## Proposed model
- Each manager uses their own Google identity and controls a different club in one independent world.
- Invitations are addressed to a specific authenticated UID; no public room listing or anonymous access.
- A room holds a versioned world snapshot and membership roles. Only accepted members may read it.
- Each manager submits a club-scoped command for the current revision (lineup, tactic, transfer offer, ready status).
- A single authoritative resolver validates ownership, legal action, funds, roster, revision and both ready flags, then advances exactly once with compare-and-swap. Results and notification history are shared. Conflicting commands are resolved explicitly, not last-write-wins.
- Do not let a guest write the host's private career or replace the entire shared snapshot. A browser-only host authority is acceptable only for trusted family play and must be labeled as such; it cannot prevent host cheating. A trusted server authority may have separate infrastructure and billing requirements.
- Save slot 1 remains unchanged; shared world creation must be explicit and independent.

## Before production release
1. Confirm actual database rules and supported free-plan services through an authorized project connection. Preserve existing user isolation.
2. Implement two-manager state, command application, ready barrier, consistent transfer and match handling, and reconnect/revision logic.
3. Test Firebase rules in emulator: unauthenticated, unrelated user, unaccepted invite, guest editing another club, stale revision, duplicate ready, simultaneous commands, and member removal.
4. Validate both Google accounts against a separate test room, backup/restore, offline/reconnect and quota usage. No automatic billing upgrade.
5. Deploy only after tests and explicit confirmation of live rules. No secret keys stored in source or exposed to clients.
