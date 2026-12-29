## ADDED Requirements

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
