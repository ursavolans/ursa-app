## ADDED Requirements

### Requirement: Inbox at the end of the day
Today SHALL end the list of the day with `From Inbox ›` above the day notes, in every grouping, while Inbox has a task. A tap SHALL open Inbox. Source: `docs/design-spec.md` 2.1.

#### Scenario: Inbox has a task
- **GIVEN** a task without a date and a project
- **WHEN** Today is opened in any grouping
- **THEN** `From Inbox ›` stands after the last row and opens Inbox

#### Scenario: Inbox is empty
- **GIVEN** no task waits in Inbox
- **WHEN** Today is opened
- **THEN** there is no `From Inbox ›`

#### Scenario: A filter without tasks
- **GIVEN** the filter `Habits` or `Notes`
- **WHEN** the day is shown
- **THEN** there is no `From Inbox ›`
