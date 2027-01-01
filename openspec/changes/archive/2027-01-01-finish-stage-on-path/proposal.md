# A tap on the path finishes a stage

## Why

After #850 the owner reported that a milestone still does not get marked (translated). The circles of the path under the cover look like those of the sheet `Stages`, but a tap on an open one only showed its name and state. The owner accepted the proposal below on 1 January 2027 and will look at the convenience of the whole flow afterwards. Issue #856.

## What Changes

- A tap on an open or current stage in the path finishes it today, saved at once with `Undo`.
- With marks only, a stage acts once its name stands under the path.
- In an ended project an open stage only shows its name and state.

## Out of scope

Opening a finished stage again from the path: a tap on it keeps opening its day. The look of the path.

## Impact

- docs/design-spec.md 4.2, docs/design-reference.md, Project screen
- Database, backup file and MCP: no change
