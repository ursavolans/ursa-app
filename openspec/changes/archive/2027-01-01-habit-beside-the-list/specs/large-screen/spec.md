## ADDED Requirements

### Requirement: The habits of the day stand beside the chosen habit
Outside Timeline on a large screen the tab `Habits` of Today SHALL show the habits of the day beside the chosen habit with its year, month and week. A tap on a row SHALL choose it and stay on Today; the first habit SHALL be chosen when the tab opens. Source: `docs/design-spec.md` 2.4.

#### Scenario: Choosing a habit
- **GIVEN** today has two habits
- **WHEN** the tab `Habits` is opened and the second habit is tapped
- **THEN** the first habit is shown beside the list, then the second one, and Today stays open

#### Scenario: A day without habits
- **GIVEN** a day without scheduled habits
- **WHEN** the tab `Habits` is chosen
- **THEN** the list says `No habits scheduled for this day.` and no habit is shown beside it

### Requirement: A habit of All leads to the tab Habits
Outside Timeline on a large screen a tap on a habit under `All` SHALL open the tab `Habits` with that habit chosen. Source: `docs/design-spec.md` 2.4.

#### Scenario: A habit beside the tasks
- **WHEN** a habit is tapped under `All`
- **THEN** the tab `Habits` is chosen and the habit is shown beside the list

### Requirement: All habits stand beside the chosen habit
On a large screen All habits SHALL show the list beside the chosen habit. A habit opened from another screen SHALL open All habits with that habit chosen. Source: `docs/design-spec.md` 2.4.

#### Scenario: Choosing in the list
- **WHEN** All habits is opened and a habit is tapped
- **THEN** the first habit of the list is shown beside it, then the tapped one

#### Scenario: From search
- **WHEN** a habit is opened from search
- **THEN** All habits is shown with that habit chosen

## REMOVED Requirements

### Requirement: The page of a habit uses the width
**Reason**: A large screen has no separate page of a habit; the habit stands beside All habits or the habits of the day (owner, 1 Jan 2027).
**Migration**: Replaced by "All habits stand beside the chosen habit".
