# Spec Delta

## ADDED Requirements

### Requirement: A month day has no plan dot
A day in the month view of the Calendar SHALL show no plan dot. Source: `docs/design-spec.md` 3.3.

#### Scenario: A day with plans
- **GIVEN** a day that has an open task
- **WHEN** the month is shown
- **THEN** that day has no plan dot; a new day starts at 04:00 in Finland

#### Scenario: Today in the month
- **WHEN** the month is shown
- **THEN** today has no plan dot
