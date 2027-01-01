## ADDED Requirements

### Requirement: A stage is finished with one tap
The circle of a stage in the list `Stages` SHALL finish the stage with the date of today or open it again, SHALL save it at once and SHALL offer `Undo`. The rest of the row SHALL open the form of the stage. Source: `docs/design-reference.md`, Stages.

#### Scenario: Finish from the list
- **GIVEN** an open stage
- **WHEN** its circle is tapped and the sheet is closed
- **THEN** the stage is finished in the path, also after the page is loaded again

#### Scenario: Undo of the current stage
- **GIVEN** the current stage
- **WHEN** its circle and then `Undo` are tapped
- **THEN** the stage is open and current again, and the sheet stays open

#### Scenario: A finished stage
- **WHEN** the circle of a finished stage is tapped
- **THEN** the stage is open again

### Requirement: The buttons of a saved stage need no Save
`Mark finished` and `Reopen stage` of a saved stage SHALL be saved at once. The name, the place, the date and the current stage SHALL wait for `Save`. Source: `docs/design-reference.md`, Stages.

#### Scenario: Closed without Save
- **GIVEN** a saved stage with a changed name in the form
- **WHEN** `Mark finished` is tapped and the sheet is closed by a tap outside
- **THEN** the stage is finished and keeps its old name
