# projects Specification

## Purpose

Projects shows what a person wants from a year and the projects that lead there, board by board.

## Requirements

### Requirement: A year board starts with its goals
The board of a year SHALL show its goals above the projects, open ones first, each with its main sphere and the number of its projects. Source: `docs/design-spec.md` 4.1.

#### Scenario: A new goal
- **GIVEN** the board of the coming year without goals
- **WHEN** a goal with a name and a why is saved
- **THEN** it stands in `Goals` with `No project yet`

#### Scenario: A past year without goals
- **WHEN** a past year has no goals
- **THEN** its board has no `Goals` section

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
