# calendar Specification Delta

## ADDED Requirements

### Requirement: A month day shows its photo
A day in the month view SHALL be a card filled by the photo of the day, without a veil over it; a day without a photo SHALL be a quiet card with its number. Source: `docs/design-spec.md` 3.3.

#### Scenario: A day with a photo
- **GIVEN** a day that has a photo
- **WHEN** the month is shown
- **THEN** the photo fills the card in its own colors and the number stands in the corner

#### Scenario: A month without photos
- **GIVEN** a month in which no day has a photo
- **WHEN** it is shown
- **THEN** its rows are lower than those of a month with photos

### Requirement: The month previews a day
The month view SHALL keep a preview of one day under the months, at first the selected day; a tap on another day SHALL show that day in the preview and leave the Calendar open. Source: `docs/design-spec.md` 3.3.

#### Scenario: First tap
- **WHEN** a day that is not in the preview is tapped
- **THEN** the preview shows its date, photo, mood and energy, first note and facts

#### Scenario: Closing after a preview
- **GIVEN** another day is in the preview
- **WHEN** `Close` is tapped
- **THEN** Today still shows the day it showed before

#### Scenario: A day without a photo
- **WHEN** the preview moves from a day with a photo to a day without one
- **THEN** its height and the place of its buttons do not change

### Requirement: The preview opens its day
A tap on the day already in the preview, or on `Open day`, SHALL close the Calendar and show that day on Today. Source: `docs/design-spec.md` 3.3.

#### Scenario: Second tap
- **GIVEN** a day in the preview
- **WHEN** its card is tapped again
- **THEN** the Calendar closes and Today shows that day

#### Scenario: Open day
- **WHEN** `Open day` is tapped
- **THEN** the Calendar closes and Today shows the day of the preview

### Requirement: The preview walks over the photos
The arrows of the preview SHALL move to the previous and the next day with a photo, also into other months, and SHALL start over past the last one. Source: `docs/design-spec.md` 3.3.

#### Scenario: Into another month
- **GIVEN** the first photo of the month is in the preview and an earlier month has a photo
- **WHEN** the arrow back is tapped
- **THEN** the preview shows the latest photo day of the earlier months and its card is in view

### Requirement: The preview opens and adds the photo
A tap on the photo of the preview SHALL open it large; the empty slot SHALL open the sheet that adds the photo of that day. Source: `docs/design-spec.md` 3.3 and 3.4.

#### Scenario: Opening the photo
- **WHEN** the photo of the preview is tapped
- **THEN** it is shown large, and closing it returns to the Calendar

#### Scenario: Adding a photo
- **GIVEN** a day without a photo in the preview
- **WHEN** a photo is added through the slot
- **THEN** the card of that day and the preview show it
