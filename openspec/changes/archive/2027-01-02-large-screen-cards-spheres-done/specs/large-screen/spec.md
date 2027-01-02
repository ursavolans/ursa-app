## MODIFIED Requirements

### Requirement: Finished tasks of a day fold into one line
On a large screen the finished tasks of all parts of the day SHALL stand under one line with their number and time, open by default, from which a task can be returned or folded. Settings SHALL offer `Fold finished tasks` to keep today's finished tasks closed by default; on a past day the line stays open. Source: `docs/design-spec.md` 2.4.

#### Scenario: Two finished tasks
- **GIVEN** today by parts of the day, a task of the morning with 40 min and one of the day with 25 min
- **WHEN** both are finished
- **THEN** one line shows `2 done` and `1h 5m`, open by default

#### Scenario: Returning a task
- **WHEN** the check of the morning task under `✓ N done` is tapped
- **THEN** the task stands in the morning again

#### Scenario: A past day
- **WHEN** yesterday is opened
- **THEN** its finished tasks are shown without a tap, also when `Fold finished tasks` is on

#### Scenario: Keeping finished tasks folded from Settings
- **GIVEN** `Fold finished tasks` is switched on in Settings
- **WHEN** Today is opened on a large screen
- **THEN** today's `✓ N done` line starts closed and opens on tap

### Requirement: Finished tasks make room
On a large screen a task finished in a project SHALL leave the open tasks for a line `✓ N done` under them, open by default (or closed when `Fold finished tasks` is on in Settings), from which it can be returned. Source: `docs/design-spec.md` 2.4.

#### Scenario: Three finished tasks
- **GIVEN** a project that shows five of its ten open tasks
- **WHEN** three of them are finished
- **THEN** five open tasks are shown, `Show 2 more`, and `✓ 3 done` open by default

#### Scenario: Returning a task
- **GIVEN** the line of finished tasks is open and its rows are in view
- **WHEN** the check of a finished task is tapped
- **THEN** the task stands among the open tasks again

#### Scenario: Keeping finished tasks folded from Settings
- **GIVEN** `Fold finished tasks` is switched on in Settings
- **WHEN** a project with finished tasks is opened on a large screen
- **THEN** `✓ N done` starts closed and opens on tap

### Requirement: Spheres shows its summary beside the list
On a large screen `Light & balance` SHALL stand larger and above the two-column list of spheres, always in view and without a handle. Source: `docs/design-spec.md` 2.4.

#### Scenario: Opening Spheres
- **WHEN** Spheres is opened in landscape or in portrait
- **THEN** `Light & balance` stands above the two-column list of spheres and there is no handle

#### Scenario: Choosing a star
- **WHEN** the star of a sphere is tapped
- **THEN** its details open above the list and return to all stars when cleared

### Requirement: A sphere shows the days of the week
On a large screen a row of the list of spheres SHALL show the full name with the seven days of the shown week directly under it (active, without activity, still to come) and omit the personal context line. For a month the row SHALL show no days. Source: `docs/design-spec.md` 2.4.

#### Scenario: On a Wednesday
- **GIVEN** it is Wednesday 14:00 in Finland and a sphere was active on Monday
- **THEN** its row marks Monday as active, Tuesday and Wednesday as quiet, and the other four as still to come, directly below the full sphere name with no context line

#### Scenario: A month
- **WHEN** the period is switched to its month
- **THEN** the rows show no days of the week

## ADDED Requirements

### Requirement: Project cards in the list show an unveiled picture at the left
On a large screen in landscape, each project card in the list SHALL show its photo or built-in drawing nearly square at the left with its adaptive icon over it and no dark veil, and its two-line title and caption beside it on the glass, sharing the free height of the list. In portrait the shelf SHALL keep its compact card size. Source: `docs/design-spec.md` 2.4.

#### Scenario: Landscape list and portrait shelf
- **GIVEN** active projects with photo covers and long titles
- **WHEN** viewed in landscape and then rotated to portrait
- **THEN** landscape cards show the unveiled photo on the left with adaptive icon and two-line title sharing the sidebar height, and portrait shelf cards keep their compact size
