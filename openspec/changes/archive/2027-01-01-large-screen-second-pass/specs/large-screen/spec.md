# Spec Delta

## MODIFIED Requirements

### Requirement: The list tells what is next
Today SHALL show the number of open tasks of today and the first of them. A project SHALL show its next step, or what is missing for one; a deadline that has passed or is at most seven days away takes that place. Source: `docs/design-spec.md` 2.4.

#### Scenario: Open tasks
- **GIVEN** today has two open tasks, the first by the parts of the day is `Water seedlings`
- **THEN** Today shows `2 left · Water seedlings`

#### Scenario: Nothing left
- **WHEN** the last open task of today is done
- **THEN** Today shows `All done`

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

### Requirement: The next step stays in view
On a large screen the next step SHALL stand first in the working column of a project, above its tasks and beside the vision. Source: `docs/design-spec.md` 2.4.

#### Scenario: A pinned note
- **GIVEN** a project with a vision, a pinned note and a next step
- **WHEN** it is opened on a landscape iPad
- **THEN** the next step, the vision and the pinned note are in view without scrolling

## ADDED Requirements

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
- **THEN** its cover and the card of its status with `Resume` stand first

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
On a large screen a task finished in a project SHALL leave the open tasks for a line that counts the tasks finished today, and SHALL be returned from it. Source: `docs/design-spec.md` 2.4.

#### Scenario: Three finished tasks
- **GIVEN** a project that shows five of its ten open tasks
- **WHEN** three of them are finished
- **THEN** five open tasks are shown, `Show 2 more` and `✓ 3 done`

#### Scenario: Returning a task
- **GIVEN** the line of finished tasks is open and its rows are in view
- **WHEN** the check of a finished task is tapped
- **THEN** the task stands among the open tasks again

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
On a large screen `Open in history` and a reached stage SHALL scroll to their entry on the same page and mark it for a moment. With Reduce Motion the entry is shown without the mark. Source: `docs/design-spec.md` 2.4.

#### Scenario: From the pinned note
- **GIVEN** `Notes only` is chosen or not
- **WHEN** `Open in history ›` is tapped
- **THEN** the entry of that note is in view

#### Scenario: From a stage
- **WHEN** a reached stage is tapped on the path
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
On a large screen the finished tasks of all parts of the day SHALL fold into one line with their number and time, from which a task can be returned. On a past day the line is open. Source: `docs/design-spec.md` 2.4.

#### Scenario: Two finished tasks
- **GIVEN** today by parts of the day, a task of the morning with 40 min and one of the day with 25 min
- **WHEN** both are finished
- **THEN** one line shows `2 done` and `1h 5m`

#### Scenario: Returning a task
- **WHEN** the line is opened and the check of the morning task is tapped
- **THEN** the task stands in the morning again

#### Scenario: A past day
- **WHEN** yesterday is opened
- **THEN** its finished tasks are shown without a tap

### Requirement: Projects are rows with their progress
On a large screen the projects in focus and in progress SHALL be rows with the line of the project, its stages and its last active day. Source: `docs/design-spec.md` 2.4.

#### Scenario: Stages and activity
- **GIVEN** a project with one of four stages reached and a task finished today
- **THEN** its row shows `1 / 4` and `Today`

#### Scenario: Without stages
- **GIVEN** a project without stages
- **THEN** its row shows a dash in place of the stages

### Requirement: Spheres shows its summary beside the list
On a large screen `Light & balance` SHALL stand beside the list of spheres, always in view and without a handle. Source: `docs/design-spec.md` 2.4.

#### Scenario: Opening Spheres
- **WHEN** Spheres is opened in landscape or in portrait
- **THEN** the list and the constellation are in view and there is no handle

#### Scenario: Choosing a star
- **WHEN** the star of a sphere is tapped
- **THEN** its details open beside the list, and the list keeps its place

### Requirement: A sphere shows the days of the week
On a large screen a row of the list of spheres SHALL show the seven days of the shown week: active, without activity, still to come. For a month the row SHALL show no days. Source: `docs/design-spec.md` 2.4.

#### Scenario: On a Wednesday
- **GIVEN** it is Wednesday 14:00 in Finland and a sphere was active on Monday
- **THEN** its row marks Monday as active, Tuesday and Wednesday as quiet, and the other four as still to come

#### Scenario: A month
- **WHEN** the period is switched to its month
- **THEN** the rows show no days of the week
