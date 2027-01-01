# A stage is finished with one tap

## Why

On 1 January 2027 the owner reported that milestones do not get marked in projects (translated). The circle in the list `Stages` looked like the checkbox of a task but only opened the form, and `Mark finished` in the form was lost when the sheet was closed without `Save`. The owner accepted the proposal below. Issue #850.

## What Changes

- The circle of a row in `Stages` finishes the stage or opens it again. It is saved at once, with `Undo`.
- `Mark finished` and `Reopen stage` of a saved stage are saved at once. The name, the place, the date and the current stage keep `Save`.

## Out of scope

The path under the cover: a reached stage opens its day, another one shows its name and state. The look of the sheet.

## Impact

- docs/design-spec.md 4.2, docs/design-reference.md, Stages
- Database, backup file and MCP: no change
