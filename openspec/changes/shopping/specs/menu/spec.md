## MODIFIED Requirements

### Requirement: Working parts are tiles
Menu SHALL show each working part as a tile, `Habits`, `Inbox`, `Idea catcher`, `Notes`, and `Shopping`, and SHALL only name the planned ones. Source: `docs/design-reference.md`, Menu.

#### Scenario: Everything is shown
- **WHEN** Menu is opened with no item hidden
- **THEN** there are five tiles, and the planned parts stand below them without being buttons

### Requirement: A tile opens its part
A tap on `Habits`, `Idea catcher`, `Notes`, or `Shopping` SHALL open its screen, and on `Inbox` its sheet over Menu. Source: `docs/design-reference.md`, Menu.

#### Scenario: Habits
- **WHEN** `Habits` is tapped and then `Back`
- **THEN** all habits were open and Menu is shown again

#### Scenario: Inbox
- **WHEN** `Inbox` is tapped
- **THEN** its sheet opens over Menu

#### Scenario: Shopping
- **WHEN** `Shopping` is tapped and then `Back`
- **THEN** Shopping was open and Menu is shown again
