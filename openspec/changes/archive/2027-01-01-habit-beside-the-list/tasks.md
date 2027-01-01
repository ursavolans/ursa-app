# Tasks

Fixtures are fictitious. Screen tests run in WebKit with touch at 1180 × 820 and 820 × 1180.

## 1. Habit view

- [x] 1.1 Split the page of a habit into a reusable view; the phone page unchanged; verify in `e2e/habit-page.webkit.test.ts`
- [x] 1.2 Future days of the year map as a faint outline; verify in `e2e/habit-page.webkit.test.ts`

## 2. Large screen

- [x] 2.1 `Habits` of Today: the list beside the chosen habit, the first one chosen, a tap chooses, no side without habits; verify in `e2e/large-screen-habits.webkit.test.ts`
- [x] 2.2 A habit under `All` opens `Habits` with it chosen; verify in `e2e/large-screen-habits.webkit.test.ts`
- [x] 2.3 All habits beside the chosen habit, and the route of a habit opening it; verify in `e2e/large-screen-habits.webkit.test.ts`
- [x] 2.4 Remove the styles and the requirement of the page of a habit on the surface

## 3. Acceptance

- [x] 3.1 Documents: `docs/design-reference.md`, `docs/design-spec.md` 2.4 and 6.1, `AGENTS.md`
- [x] 3.2 Frames in Chromium and WebKit at 1180 × 820 and 820 × 1180, the phone at 390 px in both themes equal to `main` apart from the year map; the look on an iPad is left to the owner after the deployment
