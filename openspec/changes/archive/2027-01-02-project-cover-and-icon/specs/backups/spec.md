## ADDED Requirements

### Requirement: The backup file carries the chosen cover drawing of a project
"Download backup" SHALL include the chosen cover drawing (`plate`) of a project and "Upload from file" SHALL restore it. Source: `docs/tech-spec.md`, snapshot and backups.

#### Scenario: Round trip
- **GIVEN** a project with a chosen cover drawing
- **WHEN** the data is downloaded, erased and uploaded again
- **THEN** the project keeps the same cover drawing

#### Scenario: An older file
- **WHEN** a file without a `plate` field is uploaded
- **THEN** its projects are restored with `plate` unset and keep their id-derived drawing
