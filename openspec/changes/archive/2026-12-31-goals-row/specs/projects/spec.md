## REMOVED Requirements

### Requirement: A year board starts with its goals
**Reason**: A row for every goal pushed the projects off the first screen.
**Migration**: One row on the board and a screen of the goals, below.

## ADDED Requirements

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
