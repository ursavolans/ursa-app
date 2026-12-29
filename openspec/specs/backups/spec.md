# backups Specification

## Purpose

What the backup file of the owner carries, so that a download followed by an upload returns the same records.

## Requirements

### Requirement: The backup file carries the time of a task
"Download backup" SHALL include the time of a task and "Upload from file" SHALL restore it. Source: `docs/tech-spec.md`, snapshot and backups.

#### Scenario: Round trip
- **GIVEN** a task at 14:30
- **WHEN** the data is downloaded, erased and uploaded again
- **THEN** the task has the time 14:30

#### Scenario: An older file
- **WHEN** a file without times is uploaded
- **THEN** its tasks are restored without a time

#### Scenario: A broken time
- **WHEN** a task in the file has the time `25:00`
- **THEN** the task is restored without a time and with its part of the day

### Requirement: The backup file carries ideas
"Download backup" SHALL include every idea with what it has become, and "Upload from file" SHALL restore it. Source: `docs/tech-spec.md` 5.

#### Scenario: Round trip
- **GIVEN** an idea that has become a task
- **WHEN** the data is downloaded, erased and uploaded again
- **THEN** the idea is under `Grown` and leads to the task

#### Scenario: An older file
- **WHEN** a file without ideas is uploaded
- **THEN** its records are restored and the ideas in the application stay

#### Scenario: A broken idea
- **WHEN** an idea in the file has no text
- **THEN** it is skipped and the rest of the file is restored

### Requirement: The backup file carries shopping items
"Download backup" SHALL include every shopping item with its list, section, category, checked state, price, link, and note, and "Upload from file" SHALL restore it. Source: `docs/tech-spec.md` 5.

#### Scenario: Round trip
- **GIVEN** a `Buy now` item and a `Wishlist` item with price and link
- **WHEN** the data is downloaded, erased, and uploaded again
- **THEN** both shopping items are restored with all fields intact

#### Scenario: An older file
- **WHEN** a backup file without `shoppingItems` is uploaded
- **THEN** its records are restored and existing shopping items remain untouched

#### Scenario: A broken shopping item
- **WHEN** a shopping item in the file has an empty title
- **THEN** it is skipped and the rest of the file is restored

### Requirement: The backup file carries subscriptions
"Download backup" SHALL include every subscription with its price, currency, cycle, renewal date, status, reminder lead days, payment method, link, and note, and "Upload from file" SHALL restore it. Source: `docs/tech-spec.md` 5.

#### Scenario: Round trip
- **GIVEN** an active monthly subscription and a trial subscription
- **WHEN** the data is downloaded, erased, and uploaded again
- **THEN** both subscriptions are restored with all fields intact

#### Scenario: An older file
- **WHEN** a backup file without `subscriptions` is uploaded
- **THEN** its records are restored and existing subscriptions remain untouched

#### Scenario: A broken subscription
- **WHEN** a subscription in the file has an empty name or invalid renewal date
- **THEN** it is skipped and the rest of the file is restored
