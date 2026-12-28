# Design

## Context

Quick add is mounted once in the bottom bar, outside the routes. Today keeps the selected day in its own state. The owner chose the look on 28 December 2026 from mockups on the running interface: four places in one row without frames, only the main one a light pill, `From Inbox ›` and `+ Idea`.

## Goals / Non-Goals

One tap to every place, and the usual place needs no thought. No new stored data and no new preference.

## Decisions

- The places keep their order on every screen, and only the light pill moves. Reordering by screen would break the habit of the hand.
- Today announces the shown day through `lib/show-today.ts`, which already carries requests between the bar and the screen. Quick add reads it when it draws. A route parameter would make the day part of the address and change `Back`.
- `lib/quick-add.ts` decides the day and the main place without React, so that both are covered by unit tests.
- A shown past day gives `Today` (proposed): an open task of a past day is carried over to today anyway.
- One set of ids belongs to one text. When a save fails and another place is tapped, the same tasks are written with the new day and are not made twice.
- `+ Idea` asks the bar to open Quick add by an event, like `Today` in the bar asks the screen. A second instance of the sheet would have its own draft.
- `From Inbox ›` stands in the list, after the tasks and above the day notes, in every grouping and at the end of Timeline. It is hidden under the filters `Habits` and `Notes`, which show no tasks (proposed).

## Risks / Trade-offs

- On a long day the line is reached by scrolling. The tile in Menu stays as the second way.
- A date in the first place is wider than `Today`. Below 360 px the places without the pill lose their icons, not their names.
- The sheet stands on the keyboard: the row must stay above it with two and more lines of text.
