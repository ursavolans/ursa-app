# Design

## Context

The month draws each day with `month-day.tsx` inside `calendar.tsx`. Months out of view keep a placeholder of the same height. See proposal.md.

## Goals / Non-Goals

**Goals:** photos readable in the month; walking over the days without leaving the calendar.

**Non-Goals:** the `Week` view and the strip do not change; no new stored image size.

## Decisions

- **The day of the preview is the state of the calendar, not of Today.** `Close` therefore leaves Today on its day, as before. `Today` changes both.
- **Shared parts are reused:** the full-screen photo viewer of project notes, the sheet of the photo of the day, the card material and the colors of the empty photo slot.
- **One source for the facts.** `lib/day-preview.ts` gives the done tasks and habits to the day summary and to the preview, so both name the same numbers.
- **Heights follow the photos.** A month without photos has lower rows. When it gets its first photo, the feed keeps its place through the anchor already used for prepended months.
- **The plate of the number has no backdrop blur.** The study drew a blur of 5 px behind a plate that is 64 % opaque. Dozens of blurred layers in one scrolling feed cost frames on a phone, and the difference is not visible at this size.

## Risks / Trade-offs

- [Opening a day takes one more tap] → accepted by the owner with the study; `Open day` and the second tap on the same card are both available.
