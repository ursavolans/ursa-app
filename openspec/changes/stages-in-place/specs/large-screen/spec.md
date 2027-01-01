## ADDED Requirements

### Requirement: The open stages keep the head in place
On a large screen the list of the stages SHALL open at the top of the right column and SHALL NOT move the name of the project or the left column. Source: `docs/design-spec.md` 2.4.

#### Scenario: Open and closed
- **GIVEN** a project with stages on a landscape iPad
- **WHEN** the row of the stages is tapped
- **THEN** the list stands under the head in the right column, and `Tasks` stays at its place

## MODIFIED Requirements

### Requirement: A project is one page
On a large screen a project SHALL show its tasks, history, vision, pinned note, habits and links on one page without tabs. A narrower window SHALL show the tabs of the phone. Source: `docs/design-spec.md` 2.4.

#### Scenario: Everything at hand
- **GIVEN** a project with a note in its history and a link
- **WHEN** it is opened on a landscape iPad
- **THEN** the page holds the history and the links, and there are no tabs

#### Scenario: A narrower window
- **GIVEN** a project is open on a large screen
- **WHEN** the window becomes narrower than 744 px
- **THEN** the same project shows the tabs `Project`, `History` and `Links`

#### Scenario: A frozen project
- **WHEN** a frozen project is opened
- **THEN** its cover with the status `Frozen` stands first

### Requirement: Links into the history stay on the page
On a large screen `Open in history` of a note and of a finished stage SHALL scroll to their entry on the same page and mark it for a moment. With Reduce Motion the entry is shown without the mark. Source: `docs/design-spec.md` 2.4.

#### Scenario: From the pinned note
- **GIVEN** `Notes only` is chosen or not
- **WHEN** `Open in history ›` is tapped
- **THEN** the entry of that note is in view

#### Scenario: From a stage
- **WHEN** `Open in history ›` is tapped in the form of a finished stage
- **THEN** the day it was reached is in view
