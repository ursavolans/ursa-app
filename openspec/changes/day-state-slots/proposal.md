# Slots for the mood and the energy, a light way to add the photo

## Why

`No mood yet` and `Energy —` read as a report, so nothing says that they can be tapped, and `+ Photo` opens a heavy bottom sheet for one button (#819). The owner decided on 31 December 2026 to make the empty values dashed slots and to ask for the photo with something light in the middle of the screen.

## What Changes

- A mood or an energy that is not chosen yet is a slot, `+ Mood` or `+ Energy`, of the family of `+ Photo`. Chosen values are text with one chevron.
- The empty photo slot grows into a frame in the middle of the screen, which opens the photo picker. The bottom sheet is removed. The slot in the preview of the Calendar does the same.

## Out of scope

The sheet of the day state, the photo that is already there, and the text of the mood in the preview of the Calendar.

## Impact

- docs/design-spec.md 3.4; docs/design-reference.md, Today and Photo of the day
- No change of the database schema, the backup file or agent access over MCP.
