## ADDED Requirements

### Requirement: An idea is edited in a small window
The arrow beside an idea, or a tap anywhere on it, SHALL open its text in a small window in the middle of the screen and not in a sheet. With the keyboard open the window SHALL stand above it. Source: `docs/design-reference.md`, Idea catcher.

#### Scenario: Opened by the arrow
- **GIVEN** an idea in the list
- **WHEN** the arrow beside it is tapped
- **THEN** a window with its whole text stands in the middle of the screen, and the keyboard stays closed

#### Scenario: Closed by a tap outside
- **GIVEN** the window of an idea with a changed text that is not saved
- **WHEN** the screen outside the window is tapped
- **THEN** the window closes, and the changed text is there when the idea is opened again

## MODIFIED Requirements

### Requirement: Ideas stand by month
The Idea catcher SHALL list the ideas that wait by the month they were caught in, the newest first, each with its whole text and with nothing to sort or count. Source: `docs/design-spec.md` 6.3.

#### Scenario: Two months
- **GIVEN** an idea of November and one of December
- **WHEN** the Idea catcher is opened
- **THEN** December stands above November, each with its idea

#### Scenario: A long idea
- **GIVEN** an idea of several lines, longer than two rows of the list
- **WHEN** the Idea catcher is opened
- **THEN** the whole text is seen in the list with its line breaks

#### Scenario: No ideas
- **WHEN** there are no ideas
- **THEN** the screen says so and names `+`

### Requirement: An idea becomes a task with one tap
`→ Task` SHALL make a task in Inbox with the first line as the title and the rest as the note, and SHALL offer `Undo`. Source: `docs/design-spec.md` 6.3.

#### Scenario: Text changed in the sheet
- **GIVEN** the window of an idea with a changed text
- **WHEN** `→ Task` is tapped
- **THEN** the task holds the changed text

#### Scenario: Undo
- **GIVEN** an idea just made into a task
- **WHEN** `Undo` is tapped
- **THEN** the idea waits in the list again and the task is gone

### Requirement: A grown idea leads to what it has become
An idea that has become something SHALL leave its month, stand under `Grown` and open the new entry. Source: `docs/design-spec.md` 6.3.

#### Scenario: A task
- **GIVEN** an idea that has become a task
- **WHEN** its row under `Grown` is tapped
- **THEN** the sheet of the task is opened

#### Scenario: The new entry was deleted
- **GIVEN** an idea whose task was deleted
- **WHEN** its row under `Grown` is tapped
- **THEN** the window of the idea is opened
