# Open the calendar with a swipe

## Why

The calendar opens only by a tap on the date in the header of Today. The owner asked on 31 December 2026 to reach it with a swipe from Today, chose the swipe to the right, and reported that a swipe there opens Menu instead, which is not logical (#817). That is the back gesture of iOS, which returns to the section opened before.

## What Changes

- On Today a swipe to the right brings the calendar in under the finger; in the calendar a swipe to the left leads back (proposed).
- At the edge of the screen the swipe belongs to these two screens and not to the browser.

## Out of scope

- The day strip, the summary panel and the moving of rows keep their gestures.
- Large screens, where the calendar opens in place.
- The back gesture on the other screens.
- A swipe between the weeks of the `Week` view.

## Impact

- docs/design-spec.md 3.3
- docs/design-reference.md, Calendar and Motion
- No database, backup or MCP change.
