# Tasks

## 1. Documents

- [x] 1.1 Rewrite in place docs/design-reference.md (owner decisions, Today, Inbox, Quick add, Idea catcher), docs/design-spec.md (§2, §2.1, §2.2, §3.1, §6.3) and docs/product-spec.md.

## 2. Quick add

- [x] 2.1 Day of a task and main place in `lib/quick-add.ts`; the shown day in `lib/show-today.ts`. Unit tests: a later, a past and the current day, 01:00 in Finland, the three screens, drafts with a date, the ids of a repeated save.
- [x] 2.2 The row of places in the sheet. Screen test: a task to today, to a later day and to Inbox, two tasks per line, nothing typed, another place after a failed save.

## 3. Today and the Idea catcher

- [x] 3.1 `From Inbox ›` in every grouping; the icon leaves the header. Screen test: it opens Inbox, it is absent with an empty Inbox and under the filters `Habits` and `Notes`.
- [x] 3.2 `+ Idea` beside the first heading and in the empty list. Screen test: an idea from the list and from the empty list.

## 4. Acceptance

- [x] 4.1 Compare with the chosen mockup in Chromium and WebKit, in both themes, at 390 and 320 px, with the keyboard open, one and several lines, and a date in the first place. Check the touch areas with touch input in WebKit.
- [x] 4.2 `bun run check` and the screen tests of the touched areas.
