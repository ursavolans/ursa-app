## ADDED Requirements

### Requirement: The stages of a project open in place
The project screen SHALL show its stages as one row with the number of finished ones and the current stage. The row SHALL only open and close the list in place, without a sheet, and SHALL hold no circle. Without stages `+ Add stages` SHALL stand in its place. Source: `docs/design-reference.md`, Stages.

#### Scenario: Open the list
- **GIVEN** a project with one open stage
- **WHEN** the row is tapped
- **THEN** the list with `+ New stage` opens under it and no sheet is shown

#### Scenario: The first stage
- **GIVEN** a project without stages
- **WHEN** a stage is saved through `+ Add stages`
- **THEN** the row says `Stages · 0 of 1` with the name of the stage

#### Scenario: The day of a finished stage
- **GIVEN** the form of a finished stage
- **WHEN** `Open in history ›` is tapped
- **THEN** the history shows the day it was finished, and the list stays open

### Requirement: The first open stage is current
The first open stage of a project SHALL be current unless another open stage was chosen with `Make current`. Source: `docs/design-reference.md`, Stages.

#### Scenario: The next one
- **GIVEN** three open stages without a choice
- **WHEN** the first one is finished
- **THEN** the second one is current

#### Scenario: A chosen stage
- **GIVEN** the third stage was made current
- **WHEN** it is finished
- **THEN** the first open stage is current

### Requirement: A project with all stages finished can be completed from the list
The list SHALL offer `Complete project` only when every stage is finished and the project has not ended. In an ended project the stages SHALL only be looked at. Source: `docs/design-reference.md`, Stages.

#### Scenario: Complete project
- **WHEN** the last open stage is finished and `Complete project` is tapped
- **THEN** the status on the cover is `Completed`

#### Scenario: An ended project
- **GIVEN** a completed project
- **THEN** its circles do not act, `+ New stage` is absent, and the name of a finished stage opens its day in the history

### Requirement: The status is changed on the cover
The project screen SHALL show the status as a word that opens a menu with all five statuses. A choice SHALL be saved at once and SHALL offer `Undo`. Source: `docs/design-reference.md`, Project status.

#### Scenario: Complete and Undo
- **WHEN** `Completed` is chosen and then `Undo` is tapped
- **THEN** the project is in progress again, without an ending date

#### Scenario: Bring a completed project back
- **GIVEN** a completed project
- **WHEN** `In progress` is chosen on its cover
- **THEN** its next step and `+ Add task` are back

## MODIFIED Requirements

### Requirement: A stage is finished with one tap
The circle of a stage in the open list SHALL finish the stage with the date of today or open it again, SHALL save it at once and SHALL offer `Undo`. The rest of the row SHALL open the form of the stage. Source: `docs/design-reference.md`, Stages.

#### Scenario: Finish from the list
- **GIVEN** an open stage
- **WHEN** its circle is tapped
- **THEN** the stage is finished, also after the page is loaded again

#### Scenario: Undo of the current stage
- **GIVEN** a stage chosen as current
- **WHEN** its circle and then `Undo` are tapped
- **THEN** the stage is open and current again

#### Scenario: A finished stage
- **WHEN** the circle of a finished stage is tapped
- **THEN** the stage is open again

### Requirement: The buttons of a saved stage need no Save
`Mark finished`, `Reopen stage` and `Make current` of a saved stage SHALL be saved at once and SHALL offer `Undo`. The name, the place and the date SHALL wait for `Save`, and so SHALL everything in a new stage. Source: `docs/design-reference.md`, Stages.

#### Scenario: Closed without Save
- **GIVEN** a saved stage with a changed name in the form
- **WHEN** `Mark finished` is tapped and the sheet is closed by a tap outside
- **THEN** the stage is finished and keeps its old name

#### Scenario: Made current without Save
- **GIVEN** a saved stage with a changed name in the form
- **WHEN** `Make current` is tapped and the sheet is closed by a tap outside
- **THEN** the stage is current, also after the page is loaded again, and keeps its old name

#### Scenario: Undo of Make current
- **GIVEN** another stage is current
- **WHEN** `Make current` and then `Undo` are tapped
- **THEN** the other stage is current again, and the form stays open

#### Scenario: Clear current
- **GIVEN** the form of a new stage in which `Make current` was tapped
- **WHEN** `Clear current` is tapped and the form is saved
- **THEN** the stage is added and the current stage does not change

#### Scenario: A new stage
- **GIVEN** the form of a new stage
- **WHEN** it is left with `Cancel`
- **THEN** no stage is added and the current stage does not change

## REMOVED Requirements

### Requirement: A tap on the path finishes a stage
**Reason**: The path is replaced by one row that opens the list in place.
**Migration**: The circle in the open list finishes a stage.
