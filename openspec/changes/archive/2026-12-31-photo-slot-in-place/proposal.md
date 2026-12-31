# The photo slot takes the photo in place, the state of the day is level with it

## Why

The owner used the frame in the middle of the screen (#819) and did not like it, and asked on 31 December 2026 for another way to choose a photo from the gallery and for the mood and the energy to be aligned with the upper edge of the photo (#830).

## What Changes

- `+ Photo` opens the photo picker of the phone at once, without a window of the application. The chosen photo appears in the slot, blurred until it is saved.
- The frame in the middle of the screen is removed. The slot in the preview of the Calendar does the same.
- The mood, or the first empty slot, is level with the upper edge of the photo.

## Out of scope

The view of a photo that is already there, with `Replace photo` and `Remove`.

## Impact

- docs/design-spec.md 3.4; docs/design-reference.md, Today, Calendar and Photo of the day
- No change of the database schema, the backup file or agent access over MCP.
