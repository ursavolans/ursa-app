## MODIFIED Requirements

### Requirement: The groupings are a menu beside the first heading
The name of the current grouping SHALL stand on the line of the first heading, and open a menu with the icon and the name of all five. In Timeline it SHALL stay in view under the tabs while the list scrolls, and no row SHALL show behind it. Source: `docs/design-spec.md` 3.1.

#### Scenario: Another grouping
- **WHEN** the menu is opened and `By projects` is chosen
- **THEN** the day is grouped by projects and the button names it beside the first heading

#### Scenario: Scrolling Timeline
- **GIVEN** Timeline with more rows than the screen holds
- **WHEN** the list is scrolled to any place
- **THEN** the button stands where it stood, and the rows dissolve before they reach it

#### Scenario: A day without rows
- **GIVEN** a day without tasks and habits
- **THEN** the button is still there

#### Scenario: Only notes
- **GIVEN** a grouping other than Timeline
- **WHEN** `Notes` is tapped
- **THEN** there is no button, because nothing is grouped
