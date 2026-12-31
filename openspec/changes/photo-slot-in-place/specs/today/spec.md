## ADDED Requirements

### Requirement: The empty photo slot takes the photo in place
A tap on `+ Photo` SHALL open the photo picker at once, without a sheet or another window of the application. The chosen photo SHALL appear in the slot, blurred until it is saved. Source: `docs/design-spec.md` 3.4.

#### Scenario: Choosing a photo
- **WHEN** `+ Photo` is tapped and a picture is chosen
- **THEN** the picture stands in the slot, blurred, and becomes sharp when it is saved

#### Scenario: The save fails
- **GIVEN** a picture was chosen
- **WHEN** it cannot be saved
- **THEN** the slot is empty again and a message says so

### Requirement: The state of the day is level with the photo
The mood, or the first empty slot of the state, SHALL be level with the upper edge of the photo or its slot. Source: `docs/design-reference.md`, Today.

#### Scenario: Nothing is chosen
- **WHEN** the day summary of a day without a photo, a mood and an energy is opened
- **THEN** the upper edges of `+ Photo` and `+ Mood` are at the same height

## MODIFIED Requirements

### Requirement: The photo of the day opens in the middle of the screen
A tap on the photo in the day summary SHALL open it in the middle of the screen and not in a sheet, with `Replace photo` and `Remove` under it. Source: `docs/design-spec.md` 3.4.

#### Scenario: A day with a photo
- **WHEN** the photo in the day summary is tapped
- **THEN** the photo grows out of its place into the middle of the screen

#### Scenario: Removing the photo
- **GIVEN** the photo is open
- **WHEN** `Remove` is tapped
- **THEN** the photo closes, the summary shows `+ Photo`, and `Undo` brings the same photo back

#### Scenario: A day without a photo
- **WHEN** `+ Photo` is tapped and a picture is chosen
- **THEN** the summary shows the photo

## REMOVED Requirements

### Requirement: The empty photo slot asks in the middle of the screen
**Reason**: The owner did not like the frame after using it (31 December 2026).
**Migration**: None. The slot opens the photo picker itself.
