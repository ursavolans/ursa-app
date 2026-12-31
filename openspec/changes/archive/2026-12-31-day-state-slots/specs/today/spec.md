## ADDED Requirements

### Requirement: Empty mood and energy ask to be chosen
A mood or an energy that is not chosen for the shown day SHALL be a slot named `+ Mood` or `+ Energy`; a chosen value SHALL be text, with one chevron for both. A tap on either SHALL open the sheet of the day state. Source: `docs/design-spec.md` 3.4.

#### Scenario: Nothing is chosen
- **WHEN** the day summary of a day without a mood and an energy is opened
- **THEN** it shows the slots `+ Mood` and `+ Energy` and no chevron

#### Scenario: Only the mood is chosen
- **GIVEN** a day without a mood and an energy
- **WHEN** `Calm` is chosen in the sheet of the day state
- **THEN** the summary shows `Calm` and the slot `+ Energy`

#### Scenario: Both are chosen
- **WHEN** the mood and the energy are chosen
- **THEN** the summary shows both as text with one chevron and no slots

### Requirement: The empty photo slot asks in the middle of the screen
A tap on `+ Photo` SHALL open a frame in the middle of the screen and not a sheet. The whole frame SHALL open the photo picker, and a tap beside it SHALL close it without a change. Source: `docs/design-spec.md` 3.4.

#### Scenario: Choosing a photo
- **WHEN** `+ Photo` is tapped and a picture is chosen in the frame
- **THEN** the picture stands in the frame, the frame goes back into the slot by itself, and the summary shows the photo

#### Scenario: Closing without a photo
- **GIVEN** the frame is open
- **WHEN** the screen beside the frame is tapped
- **THEN** the frame closes and the slot stays empty

#### Scenario: After a removal
- **GIVEN** the photo of the day was removed
- **WHEN** `+ Photo` is tapped again
- **THEN** the frame is empty and does not show the removed photo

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
- **THEN** the frame closes and the summary shows the photo
