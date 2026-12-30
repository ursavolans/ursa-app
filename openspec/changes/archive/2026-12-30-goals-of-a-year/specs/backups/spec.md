## ADDED Requirements

### Requirement: The backup file carries goals
"Download backup" SHALL include every goal with its why, years, outcome, projects and spheres, and "Upload from file" SHALL restore it. Source: `docs/tech-spec.md` 5.

#### Scenario: Download and upload
- **GIVEN** a goal of two years with a linked project
- **WHEN** the backup is downloaded, the records are erased and the file is uploaded
- **THEN** the goal is back with the same years, outcome and project

#### Scenario: A goal without a year
- **WHEN** a file holds a goal without a name or a year
- **THEN** that goal is skipped and the rest is imported
