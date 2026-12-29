## MODIFIED Requirements

### Requirement: A month day shows its photo
A day in the month view SHALL be a square card filled by the photo of the day, without a veil over it; a day without a photo SHALL be a quiet card of the same size with its number. Source: `docs/design-spec.md` 3.3.

#### Scenario: A day with a photo
- **GIVEN** a day that has a photo
- **WHEN** the month is shown
- **THEN** the photo fills the card in its own colors and the number stands in the corner

#### Scenario: A month without photos
- **GIVEN** a month in which no day has a photo
- **WHEN** it is shown
- **THEN** its days are squares of the same size as in a month with photos

### Requirement: The preview opens and adds the photo
A tap on the photo of the preview SHALL open the photo of the day in the middle of the screen, with `Replace photo` and `Remove` under it; the empty slot SHALL open the sheet that adds the photo of that day. Source: `docs/design-spec.md` 3.3 and 3.4.

#### Scenario: Opening the photo
- **WHEN** the photo of the preview is tapped
- **THEN** it grows out of the preview into the middle of the screen, and a tap beside the buttons returns to the Calendar

#### Scenario: Adding a photo
- **GIVEN** a day without a photo in the preview
- **WHEN** a photo is added through the slot
- **THEN** the sheet closes, and the card of that day and the preview show the photo

## ADDED Requirements

### Requirement: The months run over whole years
The month view SHALL show whole years, two before and two after the present one, and SHALL begin earlier when a record is older. Source: `docs/design-reference.md`, Calendar.

#### Scenario: Before the first record
- **GIVEN** the first record is in December 2026
- **WHEN** the months are scrolled back
- **THEN** November 2026 and the earlier months down to January 2024 are shown

#### Scenario: An older record
- **GIVEN** a task in May 2022
- **WHEN** the months are scrolled back
- **THEN** they begin with January 2022

### Requirement: A new year has a boundary
Every January in the month view SHALL stand under the number of its year. Source: `docs/design-spec.md` 3.3.

#### Scenario: From December to January
- **WHEN** the feed is scrolled from December 2026 to January 2027
- **THEN** the number `2027` with a line separates them

### Requirement: The preview fills the foot of the screen
The preview of a day SHALL reach from edge to edge of the screen and down to its end. Source: `docs/design-reference.md`, Calendar.

#### Scenario: The month is shown
- **WHEN** the month view is open
- **THEN** the preview takes the whole width under the months, and its photo is the largest one on the screen
