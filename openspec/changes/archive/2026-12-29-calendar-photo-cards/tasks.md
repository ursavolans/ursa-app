# Tasks

## 1. Month

- [x] 1.1 Draw a day as a card with its photo or as a quiet card; verify the pixels of a photo and the lower rows in `e2e/calendar-photos.webkit.test.ts`
- [x] 1.2 Keep the place of the feed when a month gets its first photo

## 2. Preview

- [x] 2.1 Add `lib/day-preview.ts` with unit tests and use its facts in the day summary
- [x] 2.2 Add the preview with `Open day`, the arrows, the viewer and the photo slot; verify every scenario in `e2e/calendar-photos.webkit.test.ts`
- [x] 2.3 Move the screen tests that open a day from the calendar to the second tap

## 3. Documents and checks

- [x] 3.1 Update `docs/design-spec.md` 3.3 and 3.4, `docs/design-reference.md` Calendar and the code map
- [x] 3.2 Compare the build with the study at 390 px in both themes, WebKit and Chromium, and at 320 px; run `bun run check` and the screen tests of the Calendar and Today
