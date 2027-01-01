## MODIFIED Requirements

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
