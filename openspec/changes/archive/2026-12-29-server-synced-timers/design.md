# Design

## Context

See `proposal.md` for motivation and scope. Currently, `platform/src/components/shell/timer.tsx` keeps the active `TimerPool` in module memory backed only by `localStorage` (`lifeapp.timer`), and `toggleDone` in `platform/src/data/use-today-board.ts` updates the task record without inspecting active timers. The app has no service worker (`docs/tech-spec.md` §4) and uses TanStack Start server functions (`createServerFn`) with Drizzle ORM over PostgreSQL (`ursa` schema) and TanStack Query on the client.

## Goals / Non-Goals

**Goals:**
- Single source of truth for active/paused timers in PostgreSQL (`ursa.timers`), prefetched in `/_app` so reloads and app-version updates render without flash.
- Immediate optimistic updates on start/pause/resume/focus/stop with rollback and retry toast on failure.
- Atomic server-side stop (`DELETE ... RETURNING` + time/habit-mark update in one transaction) to prevent double-logging across devices or duplicate habit goal auto-finishes.
- Store `started_at` and a sleep-preserving passive `last_active_at` heartbeat (only bumped when `now - last_active_at < 5 min` or on explicit start/resume) to support Stage 2 (`#767`).
- Auto-stop and log a task's timer whenever `toggleDone` marks that task (or matching repeating occurrence) complete.

**Non-Goals:**
- Retroactive trim UI, discard button, or anchor suggestions (`#767`).
- Web Push notifications or Service Worker (`#768`).
- Real-time WebSocket / SSE push channel; focus/visibility refetch, pull-to-refresh, cross-tab `BroadcastChannel`, and a 15 s visible-tab poll are sufficient for a single-owner app without extra server state.

## Decisions

1. **Dedicated `ursa.timers` table with deterministic PK (`user_id`, `<kind>:<itemId>`)**
   - *Choice:* One row per active/paused timer keyed by `user_id` and `id = "<kind>:<itemId>"`, scoped to the signed-in user like every other record (#526), storing `kind`, `item_id`, `title`, `color`, `day`, `left_min`, `started_at`, `running_since`, `acc_ms`, `segs` (`jsonb`), `touched_at`, and `last_active_at` (all millisecond epoch values as `bigint` in `number` mode).
   - *Rationale:* Matches `timerKey(item)` 1:1, guarantees at most one active session per task or habit of a user at the database level, keeps millisecond precision aligned with `time_entries.segments`, and avoids polymorphic FK issues.
   - *Alternative considered:* Storing the pool as a single JSON blob on `settings`. Rejected because concurrent edits from two devices (e.g., starting a parallel timer on one device while stopping another on a second device) would overwrite each other, and atomic single-timer stop via `DELETE ... RETURNING` would not be possible.

2. **Dedicated RPCs (`src/data/timer-fns.ts` → `src/server/timers.ts`) instead of generic `collections.ts`**
   - *Choice:* Expose `listTimersFn`, `toggleTimerFn`, `focusTimerFn`, `stopTimerFn`, `importTimersFn`, and `touchTimerActivityFn`.
   - *Rationale:* Mirrors `time_entries` (`src/data/today-data.ts`). Server-side `toggleTimer` and `stopTimer` run inside transactions with row-level locks (`FOR UPDATE` / `DELETE ... RETURNING`), eliminating double-logging races and stale-client overwrites.

3. **Sleep-preserving passive activity heartbeat (`last_active_at`)**
   - *Choice:* While at least one timer is running and the tab is visible, send a lightweight `touchTimerActivityFn` every 60 s. The server updates `last_active_at = now` only when `running_since IS NOT NULL` and `now - last_active_at < 5 min`.
   - *Rationale:* A 60 s interval stays well outside `isWriting()` settle windows (`src/lib/writes.ts`) and E2E tests, while the server-side `< 5 min` guard ensures waking a sleeping laptop or opening a second device hours later never overwrites the sleep timestamp needed by `#767`.

4. **One-time migration of legacy `lifeapp.timer` in `localStorage`**
   - *Choice:* After the initial `listTimersFn` query resolves on the client, if `localStorage.getItem("lifeapp.timer")` parses to one or more sessions, submit them to `importTimersFn` (`ON CONFLICT DO NOTHING`) and remove `lifeapp.timer` from `localStorage`.
   - *Rationale:* Preserves in-flight timers across the rollout while guaranteeing stale `localStorage` never resurrects timers stopped on another device.

5. **Stopping task timer in `toggleDone`**
   - *Choice:* Move timer TanStack Query hooks into `src/data/use-timers.ts` (re-exported by `src/components/shell/timer.tsx`) so `src/data/use-today-board.ts` can call `stopForTask(task.id, repeatDay)` inside `toggleDone` without circular imports. For repeating tasks, only stop when the active timer's `day` matches `repeatDay`.
   - *Rationale:* `toggleDone` is shared across Today, Timeline, Inbox, and Project screens, covering every task checkbox in one place.

## Risks / Trade-offs

- **Clock skew between devices** → Timestamps (`now`) for server mutations default to server `Date.now()` on `toggleTimer`, `focusTimer`, `stopTimer`, and `touchTimerActivity`, while the client uses its wall clock only for smooth 500 ms display ticks (clamped at `>= 0`). That keeps segment ordering and `accMs` strictly monotonic across devices.
- **Offline stop attempt** → `stopTimerFn` fails cleanly and rolls back the optimistic removal with a `Try again` toast (`toastNotSaved`), so the timer stays visible until connection returns instead of silently dropping tracked time.
- **Existing E2E tests mutating `localStorage`** → `e2e/timer.webkit.test.ts` and `e2e/app-version.webkit.test.ts` previously read/wrote `lifeapp.timer` directly. Update `timer.webkit.test.ts` to fast-forward via the database (and clean `ursa.timers` in `afterAll`) and add a two-context cross-device E2E test plus a row-checkbox auto-stop E2E test.

## Migration Plan

1. Generate Drizzle migration adding `ursa.timers` via `bun run db:generate`; production applies migrations automatically at startup (`prod/migrate.ts`).
2. Existing browsers migrate any in-progress `lifeapp.timer` once to `ursa.timers` and remove the `localStorage` key.
3. Rollback: reverting the code leaves `ursa.timers` unused without affecting `time_entries` or `habit_marks`.
