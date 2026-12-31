## MODIFIED Requirements

### Requirement: The preview opens and adds the photo
A tap on the photo of the preview SHALL open the photo of the day in the middle of the screen, with `Replace photo` and `Remove` under it; the empty slot SHALL open the frame that asks for the photo of that day. Source: `docs/design-spec.md` 3.3 and 3.4.

#### Scenario: Opening the photo
- **WHEN** the photo of the preview is tapped
- **THEN** it grows out of the preview into the middle of the screen, and a tap beside the buttons returns to the Calendar

#### Scenario: Adding a photo
- **GIVEN** a day without a photo in the preview
- **WHEN** a photo is added through the slot
- **THEN** the frame closes, and the card of that day and the preview show the photo
