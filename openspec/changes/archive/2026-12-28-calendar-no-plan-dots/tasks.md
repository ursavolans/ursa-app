# Tasks

## 1. Month calendar

- [x] 1.1 Remove the plan dot from `DayCircle` and stop the month from reading plan days; verify in `e2e/calendar.webkit.test.ts` that a day with plans has no dot, and that the strip still marks a past planned day
- [x] 1.2 Drop the unused calendar-dot styles and tokens; verify that `calendar.css` and `tokens.css` no longer name them
- [x] 1.3 Update `docs/design-spec.md` 3.3, `docs/design-reference.md` Calendar and the code map; verify that the text matches the built screen

## 2. Checks

- [x] 2.1 Run `bun run check` and the screen tests of the Calendar and Today, and take screenshots at 390 px in both themes; verify that all pass

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Verify the archived result.
