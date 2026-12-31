## MODIFIED Requirements

### Requirement: The preview opens and adds the photo
A tap on the photo of the preview SHALL open the photo of the day in the middle of the screen, with `Replace photo` and `Remove` under it; the empty slot SHALL open the photo picker for the photo of that day at once. Source: `docs/design-spec.md` 3.3 and 3.4.

#### Scenario: Opening the photo
- **WHEN** the photo of the preview is tapped
- **THEN** it grows out of the preview into the middle of the screen, and a tap beside the buttons returns to the Calendar

#### Scenario: Adding a photo
- **GIVEN** a day without a photo in the preview
- **WHEN** a photo is added through the slot
- **THEN** the card of that day and the preview show the photo

#### Scenario: Another day before the photo is saved
- **GIVEN** a photo chosen for the day in the preview is being saved
- **WHEN** another day is shown in the preview
- **THEN** the photo belongs to the first day and the slot of the other day stays empty
