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
The list, the working surface, the landscape and the bottom bar SHALL keep their place and size on every route and with any content. The glass of the list and of the surface SHALL go on behind the bottom bar; it is not dragged. Source: `docs/design-spec.md` 2.4.

#### Scenario: Another route
- **WHEN** Today, a project, Spheres, Menu and Notes are opened one after another
- **THEN** the three parts stand at the same place and the landscape does not change

#### Scenario: The shelf
- **WHEN** a list longer than the window is scrolled in portrait
- **THEN** the shelf of projects stays on the foot of the surface and nothing scrolls under it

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
On a large screen the next step SHALL stand first in the working column of a project, above its tasks and beside the vision. Source: `docs/design-spec.md` 2.4.

#### Scenario: A pinned note
- **GIVEN** a project with a vision, a pinned note and a next step
- **WHEN** it is opened on a landscape iPad
- **THEN** the next step, the vision and the pinned note are in view without scrolling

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

### Requirement: The week stands in two columns
On a large screen the week SHALL show Monday to Thursday in the left column and Friday to Sunday in the right one. Source: `docs/design-spec.md` 2.4.

#### Scenario: A week on a landscape iPad
- **GIVEN** a week whose days have up to three tasks
- **THEN** all seven days are in view without scrolling

### Requirement: The habits of the day stand beside the chosen habit
Outside Timeline on a large screen the tab `Habits` of Today SHALL show the habits of the day beside the chosen habit with its year, month and week. A tap on a row SHALL choose it and stay on Today; the first habit SHALL be chosen when the tab opens. Source: `docs/design-spec.md` 2.4.

#### Scenario: Choosing a habit
- **GIVEN** today has two habits
- **WHEN** the tab `Habits` is opened and the second habit is tapped
- **THEN** the first habit is shown beside the list, then the second one, and Today stays open

#### Scenario: A day without habits
- **GIVEN** a day without scheduled habits
- **WHEN** the tab `Habits` is chosen
- **THEN** the list says `No habits scheduled for this day.` and no habit is shown beside it

### Requirement: A habit of All leads to the tab Habits
Outside Timeline on a large screen a tap on a habit under `All` SHALL open the tab `Habits` with that habit chosen. Source: `docs/design-spec.md` 2.4.

#### Scenario: A habit beside the tasks
- **WHEN** a habit is tapped under `All`
- **THEN** the tab `Habits` is chosen and the habit is shown beside the list

### Requirement: All habits stand beside the chosen habit
On a large screen All habits SHALL show the list beside the chosen habit. A habit opened from another screen SHALL open All habits with that habit chosen. Source: `docs/design-spec.md` 2.4.

#### Scenario: Choosing in the list
- **WHEN** All habits is opened and a habit is tapped
- **THEN** the first habit of the list is shown beside it, then the tapped one

#### Scenario: From search
- **WHEN** a habit is opened from search
- **THEN** All habits is shown with that habit chosen

### Requirement: The open project is in view in the list
In landscape Today SHALL stay in place while the projects scroll. The list and the shelf SHALL bring the open project into view. Source: `docs/design-spec.md` 2.4.

#### Scenario: Many projects
- **GIVEN** more projects than fit the list
- **WHEN** the last of them is opened from Projects
- **THEN** its card is marked and in view, and Today has not moved

#### Scenario: The end of the list
- **WHEN** the list is scrolled to its end
- **THEN** the last card is shown without a fading edge

### Requirement: A project is one page
On a large screen a project SHALL show its tasks, history, vision, pinned note, habits and links on one page without tabs. A narrower window SHALL show the tabs of the phone. Source: `docs/design-spec.md` 2.4.

#### Scenario: Everything at hand
- **GIVEN** a project with a note in its history and a link
- **WHEN** it is opened on a landscape iPad
- **THEN** the page holds the history and the links, and there are no tabs

#### Scenario: A narrower window
- **GIVEN** a project is open on a large screen
- **WHEN** the window becomes narrower than 744 px
- **THEN** the same project shows the tabs `Project`, `History` and `Links`

#### Scenario: A frozen project
- **WHEN** a frozen project is opened
- **THEN** its cover with the status `Frozen` stands first

### Requirement: The head tells the deadline
On a large screen the head of a project in progress SHALL show its deadline under the name and offer `View cover` when it has a photo. Source: `docs/design-spec.md` 2.4.

#### Scenario: A deadline and a photo
- **GIVEN** a project with a photo and a deadline
- **WHEN** `View cover` is tapped under its name
- **THEN** the photo opens, and the deadline is shown beside that action

### Requirement: A long list of tasks opens in place
On a large screen a project SHALL show the first five open tasks, in a tall portrait window seven, and open the rest in place. Source: `docs/design-spec.md` 2.4.

#### Scenario: Ten open tasks
- **GIVEN** a project with ten open tasks besides its next step on a landscape iPad
- **THEN** five are shown, the heading counts ten, and `Show 5 more` opens the rest

#### Scenario: A new task in a folded list
- **WHEN** a task is added while the list is folded
- **THEN** the list opens and the new task is in view

### Requirement: Finished tasks make room
On a large screen a task finished in a project SHALL leave the open tasks for a line `✓ N done` under them, open by default (or closed when `Fold finished tasks` is on in Settings), from which it can be returned. Source: `docs/design-spec.md` 2.4.

#### Scenario: Three finished tasks
- **GIVEN** a project that shows five of its ten open tasks
- **WHEN** three of them are finished
- **THEN** five open tasks are shown, `Show 2 more`, and `✓ 3 done` open by default

#### Scenario: Returning a task
- **GIVEN** the line of finished tasks is open and its rows are in view
- **WHEN** the check of a finished task is tapped
- **THEN** the task stands among the open tasks again

#### Scenario: Keeping finished tasks folded from Settings
- **GIVEN** `Fold finished tasks` is switched on in Settings
- **WHEN** a project with finished tasks is opened on a large screen
- **THEN** `✓ N done` starts closed and opens on tap

### Requirement: The next step is chosen from a menu
On a large screen a project SHALL offer its open tasks as the next step, and a way to clear it, in a menu beside its heading. Source: `docs/design-spec.md` 2.4.

#### Scenario: Another next step
- **WHEN** `Change` is tapped and another task is chosen
- **THEN** that task is the next step and the earlier one stands among the tasks

#### Scenario: A finished next step
- **WHEN** the next step is finished while other tasks are open
- **THEN** no task takes its place by itself and `Choose the next step` is offered

### Requirement: The pinned note is told once
On a large screen the history of a project SHALL name the pinned note and lead to its card instead of repeating its text. `Notes only` SHALL show the full text. Source: `docs/design-spec.md` 2.4.

#### Scenario: In the history
- **GIVEN** a project with a pinned note
- **THEN** its day in the history shows `Pinned note`, and a tap brings its card into view

#### Scenario: Notes only
- **WHEN** `Notes only` is chosen
- **THEN** the history shows the text of the pinned note

### Requirement: Links into the history stay on the page
On a large screen `Open in history` of a note and of a finished stage SHALL scroll to their entry on the same page and mark it for a moment. With Reduce Motion the entry is shown without the mark. Source: `docs/design-spec.md` 2.4.

#### Scenario: From the pinned note
- **GIVEN** `Notes only` is chosen or not
- **WHEN** `Open in history ›` is tapped
- **THEN** the entry of that note is in view

#### Scenario: From a stage
- **WHEN** `Open in history ›` is tapped in the form of a finished stage
- **THEN** the day it was reached is in view

### Requirement: Tasks stand beside habits
On a large screen the tab `All` in Parts of the day SHALL show the tasks beside the habits and the day notes. The tab `Tasks` SHALL give the tasks the full width. Source: `docs/design-spec.md` 2.4.

#### Scenario: All
- **GIVEN** today has tasks, habits and a note
- **WHEN** Today is opened in landscape or in portrait
- **THEN** the habits stand beside the first task and the note under the habits

#### Scenario: Tasks
- **WHEN** the tab `Tasks` is chosen
- **THEN** the tasks take the width of the surface and no habit is shown

### Requirement: Finished tasks of a day fold into one line
On a large screen the finished tasks of all parts of the day SHALL stand under one line with their number and time, open by default, from which a task can be returned or folded. Settings SHALL offer `Fold finished tasks` to keep today's finished tasks closed by default; on a past day the line stays open. Source: `docs/design-spec.md` 2.4.

#### Scenario: Two finished tasks
- **GIVEN** today by parts of the day, a task of the morning with 40 min and one of the day with 25 min
- **WHEN** both are finished
- **THEN** one line shows `2 done` and `1h 5m`, open by default

#### Scenario: Returning a task
- **WHEN** the check of the morning task under `✓ N done` is tapped
- **THEN** the task stands in the morning again

#### Scenario: A past day
- **WHEN** yesterday is opened
- **THEN** its finished tasks are shown without a tap, also when `Fold finished tasks` is on

#### Scenario: Keeping finished tasks folded from Settings
- **GIVEN** `Fold finished tasks` is switched on in Settings
- **WHEN** Today is opened on a large screen
- **THEN** today's `✓ N done` line starts closed and opens on tap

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

### Requirement: Spheres shows its summary beside the list
On a large screen `Light & balance` SHALL stand larger and above the two-column list of spheres, always in view and without a handle. Source: `docs/design-spec.md` 2.4.

#### Scenario: Opening Spheres
- **WHEN** Spheres is opened in landscape or in portrait
- **THEN** `Light & balance` stands above the two-column list of spheres and there is no handle

#### Scenario: Choosing a star
- **WHEN** the star of a sphere is tapped
- **THEN** its details open above the list and return to all stars when cleared

### Requirement: A sphere shows the days of the week
On a large screen a row of the list of spheres SHALL show the full name with the seven days of the shown week directly under it (active, without activity, still to come) and omit the personal context line. For a month the row SHALL show no days. Source: `docs/design-spec.md` 2.4.

#### Scenario: On a Wednesday
- **GIVEN** it is Wednesday 14:00 in Finland and a sphere was active on Monday
- **THEN** its row marks Monday as active, Tuesday and Wednesday as quiet, and the other four as still to come, directly below the full sphere name with no context line

#### Scenario: A month
- **WHEN** the period is switched to its month
- **THEN** the rows show no days of the week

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

### Requirement: The open stages keep the head in place
On a large screen the list of the stages SHALL open at the top of the right column and SHALL NOT move the name of the project or the left column. Source: `docs/design-spec.md` 2.4.

#### Scenario: Open and closed
- **GIVEN** a project with stages on a landscape iPad
- **WHEN** the row of the stages is tapped
- **THEN** the list stands under the head in the right column, and `Tasks` stays at its place

### Requirement: Project cards in the list show an unveiled picture at the left
On a large screen in landscape, each project card in the list SHALL show its photo or built-in drawing nearly square at the left with its adaptive icon over it and no dark veil, and its two-line title and caption beside it on the glass, sharing the free height of the list. In portrait the shelf SHALL keep its compact card size. Source: `docs/design-spec.md` 2.4.

#### Scenario: Landscape list and portrait shelf
- **GIVEN** active projects with photo covers and long titles
- **WHEN** viewed in landscape and then rotated to portrait
- **THEN** landscape cards show the unveiled photo on the left with adaptive icon and two-line title sharing the sidebar height, and portrait shelf cards keep their compact size
