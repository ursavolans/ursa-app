# Tasks

## 1. Logic and UI

- [x] 1.1 Update `planDays` in `platform/src/lib/day-plan.ts` and `DayStrip` in `platform/src/components/today/day-strip.tsx` so plan dots appear only on future days (`date > today`) with open non-repeating active tasks
- [x] 1.2 Update unit tests in `platform/src/lib/day-plan.test.ts` covering past days (done and open), today (done and open), future days (open vs done/cancelled/deleted/repeating/inactive), and the 04:00 Finland day boundary
- [x] 1.3 Update screen tests in `platform/e2e/today-days.webkit.test.ts` and `platform/e2e/calendar.webkit.test.ts` to verify past days and today have no plan dot while future days with open tasks keep theirs

## 2. Documentation

- [x] 2.1 Update `docs/design-spec.md` 3.3, `docs/design-reference.md` (Decisions table and Today section), and `AGENTS.md` code map

## 3. Checks and visual acceptance

- [x] 3.1 Run `bun run check` (`lint`, `format --check`, `typecheck`, `check:specs`, unit tests)
- [x] 3.2 Run touch-mode E2E (`today-days.webkit.test.ts`, `calendar.webkit.test.ts`) and verify 390 px screenshots of the day strip in both Frosted Light and Celestial Atlas (Chromium and WebKit) before archiving
