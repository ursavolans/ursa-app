# habits Specification

## Purpose

How a habit shows the way it is kept: the map of its year and the calendar of its month.

## Requirements

### Requirement: The map of the year shows the whole year
The map of the year of a habit SHALL draw every day of the year: the days of the future as a faint outline, so the grid of the whole year is visible on its first day. Source: `docs/design-reference.md`, Habit page.

#### Scenario: The first day of a year
- **GIVEN** it is 1 January, 10:00 in Finland, and a habit is kept every day
- **WHEN** its page is opened
- **THEN** the map shows today and 364 outlined days of the future
