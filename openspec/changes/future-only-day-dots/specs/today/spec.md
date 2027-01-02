# Spec Delta

## ADDED Requirements

### Requirement: Day strip shows plan dots only on future days with open tasks
The day strip on Today SHALL show a plan dot only on future days (`date > today`, where a new day starts at 04:00 in Finland) that have at least one open, non-deleted, non-repeating task outside inactive projects. Past days and today SHALL show no plan dot. Source: `docs/design-spec.md` 3.3.

#### Scenario: Future day with an open task
- **GIVEN** it is 10:00 in Finland on 2027-01-02 and an open non-repeating task is scheduled for 2027-01-03
- **WHEN** Today is opened
- **THEN** the day strip shows a plan dot under 2027-01-03

#### Scenario: Past day with done or open tasks
- **GIVEN** it is 10:00 in Finland on 2027-01-02 and tasks exist on 2027-01-01
- **WHEN** Today is opened
- **THEN** the day strip shows no plan dot under 2027-01-01

#### Scenario: Today with open or done tasks
- **GIVEN** it is 10:00 in Finland on 2027-01-02 and open and done tasks exist on 2027-01-02
- **WHEN** Today is opened
- **THEN** the day strip shows no plan dot under 2027-01-02

#### Scenario: Day boundary at 04:00 in Finland
- **GIVEN** an open non-repeating task is scheduled for 2027-01-02
- **WHEN** the time in Finland crosses from 03:59 to 04:00 on 2027-01-02
- **THEN** 2027-01-02 has a plan dot at 03:59 (still a future day) and has no plan dot at 04:00 (now today)

#### Scenario: Excluded tasks on a future day
- **GIVEN** it is 10:00 in Finland on 2027-01-02 and 2027-01-03 has only repeating, done, cancelled, deleted, or inactive-project tasks
- **WHEN** Today is opened
- **THEN** the day strip shows no plan dot under 2027-01-03
