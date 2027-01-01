# Tasks

Fixtures are fictitious. Screen tests run in WebKit with touch at 1180 × 820, 820 × 1180, 1024 × 768 and 1133 × 660.

## 1. Shell

- [x] 1.1 Remove the water, one height of the list and the surface, the shelf on the glass; verify the frames of every route in `e2e/large-screen.webkit.test.ts` and `e2e/large-screen-calendar.webkit.test.ts`
- [x] 1.2 The timer and the way back to Now above the bar and the shelf; verify in `e2e/large-screen.webkit.test.ts`

## 2. Today

- [x] 2.1 The summary in the header, about the shown day, absent on the other routes; verify in `e2e/large-screen.webkit.test.ts`
- [x] 2.2 The title of every day clear of the photo, the mood level with its top; verify in `e2e/large-screen.webkit.test.ts`
- [x] 2.3 Details of the time: place, tap outside, Escape; verify in `e2e/large-screen.webkit.test.ts`
- [x] 2.4 Hairlines, full titles, closer parts, drag between them; verify in `e2e/large-screen-today.webkit.test.ts`
- [x] 2.5 The line of Today on a day without tasks; verify in `lib/large-screen.test.ts`

## 3. Projects

- [x] 3.1 `Stages` absent without stages; verify in `e2e/large-screen-projects.webkit.test.ts`

## 4. Acceptance

- [x] 4.1 Documents: `docs/design-reference.md`, `docs/design-spec.md` 2.4, `docs/design-system.md`, `docs/tech-spec.md`, `AGENTS.md`
- [x] 4.2 Crops of the header and the foot in Chromium and WebKit, the glass over the landscape in Chromium, the phone at 390 px in both themes equal to `main`; the look on an iPad is left to the owner after the deployment
