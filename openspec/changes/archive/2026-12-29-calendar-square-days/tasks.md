# Tasks

## 1. Month

- [x] 1.1 Make every day a square card; verify the proportions with and without photos in `e2e/calendar-photos.webkit.test.ts`
- [x] 1.2 Run the months over whole years; verify in `src/lib/calendar.test.ts` and `e2e/calendar.webkit.test.ts`
- [x] 1.3 Put the number of the year over January; verify in `e2e/calendar.webkit.test.ts`

## 2. Preview and photo

- [x] 2.1 Let the preview fill the foot of the screen; verify its place in `e2e/calendar-photos.webkit.test.ts`
- [x] 2.2 Open the photo of the day in the middle of the screen from both places; verify the way there and back in `e2e/calendar-photos.webkit.test.ts`, replacing and removing in `e2e/day-logs.webkit.test.ts`

## 3. Documents and checks

- [x] 3.1 Update `docs/design-spec.md` 3.3 and 3.4, `docs/design-reference.md`, the code map and `docs/design-system.md`
- [x] 3.2 Look at both themes in WebKit at 402 px, at Celestial Atlas in Chromium at 390 px and at Frosted Light in WebKit at 320 px; run `bun run check` and the screen tests of the Calendar
