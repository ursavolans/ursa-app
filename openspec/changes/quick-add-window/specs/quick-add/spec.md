## ADDED Requirements

### Requirement: Quick add opens in a small centered window
Quick add SHALL open in the small centered window without a grab handle rather than a bottom sheet, and SHALL stand above the keyboard when it is open. Source: `docs/design-reference.md`, Quick add.

#### Scenario: Opened on a phone screen
- **GIVEN** Today is open at phone width
- **WHEN** the `+` button in the bottom bar is tapped
- **THEN** Quick add opens as a centered window with no grab handle, does not sit flush against the bottom edge, and focuses the text field with the caret at the end

#### Scenario: Opened on a large screen
- **GIVEN** Today is open in the large-screen layout
- **WHEN** the `+` button in the bottom bar is tapped
- **THEN** Quick add opens as a centered window with all four destinations fitting inside the window without horizontal overflow

#### Scenario: Closed without saving keeps the draft
- **GIVEN** Quick add is open with typed text
- **WHEN** the screen outside the window is tapped, the close button is tapped, or Escape is pressed
- **THEN** the window closes, and the typed text is still present when Quick add is opened again

#### Scenario: A later day fits all four destinations in one row
- **GIVEN** Today shows Wednesday, 30 December when the current day in Finland (starting at 04:00) is 28 December
- **WHEN** Quick add is opened
- **THEN** all four destination buttons fit within the window width without horizontal clipping or overflow
