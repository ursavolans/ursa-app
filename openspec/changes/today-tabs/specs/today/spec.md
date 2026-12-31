## ADDED Requirements

### Requirement: Tabs choose what the day shows
Today SHALL offer `All`, `Tasks`, `Habits` and `Notes` in the row under the panel handle, in every grouping. One tap SHALL show only that part of the day. Source: `docs/design-spec.md` 3.1.

#### Scenario: Only habits
- **GIVEN** a day with tasks, habits and notes in any grouping
- **WHEN** `Habits` is tapped
- **THEN** the list shows the habits of that day and neither tasks nor notes

#### Scenario: Timeline
- **GIVEN** Timeline of today
- **WHEN** `Tasks` is tapped
- **THEN** only tasks stand on the thread and `Now` stays on it

#### Scenario: Back from another screen
- **GIVEN** the tab `Habits`
- **WHEN** another screen is opened and `Back` is tapped
- **THEN** Today shows the habits again

### Requirement: The groupings are a menu beside the first heading
The name of the current grouping SHALL stand on the line of the first heading, in Timeline of today on the `Now` line, and open a menu with the icon and the name of all five. Source: `docs/design-spec.md` 3.1.

#### Scenario: Another grouping
- **WHEN** the menu is opened and `By projects` is chosen
- **THEN** the day is grouped by projects and the button names it beside the first heading

#### Scenario: A day without rows
- **GIVEN** a day without tasks and habits
- **THEN** the button is still there

#### Scenario: Only notes
- **GIVEN** a grouping other than Timeline
- **WHEN** `Notes` is tapped
- **THEN** there is no button, because nothing is grouped

### Requirement: The tab Habits leads to all habits
Under `Habits` the list SHALL end with `All habits ›` and `+ Habit`. Source: `docs/design-spec.md` 3.1.

#### Scenario: A new habit
- **WHEN** `+ Habit` is tapped
- **THEN** the form of a new habit opens over Today

### Requirement: A day without rows speaks about the chosen tab
The text of a day without rows SHALL name what the chosen tab shows and offer a task only under `All` and `Tasks`. Source: `docs/design-reference.md`, Today, Labels.

#### Scenario: No habits on the day
- **GIVEN** a day without scheduled habits
- **WHEN** `Habits` is chosen
- **THEN** the list says `No habits scheduled for this day.` and offers no task
