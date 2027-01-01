# Tasks

Every group ends with its tests, its documents and a look by the owner. Fixtures are fictitious. Screen tests run in WebKit with touch at 1180 × 820, 820 × 1180 and 1133 × 660.

## 1. Decisions

- [x] 1.1 The owner decides the questions of the mockup (1 January 2027) and asks for the whole pass without a stop between the groups; the details still marked `(proposed)` in `docs/design-reference.md`, Large screens, are listed in the pull request for the owner

## 2. List and shelf

- [x] 2.1 Line of a project in `lib/large-screen.ts`: near and passed deadline, next step, `Choose the next step`, `Add a task`; verify in `lib/large-screen.test.ts` with fixed days
- [x] 2.2 Cards with cover, plate and veil in `large-shell.tsx` and `large-screen.css`, tokens in `tokens.css`; verify frames and the pixels under the text in `e2e/large-screen-list.webkit.test.ts`
- [x] 2.3 Today in place, the open project in view, the fading edge only while there is more below; verify in `e2e/large-screen-list.webkit.test.ts`

## 3. Project

- [x] 3.1 Split `project-tab.tsx` into sections without a visual change; verify that the phone equals `main` pixel by pixel at 390 px in both themes and that the existing project tests pass
- [x] 3.2 `project-page.tsx`: head with name, deadline, `View cover`, path and `Edit stages`, two columns, return to the tabs in a narrow window; verify in `e2e/large-screen-project-page.webkit.test.ts`
- [x] 3.3 Open and finished tasks: five or seven rows, `Show N more`, `✓ N done`, returning a task, a new task in view; verify the rule in a unit test in `lib/` and the flow in `e2e/large-screen-project-page.webkit.test.ts`
- [x] 3.4 Menu of the next step, choosing, clearing, a finished next step; verify in `e2e/large-screen-project-page.webkit.test.ts`
- [x] 3.5 History and links on the page: pinned note told once, `Notes only`, jumps from the pinned note and from a stage, Reduce Motion; verify in `e2e/large-screen-project-page.webkit.test.ts`
- [x] 3.6 New, frozen and ended project; verify in `e2e/large-screen-project-page.webkit.test.ts`
- [x] 3.7 `→ Today`, another day and the drag to the next step still work in the new arrangement; verify with touches in `e2e/large-screen-project-page.webkit.test.ts`

## 4. Today

- [x] 4.1 Finished tasks of a day with their time in `lib/today-board.ts`; verify in `lib/today-board.test.ts`, including a past day
- [x] 4.2 `All` with tasks beside habits and notes, `Tasks` over the full width, the name of the part beside its tasks, the card of the current part; verify in a new `e2e/large-screen-today.webkit.test.ts`
- [x] 4.3 The line of finished tasks, returning a task, a past day; verify in `e2e/large-screen-today.webkit.test.ts`
- [x] 4.4 `Habits`, `Notes` and the other four modes, moving a task between the parts, a tap on the name of a running timer; verify in `e2e/large-screen-today.webkit.test.ts`

## 5. Projects

- [x] 5.1 Rows with stages and the last active day, one position of the columns in both groups; verify in a new `e2e/large-screen-projects.webkit.test.ts`
- [x] 5.2 `Goals`, shelves, other years, the filter, the summary and reordering still work; verify in `e2e/large-screen-projects.webkit.test.ts`

## 6. Spheres

- [x] 6.1 Days of a week for a row from the same source as the stars; verify in `lib/sphere-wheel.test.ts` with a fixed Wednesday
- [x] 6.2 List beside `Light & balance` without a handle, month without days, first run and the quiet state; verify in a new `e2e/large-screen-spheres.webkit.test.ts`
- [x] 6.3 Choosing a star and the details beside a list that keeps its place; verify with touches in `e2e/large-screen-spheres.webkit.test.ts`

## 7. Acceptance

- [x] 7.1 Parity checklist of `AGENTS.md`, Visual acceptance, against the mockup and the reference: layers, touch areas, motion; deliver it in the pull request
- [x] 7.2 Full frames, enlarged crops and mid-motion frames in Chromium and WebKit, Reduce Motion, Reduce Transparency, long names and an empty account; deliver them in the pull request, not in git
- [x] 7.3 The phone equals `main` pixel by pixel at 390 px in both themes on Today, Projects, a project and Spheres, and does not download the new parts; verify by comparison and in `e2e/large-screen.webkit.test.ts`
- [x] 7.4 Update `docs/design-system.md` (files) and the code map of `AGENTS.md`; verify with `bun run check` and `bun run test:e2e`

Acceptance on an iPad follows the release; its result goes to #844.
