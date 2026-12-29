# Tasks

## 1. Pure Timer Logic and Database Schema

- [x] 1.1 Extend `platform/src/lib/timer.ts` with `startedAt`, `lastActiveAt`, `poolFromSessions`, `nextLastActiveAt` (5-minute sleep-gap guard), and `timerToStopForTask`, and verify with unit tests in `platform/src/lib/timer.test.ts`.
- [x] 1.2 Add the `ursa.timers` table to `platform/src/db/schema.ts`, generate the Drizzle migration with `bun run db:generate`, clear `timers` in `wipeData` (`platform/src/server/snapshot.ts`), and verify the migration applies cleanly via `bun run db:migrate`.

## 2. Server Timer Store and RPCs

- [x] 2.1 Implement `platform/src/server/timers.ts` (`listTimers`, `toggleTimer`, `focusTimer`, `stopTimer` with atomic `DELETE ... RETURNING` and time/habit-mark recording, `importTimers`, `touchTimerActivity`) and verify all scenarios (cross-device state, parallel segments, atomic single-record stop, habit goal finish, sleep-preserving heartbeat, one-time legacy import) in `platform/src/server/timers.test.ts`.
- [x] 2.2 Add Zod-validated TanStack Start server functions in `platform/src/data/timer-fns.ts` and verify `bun run typecheck` passes.

## 3. Client Sync, Migration, and Checkbox Auto-Stop

- [x] 3.1 Implement `platform/src/data/use-timers.ts` (TanStack Query cache, optimistic updates with rollback/retry toast, focus/visibility/15 s visible refresh, cross-tab `BroadcastChannel`, passive 60 s activity heartbeat, and one-time `localStorage` migration), wire `timersQuery` into `platform/src/routes/_app.tsx` and `refreshAll` in `platform/src/data/use-data.ts`, and connect `platform/src/components/shell/timer.tsx`. Verify with `bun run typecheck` and unit tests.
- [x] 3.2 Update `toggleDone` in `platform/src/data/use-today-board.ts` so marking a task (or matching repeating occurrence) complete stops and logs its active or paused timer automatically, and verify with E2E tests in `platform/e2e/timer.webkit.test.ts`.

## 4. End-to-End Verification and Documentation

- [x] 4.1 Update `platform/e2e/timer.webkit.test.ts` and `platform/e2e/app-version.webkit.test.ts` for server-backed timers, add E2E tests for cross-device sync (two browser contexts), legacy `localStorage` one-time migration, and row-checkbox auto-stop, and verify `bun test e2e/timer.webkit.test.ts e2e/app-version.webkit.test.ts e2e/turn-into.webkit.test.ts` pass.
- [x] 4.2 Update `docs/tech-spec.md` (§3.2, §4), `docs/design-spec.md` (§3.2), and `AGENTS.md` (code map) to reflect server-synced timers and task-completion auto-stop, and run `bun run check` inside `platform/` to verify lint, format, typecheck, OpenSpec validation, and unit tests all pass.

## Workflow follow-up

- Archive `server-synced-timers` via `openspec-archive-change` in the final commit of the PR and verify with `bun run check:specs:ci`.
