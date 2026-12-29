# Proposal

## Why

Active and paused task and habit timers are currently stored only in device-local `localStorage` (`lifeapp.timer`). Starting a timer on a computer and leaving with a phone or tablet makes the timer invisible and unreachable on the other device until returning. In addition, checking a task off via its row checkbox leaves its running or paused timer ticking instead of stopping and logging it.

Issue `#766` (Stage 1 of the three-stage forgotten-timer protection plan approved by the owner on 2026-12-29; followed by `#767` and `#768`) implements `docs/design-spec.md` §3.2 (Active timer indicator and floating pill) and `docs/tech-spec.md` §3.2, §4.

## What Changes

- Store active and paused task and habit timers in PostgreSQL (`ursa.timers`), preserving parallel timers, running segments (`#618`), and last-touched focus order across devices.
- Record each session's initial `started_at` timestamp and a passive `last_active_at` device heartbeat (frozen across sleep/idle gaps of 5 minutes or longer) for upcoming Stage 2 trim and anchor flows (`#767`).
- Sync timers across devices on SSR/route load, window focus/visibility return, pull-to-refresh, periodic visible refresh, and cross-tab notifications, with immediate optimistic updates.
- Make stopping a timer atomic in PostgreSQL so concurrent or stale stops from two devices record elapsed minutes at most once.
- Migrate any pre-existing `localStorage` timers (`lifeapp.timer`) to the server once on first load and clear the local key so stale local state never resurrects stopped timers.
- Stop and log a task's active or paused timer automatically whenever the task is marked completed via its row checkbox on Today, Inbox, or a project.

### Out of Scope

- Retroactive timer trimming, discard without saving, and sleep/activity anchor prompts (`#767`).
- Quiet 30-minute Web Push timer check-ins and Service Worker registration (`#768`).
- Changes to parallel timer concurrency (multiple timers continue to run simultaneously).
- Visual or layout changes to the floating timer panel, row timer badge, or `Timers` sheet (`docs/design-reference.md` stays unchanged).

## Capabilities

### New Capabilities

<!-- None: timer behavior extends the existing `today` capability. -->

### Modified Capabilities

- `today`: Add requirements for cross-device server-synced timers, atomic single-record stop across devices, one-time migration of legacy local timers, and automatic timer stop when completing a task via its row checkbox.

## Impact

- **Database schema:** Adds `ursa.timers` via a Drizzle-generated migration in `platform/drizzle/`.
- **Backup file (download and upload):** Active timers are ephemeral live sessions and are not exported in JSON snapshots; `wipeData` in `platform/src/server/snapshot.ts` clears `ursa.timers` so "Erase everything" leaves no orphaned timers.
- **Agent access over MCP:** Unchanged in Stage 1.
- **Documentation to update:** `docs/tech-spec.md` (§3.2 table list, §3.3/§4 sync notes), `docs/design-spec.md` (§3.2 active timer indicator and floating pill), and `AGENTS.md` (code map).
- **Code:** `platform/src/db/schema.ts`, `platform/src/lib/timer.ts`, `platform/src/server/timers.ts`, `platform/src/data/timer-fns.ts`, `platform/src/data/use-timers.ts`, `platform/src/data/use-data.ts`, `platform/src/data/use-today-board.ts`, `platform/src/routes/_app.tsx`, `platform/src/components/shell/timer.tsx`, and unit/E2E tests.
