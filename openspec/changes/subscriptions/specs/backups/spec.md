## ADDED Requirements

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
