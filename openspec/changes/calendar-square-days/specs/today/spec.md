## ADDED Requirements

### Requirement: The photo of the day opens in the middle of the screen
A tap on the photo in the day summary SHALL open it in the middle of the screen and not in a sheet, with `Replace photo` and `Remove` under it. A day without a photo SHALL open the sheet that asks for one. Source: `docs/design-spec.md` 3.4.

#### Scenario: A day with a photo
- **WHEN** the photo in the day summary is tapped
- **THEN** the photo grows out of its place into the middle of the screen

#### Scenario: Removing the photo
- **GIVEN** the photo is open
- **WHEN** `Remove` is tapped
- **THEN** the photo closes, the summary shows `+ Photo`, and `Undo` brings the same photo back

#### Scenario: A day without a photo
- **WHEN** `+ Photo` is tapped and a picture is chosen
- **THEN** the sheet closes and the summary shows the photo
