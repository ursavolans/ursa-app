# Proposal

## Why

The photo of the day is hard to see in the month calendar: a small circle, a dark veil and a large number in its middle. The owner chose on 29 Dec 2026, after an interactive study in both themes, photo cards with quiet empty days and a preview of one day at the bottom. Issue: #770.

## What Changes

- A day of the month is a portrait card filled by its photo, without a veil; days without a photo are quiet cards (`docs/design-reference.md` Calendar).
- A preview of one day stays under the months: photo, mood and energy, first note, facts, `Open day` and arrows over the days with a photo (`docs/design-spec.md` 3.3).
- **Behavior:** the first tap on a day shows it in the preview, the second opens it on Today. Before, the first tap opened it.
- The empty slot of the preview adds the photo of that day (`docs/design-spec.md` 3.4).

**Out of scope:** the `Week` view, the day strip on Today, replacing and removing a photo from the calendar.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `calendar`: the month shows photos as cards and a preview of a day.

## Impact

- **Documents:** `docs/design-spec.md` 3.3 and 3.4, `docs/design-reference.md` Calendar, code map.
- **Database schema, backup file, agent access over MCP:** not touched.
