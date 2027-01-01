# projects Specification

## Purpose

Projects shows what a person wants from a year and the projects that lead there, board by board.

## Requirements

### Requirement: A goal becomes a project and stays
`→ Project` SHALL open New project with the name, why, year and spheres of the goal and SHALL link the project after `Create`. The goal SHALL stay open. Source: `docs/design-spec.md` 4.1.

#### Scenario: Create
- **GIVEN** a goal with a why
- **WHEN** `→ Project` and then `Create` are tapped
- **THEN** the project has the name, the why as its vision and the year, and its screen leads back to the goal

#### Scenario: Cancel, then another goal
- **GIVEN** New project opened from one goal and cancelled
- **WHEN** `→ Project` is tapped in another goal
- **THEN** New project holds the text of the other goal, and neither goal has a new project

### Requirement: An existing project is linked to a goal
The goal sheet SHALL link and unlink projects that already exist without changing them. Source: `docs/design-spec.md` 4.1.

#### Scenario: Link existing
- **WHEN** a project is chosen under `Link existing` and the goal is saved
- **THEN** the row of the goal says `1 project`

### Requirement: Only the person closes a goal
A goal SHALL change its outcome only through `Reached`, `Continue into YYYY`, `Let go` or `Reopen`, each with `Undo`; the state of its projects SHALL NOT close it. Source: `docs/design-spec.md` 4.1.

#### Scenario: Reached and Undo
- **WHEN** `Reached` and then `Undo` are tapped
- **THEN** the goal is open again

#### Scenario: Continue into the next year
- **GIVEN** an open goal of this year
- **WHEN** `Continue into` the next year is tapped
- **THEN** this board says where it continued, and the next board shows it open with its projects

#### Scenario: A goal of a year ahead
- **WHEN** the year of the goal has not come yet
- **THEN** `Outcome` does not offer to continue it

### Requirement: A deleted goal can be brought back
`Delete goal` SHALL remove the goal only, never its projects, and SHALL offer `Undo`. Source: `docs/design-spec.md` 4.1.

#### Scenario: Delete and Undo
- **WHEN** a goal with a project is deleted and `Undo` is tapped
- **THEN** the goal is back with its project

### Requirement: A year board has one row for its goals
The board of a year SHALL show its goals as one row under `In focus` and above the other projects, of the same height for any number of goals. The row SHALL lead to the screen of the goals of that year. Source: `docs/design-spec.md` 4.1.

#### Scenario: Many goals
- **GIVEN** a year with twelve open goals
- **WHEN** its board is opened
- **THEN** the row is as tall as without goals

#### Scenario: Projects in focus
- **GIVEN** a year with projects in focus and in progress
- **THEN** the row stands between them

#### Scenario: No goals yet
- **GIVEN** the board of the coming year without goals
- **THEN** the row asks what the person wants from that year

#### Scenario: A past year without goals
- **WHEN** a past year has no goals
- **THEN** its board has no row for goals

### Requirement: The row names open goals at random
The row SHALL name the open goals of the year in a random order, drawn anew each time Projects is opened and constant while it stays open. Closed goals SHALL NOT be named. Without open goals the row SHALL say what became of the others. Source: `docs/design-spec.md` 4.1.

#### Scenario: Opened again
- **GIVEN** several open goals and a reached one
- **WHEN** Projects is opened several times
- **THEN** the order changes between openings, and the reached goal is never named

#### Scenario: Another year and back
- **WHEN** another year is chosen and then the first one again
- **THEN** the row reads as before

#### Scenario: Only closed goals
- **GIVEN** two reached goals and one let go
- **THEN** the row says `2 reached · 1 let go`

### Requirement: The goals of a year have their own screen
The screen SHALL list the open goals, each with its main sphere and the number of its projects, then the closed ones with their outcome, and SHALL offer `+ New goal` except in a past year. `Back` SHALL return to the board of the same year. Source: `docs/design-spec.md` 4.1.

#### Scenario: A new goal
- **GIVEN** the screen of the coming year without goals
- **WHEN** a goal with a name and a why is saved
- **THEN** it stands in the list with `No project yet`

#### Scenario: Back
- **GIVEN** the screen opened from the board of the coming year
- **WHEN** `Back` is tapped
- **THEN** the board shows the coming year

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
`Mark finished`, `Reopen stage`, `Make current` and `Clear current` of a saved stage SHALL be saved at once and SHALL offer `Undo`. The name, the place and the date SHALL wait for `Save`, and so SHALL everything in a new stage. Source: `docs/design-reference.md`, Stages.

#### Scenario: Closed without Save
- **GIVEN** a saved stage with a changed name in the form
- **WHEN** `Mark finished` is tapped and the sheet is closed by a tap outside
- **THEN** the stage is finished and keeps its old name

#### Scenario: Made current without Save
- **GIVEN** a saved stage with a changed name in the form
- **WHEN** `Make current` is tapped and the sheet is closed by a tap outside
- **THEN** the stage is current in the path, also after the page is loaded again, and keeps its old name

#### Scenario: Undo of Make current
- **GIVEN** another stage is current
- **WHEN** `Make current` and then `Undo` are tapped
- **THEN** the other stage is current again, and the form stays open

#### Scenario: Clear current
- **GIVEN** the current stage
- **WHEN** `Clear current` is tapped and the form is left with `Cancel`
- **THEN** no stage is current

#### Scenario: A new stage
- **GIVEN** the form of a new stage
- **WHEN** `Make current` is tapped and the form is left with `Cancel`
- **THEN** no stage is added and the current stage does not change

### Requirement: A tap on the path finishes a stage
A tap on an open or current stage in the path of a project SHALL finish it with the date of today, SHALL save it at once and SHALL offer `Undo`. A tap on a finished stage SHALL open its day in the history. Where the path has marks only, a stage SHALL act only once its name stands under the path. Source: `docs/design-reference.md`, Project screen.

#### Scenario: Finish on the path
- **GIVEN** an open stage whose name stands under its mark
- **WHEN** its mark is tapped
- **THEN** the stage is finished in the path and in the sheet `Stages`, also after the page is loaded again

#### Scenario: Undo on the path
- **WHEN** an open stage is tapped and then `Undo`
- **THEN** the stage is open again

#### Scenario: Marks only
- **GIVEN** a path of six stages
- **WHEN** the mark of an open stage that is not current is tapped
- **THEN** its name stands under the path and it is still open
- **AND** a second tap finishes it

#### Scenario: The current stage among marks only
- **GIVEN** a path of six stages with the name of the current one under it
- **WHEN** the mark of the current stage is tapped
- **THEN** the stage is finished

#### Scenario: An ended project
- **GIVEN** a completed project with an open stage
- **WHEN** the mark of the stage is tapped
- **THEN** its name is shown and it stays open
