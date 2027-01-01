## ADDED Requirements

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
