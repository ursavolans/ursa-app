# calendar Specification

## Purpose

The views of the Calendar opened from the date on Today, and what each of them shows of a day.

## Requirements

### Requirement: The Calendar shows a week
The Calendar SHALL offer `Week` beside `Month`: seven cards from Monday to Sunday, with controls for the previous and the next week. Source: `docs/design-spec.md` 3.3.

#### Scenario: The present week
- **WHEN** `Week` is chosen while today is selected
- **THEN** the seven days of the present week are shown, with today marked and selected; a new day starts at 04:00 in Finland

#### Scenario: Opened again
- **GIVEN** a day chosen in `Week`
- **WHEN** the Calendar is opened again
- **THEN** it shows `Week` with that day selected

#### Scenario: Back to the present week
- **GIVEN** another week is shown
- **WHEN** `Today` is tapped
- **THEN** the present week is shown and today is selected

### Requirement: A card shows the tasks and the load of its day
A card SHALL show the first tasks of the day in the order of its parts, those with a time first, the number of the others, and a line measured by the fullest day of the week. Source: `docs/design-spec.md` 3.3.

#### Scenario: Two days compared
- **GIVEN** one day with six tasks, the most of its week, and one with three
- **WHEN** the week is shown
- **THEN** the line of the second day is half as long, and the first card names three tasks and `+3 more`

#### Scenario: A repeating task
- **GIVEN** a task that repeats every Monday and Thursday
- **WHEN** the week is shown
- **THEN** it counts on both days

#### Scenario: An empty day
- **WHEN** a day has no tasks
- **THEN** its card says so and has no line

### Requirement: A card opens its day
A tap on a card SHALL close the Calendar and show that day on Today. Source: `docs/design-spec.md` 3.3.

#### Scenario: Opening a day
- **WHEN** a card is tapped
- **THEN** Today shows that day

### Requirement: A month day has no plan dot
A day in the month view of the Calendar SHALL show no plan dot. Source: `docs/design-spec.md` 3.3.

#### Scenario: A day with plans
- **GIVEN** a day that has an open task
- **WHEN** the month is shown
- **THEN** that day has no plan dot

#### Scenario: Today in the month
- **WHEN** the month is shown
- **THEN** today has no plan dot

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
