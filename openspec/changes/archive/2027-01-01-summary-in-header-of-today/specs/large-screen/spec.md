## ADDED Requirements

### Requirement: The summary of the day stands in the header of Today
On a large screen the header of Today SHALL show the photo, the mood, the energy and the time of the shown day. The other routes SHALL show no summary of a day, and Today SHALL have no summary handle. Source: `docs/design-spec.md` 2.4.

#### Scenario: Another day
- **GIVEN** today has tracked time and tomorrow has none
- **WHEN** tomorrow is chosen in the day strip
- **THEN** the header shows `0 min`

#### Scenario: Another route
- **WHEN** Projects is opened from Today
- **THEN** no summary of a day is shown

### Requirement: The time opens its details
On a large screen a tap on the time of the day SHALL open its spheres and tasks under the total, inside the window. A tap outside, Escape or the total SHALL close them. Source: `docs/design-spec.md` 2.4.

#### Scenario: Opening and closing
- **GIVEN** a day with tracked time
- **WHEN** the total is tapped, and then a point outside the details
- **THEN** the spheres with their minutes stand under the total, and then they are closed

#### Scenario: Nothing tracked
- **GIVEN** a day without tracked time and finished tasks
- **THEN** the total is not a button

## MODIFIED Requirements

### Requirement: The shell stands still
The list, the working surface, the landscape and the bottom bar SHALL keep their place and size on every route and with any content. The glass of the list and of the surface SHALL go on behind the bottom bar; it is not dragged. Source: `docs/design-spec.md` 2.4.

#### Scenario: Another route
- **WHEN** Today, a project, Spheres, Menu and Notes are opened one after another
- **THEN** the three parts stand at the same place and the landscape does not change

#### Scenario: The shelf
- **WHEN** a list longer than the window is scrolled in portrait
- **THEN** the shelf of projects stays on the foot of the surface and nothing scrolls under it

### Requirement: The list tells what is next
Today SHALL show the number of open tasks of today and the first of them. A project SHALL show its next step, or what is missing for one; a deadline that has passed or is at most seven days away takes that place. Source: `docs/design-spec.md` 2.4.

#### Scenario: Open tasks
- **GIVEN** today has two open tasks, the first by the parts of the day is `Water seedlings`
- **THEN** Today shows `2 left · Water seedlings`

#### Scenario: Nothing left
- **WHEN** the last open task of today is done
- **THEN** Today shows `All done`

#### Scenario: A day without tasks
- **GIVEN** today has neither open nor finished tasks
- **THEN** Today shows `Nothing planned for this day.`

#### Scenario: No next step
- **GIVEN** a project with open tasks whose next step is not chosen
- **THEN** its card shows `Choose the next step`

#### Scenario: No open tasks
- **GIVEN** a project without open tasks
- **THEN** its card shows `Add a task`

#### Scenario: A near deadline
- **GIVEN** it is 10 January and a project with a next step is due on 15 January
- **THEN** its card shows the deadline

#### Scenario: A distant deadline
- **GIVEN** it is 10 January and a project with a next step is due on 1 March
- **THEN** its card shows the next step

### Requirement: A phone does not pay for the large screen
A phone SHALL neither show nor download the list. Source: `docs/design-spec.md` 2.4.

#### Scenario: Opening on a phone
- **WHEN** Today is opened in a window 390 px wide
- **THEN** the list of the large screen is not requested

### Requirement: The calendar opens beside the list
On a large screen Calendar SHALL open on the working surface in place of Today; the list and the bottom bar SHALL stay in use. Source: `docs/design-spec.md` 2.4.

#### Scenario: Opening
- **WHEN** the date on Today is tapped on a landscape iPad
- **THEN** the months stand on the surface, the list keeps its place, and Today is not in view

#### Scenario: Back to today from the list
- **GIVEN** the calendar is open
- **WHEN** `Today` is tapped in the list
- **THEN** the calendar closes and Today shows today

#### Scenario: A project from the list
- **GIVEN** the calendar is open
- **WHEN** a project is tapped in the list
- **THEN** the project is on the surface and the calendar is closed

### Requirement: The preview of a day stands beside the months
On a large screen the preview of a day SHALL stand beside the months, with its buttons at the same place for every day. Source: `docs/design-spec.md` 2.4.

#### Scenario: Looking at another day
- **GIVEN** the calendar is open on today
- **WHEN** another day of the month is tapped
- **THEN** the preview names that day and `Open day` has not moved

#### Scenario: Opening the day
- **WHEN** `Open day` is tapped
- **THEN** the calendar closes and Today shows that day

### Requirement: Projects are rows with their progress
On a large screen the projects in focus and in progress SHALL be rows with the line of the project, its stages and its last active day. The stages SHALL be absent while no shown project has any. Source: `docs/design-spec.md` 2.4.

#### Scenario: Stages and activity
- **GIVEN** a project with one of four stages reached and a task finished today
- **THEN** its row shows `1 / 4` and `Today`

#### Scenario: Without stages
- **GIVEN** a project without stages beside one that has them
- **THEN** its row shows a dash in place of the stages

#### Scenario: No stages at all
- **GIVEN** no shown project has stages
- **THEN** the rows and their headings have no place for stages

## REMOVED Requirements

### Requirement: The imprint of the day is always in view
**Reason**: The owner removed the water and moved the summary into the header of Today (1 January 2027).
**Migration**: `The summary of the day stands in the header of Today`.
