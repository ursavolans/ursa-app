# large-screen Specification

## Purpose

How the application uses an iPad and a desktop browser: what stands still, what the list tells and what a task of a project offers there.

## Requirements

### Requirement: The size of the window chooses the layout
In Frosted Light a window of at least 744 × 600 px SHALL show the large layout: two columns in landscape from 1024 px, otherwise one surface above a shelf. A smaller window and Celestial Atlas SHALL keep the phone column. Source: `docs/design-spec.md` 2.4.

#### Scenario: A narrower window
- **GIVEN** the large layout is open
- **WHEN** the window becomes narrower than 744 px
- **THEN** the phone column with its summary handle is shown on the same screen

#### Scenario: A phone on its side
- **WHEN** a phone 874 px wide and 402 px high is turned on its side
- **THEN** it keeps the phone column

#### Scenario: Celestial Atlas
- **WHEN** the theme changes to Celestial Atlas in a large window
- **THEN** the phone column is shown

### Requirement: The shell stands still
The list, the working surface, the imprint of the day, the landscape and the bottom bar SHALL keep their place and size on every route; only the content of the surface changes. Source: `docs/design-spec.md` 2.4.

#### Scenario: Another route
- **WHEN** Today, a project, Spheres, Menu and Notes are opened one after another
- **THEN** the four parts stand at the same place and the landscape does not change

### Requirement: The list leads to Today and the projects
The list SHALL show Today first, then the projects in progress of this year in the order of the Projects screen. It SHALL mark the one that is open. Source: `docs/design-spec.md` 2.4.

#### Scenario: Choosing a project
- **WHEN** a project is tapped in the list
- **THEN** it opens on the surface and its row is marked

#### Scenario: A frozen project
- **WHEN** a frozen project is opened from its shelf
- **THEN** no row of the list is marked

#### Scenario: Back after several projects
- **GIVEN** one project was opened from Projects and then another from the list
- **WHEN** `‹ Projects` is tapped
- **THEN** Projects opens

### Requirement: The list tells what is next
Today SHALL show the number of open tasks of today and the first of them, a project its next step. Source: `docs/design-spec.md` 2.4.

#### Scenario: Open tasks
- **GIVEN** today has two open tasks, the first by the parts of the day is `Water seedlings`
- **THEN** Today shows `2 left · Water seedlings`

#### Scenario: Nothing left
- **WHEN** the last open task of today is done
- **THEN** Today shows `All done`

#### Scenario: No next step
- **GIVEN** a project whose next step is not chosen
- **THEN** its row shows `Choose the next step`

### Requirement: The imprint of the day is always in view
The summary of the day SHALL lie on the water on every route: of the shown day while Today is open, otherwise of today. Today SHALL have no summary handle. Source: `docs/design-spec.md` 2.4.

#### Scenario: Another day
- **WHEN** tomorrow is chosen in the day strip, and then Projects is opened
- **THEN** the water shows tomorrow, and then today

### Requirement: A phone does not pay for the large screen
A phone SHALL neither show nor download the list and the imprint on the water. Source: `docs/design-spec.md` 2.4.

#### Scenario: Opening on a phone
- **WHEN** Today is opened in a window 390 px wide
- **THEN** the parts of the large screen are not requested

### Requirement: One menu of modes
On a large screen Today SHALL offer its five modes in the menu beside the first heading of the list, as on a phone. Source: `docs/design-spec.md` 2.4.

#### Scenario: Choosing a mode
- **WHEN** the menu is opened and `Timeline` is chosen
- **THEN** the day is shown as Timeline and the button names it

### Requirement: The current part of the day is marked
On a large screen the heading of the current part of the day SHALL be marked while Today shows today. Source: `docs/design-spec.md` 2.4.

#### Scenario: In the afternoon
- **GIVEN** it is 14:00 in Finland and Today shows today by parts of the day
- **THEN** `Day` is marked, and on any other day nothing is

### Requirement: A task of a project gets a day in place
On a large screen a task of a project SHALL offer `→ Today` and the choice of another day; both answer with a toast that can undo them. Source: `docs/design-spec.md` 2.4.

#### Scenario: To today
- **GIVEN** a task of a project without a date
- **WHEN** `→ Today` is tapped
- **THEN** the task is on Today, `→ Today` disappears from its row, and `Undo` takes the date away again

#### Scenario: Another day
- **WHEN** the day of the task is tapped and 2 January is chosen
- **THEN** the task moves to 2 January and `Undo` returns it

#### Scenario: A repeating task
- **WHEN** the day of a repeating task is tapped
- **THEN** its sheet opens, where one day or the series is chosen, and the row has no `→ Today`

#### Scenario: A frozen project
- **GIVEN** a frozen project with an open task
- **THEN** the task shows its day and no `→ Today`

### Requirement: The next step stays in view
On a large screen the vision and the pinned note SHALL stand side by side; without a pinned note the vision takes the full width. Source: `docs/design-spec.md` 2.4.

#### Scenario: A pinned note
- **GIVEN** a project with a vision and a pinned note
- **WHEN** it is opened on a landscape iPad
- **THEN** both stand side by side and `Next step` is in view without scrolling

### Requirement: The calendar opens beside the list
On a large screen Calendar SHALL open on the working surface in place of Today; the list, the summary and the bottom bar SHALL stay in use. Source: `docs/design-spec.md` 2.4.

#### Scenario: Opening
- **WHEN** the date on Today is tapped on a landscape iPad
- **THEN** the months stand on the surface, the list and the water keep their place, and Today is not in view

#### Scenario: Back to today from the list
- **GIVEN** the calendar is open
- **WHEN** `Today` is tapped in the list
- **THEN** the calendar closes and Today shows today

#### Scenario: A project from the list
- **GIVEN** the calendar is open
- **WHEN** a project is tapped in the list
- **THEN** the project is on the surface and the calendar is closed

### Requirement: The preview of a day stands beside the months
On a large screen the preview of a day SHALL stand beside the months, with its buttons at the same place for every day; the summary on the water SHALL keep the day chosen on Today. Source: `docs/design-spec.md` 2.4.

#### Scenario: Looking at another day
- **GIVEN** the calendar is open on today
- **WHEN** another day of the month is tapped
- **THEN** the preview names that day, `Open day` has not moved, and the water still shows today

#### Scenario: Opening the day
- **WHEN** `Open day` is tapped
- **THEN** the calendar closes and Today shows that day

### Requirement: The week stands in two columns
On a large screen the week SHALL show Monday to Thursday in the left column and Friday to Sunday in the right one. Source: `docs/design-spec.md` 2.4.

#### Scenario: A week on a landscape iPad
- **GIVEN** a week whose days have up to three tasks
- **THEN** all seven days are in view without scrolling

### Requirement: The page of a habit uses the width
On a large screen the page of a habit SHALL show the year over the full width of the surface and, under it, the count of the month beside its days. Source: `docs/design-spec.md` 2.4.

#### Scenario: Opening a habit
- **WHEN** a habit is opened on a landscape iPad
- **THEN** its name stands in the line of Back, and the year and the whole month are in view without scrolling
