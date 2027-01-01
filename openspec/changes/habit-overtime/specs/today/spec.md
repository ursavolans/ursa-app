## ADDED Requirements

### Requirement: Timed habits continue past their goal
A timed habit with an “At least” target SHALL count as complete at the target, keep its timer running and save the full active duration exactly once on stop. Source: docs/design-spec.md §3.2, docs/tech-spec.md §4.

#### Scenario: Goal reached on two devices
- **GIVEN** four minutes recorded toward ten on the day starting at 04:00 in Finland
- **WHEN** two devices observe six active minutes
- **THEN** the mark reaches ten once and the timer remains available
- **AND** stopping after eleven active minutes leaves fifteen recorded, excluding pauses

### Requirement: Day totals include timed habit progress
Today SHALL count the full recorded time of “At least” habits once in the day total and show it in the sphere and item breakdowns. Source: docs/design-spec.md §3.2.

#### Scenario: Extra minutes count
- **WHEN** a ten-minute habit has fifteen minutes recorded on the day starting at 04:00 in Finland
- **THEN** the day, its sphere and the habit row each include fifteen minutes
