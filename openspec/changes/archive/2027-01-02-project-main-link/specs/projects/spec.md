## ADDED Requirements

### Requirement: A project has a main link
`Project settings` and `New project` SHALL offer a `Link` field under `Vision`. On the project screen on both phone and large screens, a saved main link SHALL appear under `Vision` as its host with an outward arrow and open when tapped; without one, the line SHALL be absent. Source: `docs/design-reference.md`, Project screen and Project settings.

#### Scenario: Saving a main link in settings
- **GIVEN** a project without a main link
- **WHEN** `bookclub.example` is entered in `Link` in `Project settings` and saved
- **THEN** `bookclub.example ↗` appears under `Vision` on the project screen and `Links` keeps its previous count

#### Scenario: Clearing a main link
- **GIVEN** a project with a main link
- **WHEN** `Link` is cleared in `Project settings` and saved
- **THEN** the main link line is absent under `Vision`

#### Scenario: Invalid main link
- **GIVEN** `Project settings` or `New project` is open
- **WHEN** a non-http(s)/obsidian address is entered in `Link` and submitted
- **THEN** an error message is shown and the sheet stays open

### Requirement: A saved link can become the main link
The sheet of a saved link in `Links` SHALL offer `Make main link`. Tapping it SHALL set that link as the project's main link, remove it from `Links`, and return any former main link to `Links`. Source: `docs/design-reference.md`, Project links.

#### Scenario: Promoting a link when another main link exists
- **GIVEN** a project with main link `https://club.example` and saved link `https://reading.example/list`
- **WHEN** `Edit` and then `Make main link` are tapped on `reading.example`
- **THEN** `reading.example ↗` appears under `Vision`, `club.example` is in `Links`, and `reading.example` is no longer in `Links`

#### Scenario: Agent reads the main link
- **GIVEN** a project with a main link
- **WHEN** `get_project` is called for that project
- **THEN** the result includes `link` with the saved URL
