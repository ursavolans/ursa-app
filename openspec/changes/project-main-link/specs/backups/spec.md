## ADDED Requirements

### Requirement: The backup file carries the main link of a project
"Download backup" SHALL include the main link of a project and "Upload from file" SHALL restore it. Source: `docs/tech-spec.md`, snapshot and backups.

#### Scenario: Round trip
- **GIVEN** a project with a main link
- **WHEN** the data is downloaded, erased and uploaded again
- **THEN** the project has the same main link

#### Scenario: An older file
- **WHEN** a file without a main link field is uploaded
- **THEN** its projects are restored with an empty main link
