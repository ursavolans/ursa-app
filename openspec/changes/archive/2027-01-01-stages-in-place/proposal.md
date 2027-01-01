# Stages open in place, the status stands on the cover

## Why

After #857 the owner said that the tick works, but the rest is very inconvenient, and that the status is far away as well (translated). The stages lived in three places: circles under the cover, `Edit stages` at the bottom of the tab and a sheet with a second sheet for one stage. Of the drawn variants the owner chose 1-A on 1 January 2027 and asked for fewer sheets in its second round. Issue #861.

## What Changes

- One row under the cover replaces the path, `Edit stages` and the sheet `Stages`. It has no circle and opens the list in place.
- The first open stage is current unless another one is chosen; `Clear current` of a saved stage leaves.
- When all stages are finished, `Complete project` is offered.
- The status is a word on the cover with a menu. `Project status` in `···`, its sheet and the card with `Restore` and `Resume` leave the project screen.
- On a large screen the list opens at the top of the right column.

## Out of scope

The shelves keep `Restore` and `Resume`. Whether `In progress` keeps its word on the cover is for the owner to decide after use.

## Impact

- docs/design-spec.md 2.4 and 4.2, docs/design-reference.md, Project screen, Stages, Project status, Large screens
- MCP: `get_project` names the first open stage as current when none is chosen
- Database and backup file: no change
