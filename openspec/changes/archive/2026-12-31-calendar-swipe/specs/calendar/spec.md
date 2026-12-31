## ADDED Requirements

### Requirement: A swipe leads to the Calendar and back
On a phone a swipe to the right on Today SHALL bring the Calendar in under the finger, and a swipe to the left in the Calendar SHALL bring Today back without a change of the day. Let go after a long enough way or with a flick, the screens SHALL change; otherwise they SHALL return. Source: `docs/design-spec.md` 3.3.

#### Scenario: Opening
- **WHEN** the finger moves to the right over the list of Today and is lifted after a long way
- **THEN** both screens follow the finger side by side and the Calendar opens

#### Scenario: Going back
- **GIVEN** the Calendar is open
- **WHEN** the finger moves to the left over it and is lifted after a long way
- **THEN** Today is shown with the day it had before

#### Scenario: A short way
- **WHEN** the finger moves a short way slowly and is lifted
- **THEN** the screen stays as it was

#### Scenario: A flick
- **WHEN** the finger moves the same short way fast and is lifted
- **THEN** the other screen opens

#### Scenario: Caught on the way
- **GIVEN** the screens are still moving after a swipe
- **WHEN** a finger touches them and moves back
- **THEN** they stop under the finger and return

#### Scenario: Taken over by the system
- **WHEN** the system takes the touch over during a swipe
- **THEN** the screen stays as it was

### Requirement: The swipe leaves the other gestures alone
Vertical scrolling, the swipe of the day strip by a week and the moving of a held row SHALL work as without the swipe to the Calendar. Source: `docs/design-spec.md` 3.3.

#### Scenario: Scrolling
- **WHEN** a finger goes first down or up and then sideways
- **THEN** the Calendar does not come in

#### Scenario: Day strip
- **WHEN** the finger moves to the right over the day strip
- **THEN** the strip shows an earlier week and the Calendar does not come in

### Requirement: The edge of the screen belongs to the swipe
A swipe from the edge of the screen on Today or in the Calendar SHALL NOT open the section that was open before. A tap at the edge SHALL reach what lies there. Source: `docs/design-spec.md` 3.3.

#### Scenario: After Menu
- **GIVEN** Today was opened from Menu
- **WHEN** the finger moves to the right from the left edge
- **THEN** the Calendar opens and Menu does not

#### Scenario: A tap at the edge
- **WHEN** a control that reaches the edge is tapped there
- **THEN** it answers as anywhere else

### Requirement: The swipe respects Reduce Motion
With Reduce Motion the screens SHALL follow the finger and SHALL change at once when it is lifted. Source: `docs/design-reference.md`, Calendar.

#### Scenario: Reduce Motion
- **GIVEN** Reduce Motion is on
- **WHEN** a swipe that opens the Calendar ends
- **THEN** the Calendar stands without a further movement
