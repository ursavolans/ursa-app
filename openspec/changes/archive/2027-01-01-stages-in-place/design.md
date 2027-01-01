# Design

- **In place, not in a sheet.** The list is part of the page; the only sheet is the form of one stage, so a sheet never stands over a sheet.
- **The current stage is derived.** `current_stage_id` keeps only a choice of the person. Without it `stagePath` names the first open stage, so nothing has to be written when a stage is finished, and existing projects get a current stage without a migration.
- **The shared mark stays.** The circle uses the hook of #850, so the toast and `Undo` do not change.
- **Large screen.** The list is drawn into the right column through a portal: the head keeps its height, and the state of the list stays in one component.
