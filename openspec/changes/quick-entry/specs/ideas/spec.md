## ADDED Requirements

### Requirement: The list has its own way in
The Idea catcher SHALL show `+ Idea` beside its first heading, and with no ideas under the text of the empty list. A tap SHALL open Quick add. Source: `docs/design-spec.md` 6.3.

#### Scenario: From the list
- **GIVEN** the Idea catcher with ideas
- **WHEN** `+ Idea` is tapped, a text is typed and `Idea` is tapped
- **THEN** the idea stands first in the list

#### Scenario: From the empty list
- **GIVEN** the Idea catcher without ideas
- **WHEN** `+ Idea` is tapped
- **THEN** Quick add is open

## MODIFIED Requirements

### Requirement: An idea is caught with one button
Quick add SHALL save its text as an idea of today. On the screen of the Idea catcher this SHALL be the main place. Source: `docs/design-spec.md` 2.2.

#### Scenario: One idea of several lines
- **GIVEN** a text of two lines and the switch `One per line` off
- **WHEN** `Idea` is tapped
- **THEN** there is one idea with both lines

#### Scenario: One idea per line
- **GIVEN** a text of two lines and the switch `One per line` on
- **WHEN** `Idea` is tapped
- **THEN** there are two ideas, and the first line stands above the second
