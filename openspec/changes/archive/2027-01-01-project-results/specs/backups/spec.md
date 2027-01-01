## ADDED Requirements

### Requirement: The backup file carries the results of a project
"Download backup" SHALL include the results of a project and "Upload from file" SHALL restore them. Source: `docs/tech-spec.md`, snapshot and backups.

#### Scenario: Round trip
- **GIVEN** an ended project with results
- **WHEN** the data is downloaded, erased and uploaded again
- **THEN** the project has the same results

#### Scenario: An older file
- **WHEN** a file without results is uploaded
- **THEN** its projects are restored with empty results
