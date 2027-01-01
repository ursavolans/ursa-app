# The current stage is chosen without Save

## Why

Since #850 `Mark finished` and `Reopen stage` of a saved stage are saved at once, while `Make current` beside them still waits for `Save` and is lost when the sheet is closed without it. Asked whether it is to be saved at once as well, the owner answered yes on 1 January 2027 (translated). Issue #854.

## What Changes

- `Make current` and `Clear current` of a saved stage are saved at once, with `Undo`, which returns the stage that was current before.
- The name, the place and the date keep `Save`, and so does everything in a new stage.

## Out of scope

Making a stage current from the list or from the path. The look of the sheet.

## Impact

- docs/design-spec.md 4.2, docs/design-reference.md, Stages
- Database, backup file and MCP: no change
