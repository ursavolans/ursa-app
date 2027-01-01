## ADDED Requirements

### Requirement: Stages are typed one after another in the list
`+ New stage` and `+ Add stages` SHALL open a field in the list, without a sheet. Enter or `Add` SHALL save the name at once as the last stage and SHALL leave the field empty and ready for the next name. Source: `docs/design-reference.md`, Stages.

#### Scenario: Two names in a row
- **GIVEN** a project without stages
- **WHEN** `+ Add stages` is tapped and two names are typed, each ended with Enter
- **THEN** both stages stand in the list in that order, and the caret is still in the field

#### Scenario: A pasted list
- **GIVEN** the open field and a copied list of two lines with bullets
- **WHEN** the list is pasted
- **THEN** there are two stages with the names without the bullets, and `Undo` takes both back

#### Scenario: Leaving the field
- **GIVEN** a name in the field
- **WHEN** the field is left
- **THEN** the stage is saved and `+ New stage` is in its place again

#### Scenario: Nothing typed
- **GIVEN** a project without stages and the open field
- **WHEN** it is left empty, or with Escape
- **THEN** no stage is added and `+ Add stages` is there again

### Requirement: The buttons in the form of a stage need no Save
`Mark finished`, `Reopen stage` and `Make current` SHALL be saved at once and SHALL offer `Undo`. The name, the place and the date SHALL wait for `Save`. Source: `docs/design-reference.md`, Stages.

#### Scenario: Closed without Save
- **GIVEN** the form of a stage with a changed name
- **WHEN** `Mark finished` is tapped and the sheet is closed by a tap outside
- **THEN** the stage is finished and keeps its old name

#### Scenario: Made current without Save
- **GIVEN** the form of a stage with a changed name
- **WHEN** `Make current` is tapped and the sheet is closed by a tap outside
- **THEN** the stage is current, also after the page is loaded again, and keeps its old name

#### Scenario: Undo of Make current
- **GIVEN** another stage is current
- **WHEN** `Make current` and then `Undo` are tapped
- **THEN** the other stage is current again, and the form stays open

## REMOVED Requirements

### Requirement: The buttons of a saved stage need no Save
**Reason**: There is no form of an unsaved stage any more; new names are typed in the list.
**Migration**: Replaced by "The buttons in the form of a stage need no Save".
