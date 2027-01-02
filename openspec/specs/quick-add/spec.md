# quick-add Specification

## Purpose

Writing down a task, a note or an idea from any screen with one field, and saving it to the right place with one tap.

## Requirements

### Requirement: Four places
Quick add SHALL offer the places `Today`, `Inbox`, `Note` and `Idea` in this order on every screen, and a tap on a place SHALL save the text there at once. Source: `docs/design-spec.md` 2.2.

#### Scenario: A task for today
- **GIVEN** Today shows the current day and a text is typed
- **WHEN** `Today` is tapped
- **THEN** a task of today stands in `Any time`, and the message says `Task saved · Today`

#### Scenario: A task for Inbox
- **WHEN** `Inbox` is tapped
- **THEN** a task without a date waits in Inbox, and the message says `Task saved · Inbox`

#### Scenario: Nothing is typed
- **GIVEN** the field is empty
- **WHEN** Quick add is open
- **THEN** no place can be tapped

### Requirement: The main place follows the screen
The main place SHALL be `Today` on Today, `Idea` in the Idea catcher and `Inbox` on every other screen. Source: `docs/design-spec.md` 2.2.

#### Scenario: Three screens
- **WHEN** Quick add is opened on Today, in the Idea catcher and on Projects
- **THEN** the main place is `Today`, `Idea` and `Inbox`

### Requirement: The shown day
When Today shows a later day, the first place SHALL carry the date of that day and save the task to it. On other screens and with a past day it SHALL be `Today`. Source: `docs/design-spec.md` 2.2.

#### Scenario: A later day
- **GIVEN** Today shows Wednesday, 30 December, and the current day is 28 December
- **WHEN** a text is saved with `Wed, 30 Dec`
- **THEN** the task stands on 30 December, and the message says `Task saved · Wed, 30 Dec`

#### Scenario: A past day
- **GIVEN** Today shows yesterday
- **WHEN** Quick add is opened
- **THEN** the first place is `Today`

#### Scenario: After midnight
- **GIVEN** it is 01:00 of 29 December in Finland, where a new day starts at 04:00
- **WHEN** a task is saved with `Today`
- **THEN** it stands on 28 December

### Requirement: One text is saved once
A text whose saving has failed SHALL NOT be made twice when it is saved again, to the same or to another place for tasks. Source: `docs/design-spec.md` 2.2.

#### Scenario: Another place after a failure
- **GIVEN** saving a task to `Today` has failed
- **WHEN** the same text is saved to `Inbox`
- **THEN** there is one task, and it has no date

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
