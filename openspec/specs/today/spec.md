# today Specification

## Purpose

The tasks of a day on Today: when each of them stands, which part of the day it belongs to and where Timeline shows it.

## Requirements

### Requirement: A task may have a time
The task sheet SHALL offer a time as the fifth segment of `Part of day`, after `Any time`; a tap on it opens the time picker of the phone. Source: `docs/design-reference.md`, Task sheet.

#### Scenario: Setting a time
- **GIVEN** a task of today in `Evening`
- **WHEN** the time 14:30 is chosen and the sheet is saved
- **THEN** the task has the time 14:30, and the reopened sheet shows `14:30` as the chosen segment under the heading `Day · 14:30`

#### Scenario: Cancelling
- **WHEN** a time is chosen and the sheet is closed with `Cancel`
- **THEN** the task has no time

### Requirement: The time chooses the part of the day
A task with a time SHALL belong to the part of the day of that time: Morning until 12:00, Day until 18:00, then Evening until the day ends at 04:00 in Finland. Source: `docs/design-spec.md` 3.1.

#### Scenario: Borders of the parts
- **WHEN** tasks get the times 11:59, 12:00, 17:59 and 18:00
- **THEN** they stand in `Morning`, `Day`, `Day` and `Evening`

#### Scenario: After midnight
- **WHEN** a task gets the time 01:00
- **THEN** it stands in `Evening` of its date, because a new day starts at 04:00 in Finland

### Requirement: Choosing a part clears the time
Choosing `Morning`, `Day`, `Evening` or `Any time` for a task with a time SHALL clear the time and set that part, in the sheet and by dragging the task to another part on Today. Source: `docs/design-spec.md` 3.2.

#### Scenario: Another segment
- **GIVEN** a task at 14:30
- **WHEN** `Evening` is chosen and the sheet is saved
- **THEN** the task stands in `Evening` and has no time

#### Scenario: Dragging to another part
- **GIVEN** a task at 14:30 in `Day`
- **WHEN** it is dropped in `Morning`
- **THEN** it has no time

#### Scenario: Dragging within the same part
- **GIVEN** a task at 14:30 in `Day`
- **WHEN** it is dropped at another place of `Day`
- **THEN** it keeps the time 14:30

### Requirement: A time needs a date
A task without a date SHALL have no time. Source: `docs/design-reference.md`, Task sheet.

#### Scenario: A time on an undated task
- **GIVEN** a task without a date
- **WHEN** a time is chosen in the sheet
- **THEN** the date becomes today

#### Scenario: Removing the date
- **GIVEN** a task at 14:30
- **WHEN** it is moved to Inbox or its date is removed
- **THEN** it has no time and keeps its part of the day

### Requirement: Carry-over drops the time
An unfinished task carried over to a new day SHALL keep its part of the day and lose its time. Source: `docs/tech-spec.md` 3.3, auto-carry-over.

#### Scenario: A missed appointment
- **GIVEN** an open task of yesterday at 14:30
- **WHEN** the application is opened after 04:00 in Finland
- **THEN** the task stands today in `Day` without a time

### Requirement: A series keeps its time
A repeating task SHALL have its time on every occurrence, and a changed time SHALL ask `Only this time` or `This and future`, as the other fields do. Source: `docs/design-spec.md` 3.2, Repeats.

#### Scenario: Only this time
- **GIVEN** a weekly task at 10:00
- **WHEN** one occurrence is moved to 11:00 with `Only this time`
- **THEN** that day has a task at 11:00 and the later occurrences stay at 10:00

#### Scenario: This and future
- **GIVEN** a weekly task at 10:00 with past occurrences
- **WHEN** the time becomes 11:00 with `This and future`
- **THEN** this and the later occurrences are at 11:00 and the past ones stay at 10:00

### Requirement: Timeline orders appointments by time
Timeline SHALL show an open task with a time on the thread with its time, in its part of the day, by time and ahead of the open rows without one. Source: `docs/design-reference.md`, Today, Timeline.

#### Scenario: Two appointments and a task
- **GIVEN** it is 09:00 and open tasks of `Day` are one without a time, one at 16:00 and one at 14:30
- **WHEN** Timeline is opened
- **THEN** under `Day` they stand in the order 14:30, 16:00, without a time

#### Scenario: Completed
- **WHEN** a task at 14:30 was completed at 15:10
- **THEN** it stands above `Now` at 15:10

### Requirement: A passed time stays ahead until done
On today, an open task whose time has passed SHALL stay below `Now` with its time. Source: `docs/design-spec.md` 3.1, Below "Now".

#### Scenario: An appointment not marked
- **GIVEN** it is 15:00 in Finland and an open task has the time 14:30
- **WHEN** Timeline is opened
- **THEN** the task stands below `Now` with the time 14:30

### Requirement: Timeline opens with the next appointment
On today, Timeline SHALL open with `Now` and, where the screen has room for both, the next appointment in view. Source: `docs/design-reference.md`, Today, Timeline.

#### Scenario: Opening in the middle of a day
- **GIVEN** it is 13:00 in Finland, rows stand above `Now` and an open task has the time 14:30
- **WHEN** Timeline is opened
- **THEN** `Now` and the task at 14:30 are both visible

### Requirement: The row names the time
The caption of a task with a time SHALL name the time in the place of the part of the day, in every grouping. Source: `docs/design-reference.md`, Today, Caption.

#### Scenario: Parts of the day
- **GIVEN** a task of the sphere `Home` at 14:30
- **WHEN** Today is grouped by parts of the day
- **THEN** its caption reads `Home · 14:30`

### Requirement: The title of an existing entry switches its kind
The sheet of an existing task, habit, day note or idea SHALL offer `Task`, `Habit`, `Note` and `Idea` in its title and open the form of the chosen kind in place, filled in with what both kinds have. Source: `docs/design-reference.md`, Task sheet.

#### Scenario: A new entry
- **WHEN** the editor of a new note is opened
- **THEN** its title has no switch

#### Scenario: Another kind
- **GIVEN** the sheet of a saved task with a note
- **WHEN** `Note` is chosen in the title
- **THEN** the note editor holds the title on the first line and the note below it

#### Scenario: A weekly task
- **GIVEN** a task that repeats every Monday and Thursday
- **WHEN** it is turned into a habit
- **THEN** the habit has the days Monday and Thursday

#### Scenario: A note becomes an idea
- **GIVEN** the editor of a saved day note
- **WHEN** `Idea` is chosen in the title and `Save` is tapped
- **THEN** the text is an idea of today and the note is gone from its day

#### Scenario: The timer runs
- **GIVEN** a task with a running timer
- **WHEN** the switch is opened
- **THEN** the other kinds cannot be chosen

### Requirement: Nothing changes before Save
Choosing another kind SHALL NOT change any record until `Save`. Source: `docs/design-spec.md` 3.2.

#### Scenario: Cancelling
- **GIVEN** the sheet of a task with `Note` chosen
- **WHEN** `Cancel` is tapped
- **THEN** the task is as it was and there is no note

#### Scenario: Back to the first kind
- **GIVEN** the sheet of a task with `Habit` chosen
- **WHEN** `Task` is chosen
- **THEN** the form of the task is shown with its note

### Requirement: The new entry starts today
`Save` SHALL make the new entry on today, a day that starts at 04:00 in Finland, and take the old one off its list. Source: `docs/design-spec.md` 3.2.

#### Scenario: A habit becomes a task
- **WHEN** a habit is turned into a task
- **THEN** the task stands on today, and the habit is in the archive with its marks

#### Scenario: A note becomes a task
- **WHEN** a day note is turned into a task
- **THEN** the task stands on today and the note is gone from its day

### Requirement: The past stays
Records of past days SHALL keep their time and marks. Source: `docs/tech-spec.md` 3.3.

#### Scenario: A task with spent time
- **GIVEN** an open task with spent time
- **WHEN** it is turned into a habit
- **THEN** it leaves the lists and its minutes stay in the totals

#### Scenario: A repeating task
- **GIVEN** a repeating task without a mark or time today
- **WHEN** it is turned into another kind
- **THEN** it ends the day before and its earlier days are unchanged

#### Scenario: A completed task
- **WHEN** a completed task is turned into another kind
- **THEN** it stays completed on its day

### Requirement: Text that a habit cannot keep is announced
The habit form SHALL warn before `Save` when the entry has more text than a name. Source: `docs/design-reference.md`, Task sheet.

#### Scenario: A task with a note
- **WHEN** `Habit` is chosen for a task with a note
- **THEN** the form says that the rest of the text will not be kept

### Requirement: Turning an entry is one step
Both records SHALL be written together or not at all, and `Undo` SHALL bring the old entry back and remove the new one. Source: `docs/tech-spec.md` 3.3.

#### Scenario: Undo
- **GIVEN** a task just turned into a note
- **WHEN** `Undo` is tapped
- **THEN** the task is back and the note is gone

#### Scenario: Changed on another device
- **GIVEN** a task that was changed on another device after its sheet was opened
- **WHEN** it is turned into a habit
- **THEN** nothing is written and the newer version is shown

### Requirement: Inbox at the end of the day
Today SHALL end the list of the day with `From Inbox ›` above the day notes, in every grouping, while Inbox has a task. A tap SHALL open Inbox. Source: `docs/design-spec.md` 2.1.

#### Scenario: Inbox has a task
- **GIVEN** a task without a date and a project
- **WHEN** Today is opened in any grouping
- **THEN** `From Inbox ›` stands after the last row and opens Inbox

#### Scenario: Inbox is empty
- **GIVEN** no task waits in Inbox
- **WHEN** Today is opened
- **THEN** there is no `From Inbox ›`

#### Scenario: A filter without tasks
- **GIVEN** the filter `Habits` or `Notes`
- **WHEN** the day is shown
- **THEN** there is no `From Inbox ›`

### Requirement: Upcoming subscription renewals surface gently on Today
Today SHALL display a quiet reminder row for any active or trial subscription whose renewal date falls within its configured reminder lead days (default 3 days) from the shown day, or is overdue on today (with days starting at 04:00 in Finland). Tapping the row SHALL open the subscription sheet. Source: `docs/product-spec.md` 3.1, `docs/design-spec.md` 6.2.

#### Scenario: Renewal within reminder window
- **GIVEN** an active subscription `Cloud storage` renewing 2 days after today with a 3-day reminder window
- **WHEN** Today is opened
- **THEN** a quiet reminder row for `Cloud storage` appears and tapping it opens the subscription edit sheet

#### Scenario: Renewal outside reminder window or paused
- **GIVEN** an active subscription renewing 10 days after today with a 3-day reminder window and a paused subscription renewing tomorrow
- **WHEN** Today is opened
- **THEN** neither subscription appears on Today

### Requirement: Timers sync across devices
Active and paused task and habit timers SHALL be stored on the server and reflected across every signed-in browser or device, preserving parallel timers, running stretches, and last-touched panel focus. Source: `docs/design-spec.md` 3.2; `docs/tech-spec.md` 3.2, 4.

#### Scenario: Starting on one device and opening another
- **GIVEN** a task timer is started on a desktop browser
- **WHEN** the owner opens the application on a phone
- **THEN** the floating timer panel shows the running timer and its elapsed time, and pausing or stopping it on the phone updates the desktop view on its next sync

#### Scenario: Parallel timers across devices
- **GIVEN** two task timers are started simultaneously
- **WHEN** another device loads the application
- **THEN** both timers remain active in the `Timers` list and the last-touched timer is shown on the floating panel

### Requirement: Stopping a timer records time once
Stopping or completing a timer SHALL remove the server timer and log its elapsed minutes atomically so that two devices stopping the same timer record the duration at most once. Source: `docs/tech-spec.md` 3.2, 4.

#### Scenario: Concurrent or stale stop from a second device
- **GIVEN** a task timer is visible on two devices
- **WHEN** the first device stops and saves the timer and the second device later sends a stop for the same timer
- **THEN** the task's logged minutes increase once and the second device clears the timer without double-counting

### Requirement: Completing a task stops its timer
Marking a task done via its row checkbox SHALL stop and log any active or paused timer belonging to that task (or, for a repeating task, to that occurrence's day). Source: `docs/design-spec.md` 3.2.

#### Scenario: Checking off a timed task on Today
- **GIVEN** a task has a running or paused timer with elapsed time
- **WHEN** the task's row checkbox is tapped to mark it done
- **THEN** the task is marked done, its timer is removed from the floating panel, and its elapsed minutes are recorded

#### Scenario: Completing an earlier occurrence of a repeating task
- **GIVEN** a repeating task has a timer running for today (the day starting at 04:00 in Finland)
- **WHEN** yesterday's occurrence of that repeating task is marked done
- **THEN** today's running timer continues uninterrupted

### Requirement: Local timers migrate once to the server
Pre-existing device-local timers in `lifeapp.timer` SHALL be imported to the server once on initial load if not already present, and the local key SHALL be cleared afterward so stale browser storage never resurrects stopped timers. Source: `docs/tech-spec.md` 4.

#### Scenario: Upgrading with an active local timer
- **GIVEN** a browser holds a legacy timer in `localStorage` under `lifeapp.timer` and the server has no timer for that item
- **WHEN** the application loads
- **THEN** the timer is saved to the server, stays visible on the floating panel, and `lifeapp.timer` is removed from `localStorage`

#### Scenario: Local storage does not resurrect a stopped timer
- **GIVEN** a timer was migrated and later stopped on another device
- **WHEN** the original browser reloads
- **THEN** the stopped timer does not reappear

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

### Requirement: Settings gear on Today
Under docs/design-spec.md §2, Today SHALL show a Settings gear in its header and SHALL open the Settings sheet from it. The Menu gear SHALL stay.

#### Scenario: Open Settings from Today
- **WHEN** the owner taps the Settings gear on Today
- **THEN** the Settings sheet opens over Today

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

### Requirement: Tabs choose what the day shows
Today SHALL offer `All`, `Tasks`, `Habits` and `Notes` in the row under the panel handle, in every grouping. One tap SHALL show only that part of the day. Source: `docs/design-spec.md` 3.1.

#### Scenario: Only habits
- **GIVEN** a day with tasks, habits and notes in any grouping
- **WHEN** `Habits` is tapped
- **THEN** the list shows the habits of that day and neither tasks nor notes

#### Scenario: Timeline
- **GIVEN** Timeline of today
- **WHEN** `Tasks` is tapped
- **THEN** only tasks stand on the thread and `Now` stays on it

#### Scenario: Back from another screen
- **GIVEN** the tab `Habits`
- **WHEN** another screen is opened and `Back` is tapped
- **THEN** Today shows the habits again

### Requirement: The groupings are a menu beside the first heading
The name of the current grouping SHALL stand on the line of the first heading, and open a menu with the icon and the name of all five. In Timeline it SHALL stay in view under the tabs while the list scrolls, and no row SHALL show behind it. Source: `docs/design-spec.md` 3.1.

#### Scenario: Another grouping
- **WHEN** the menu is opened and `By projects` is chosen
- **THEN** the day is grouped by projects and the button names it beside the first heading

#### Scenario: Scrolling Timeline
- **GIVEN** Timeline with more rows than the screen holds
- **WHEN** the list is scrolled to any place
- **THEN** the button stands where it stood, and the rows dissolve before they reach it

#### Scenario: A day without rows
- **GIVEN** a day without tasks and habits
- **THEN** the button is still there

#### Scenario: Only notes
- **GIVEN** a grouping other than Timeline
- **WHEN** `Notes` is tapped
- **THEN** there is no button, because nothing is grouped

### Requirement: The tab Habits leads to all habits
Under `Habits` the list SHALL end with `All habits ›` and `+ Habit`. Source: `docs/design-spec.md` 3.1.

#### Scenario: A new habit
- **WHEN** `+ Habit` is tapped
- **THEN** the form of a new habit opens over Today

### Requirement: A day without rows speaks about the chosen tab
The text of a day without rows SHALL name what the chosen tab shows and offer a task only under `All` and `Tasks`. Source: `docs/design-reference.md`, Today, Labels.

#### Scenario: No habits on the day
- **GIVEN** a day without scheduled habits
- **WHEN** `Habits` is chosen
- **THEN** the list says `No habits scheduled for this day.` and offers no task

### Requirement: Timed habits continue past their goal
A timed habit with an “At least” target SHALL count as complete at the target, keep its timer running and save the full active duration exactly once on stop. Source: docs/design-spec.md §3.2, docs/tech-spec.md §4.

#### Scenario: Goal reached on two devices
- **GIVEN** four minutes recorded toward ten on the day starting at 04:00 in Finland
- **WHEN** two devices observe six active minutes
- **THEN** the mark reaches ten once and the timer remains available
- **AND** stopping after eleven active minutes leaves fifteen recorded, excluding pauses

### Requirement: Day totals include timed habit progress
Today SHALL count the full recorded time of “At least” habits once in the day total and show it in the sphere and item breakdowns. Source: docs/design-spec.md §3.2.

#### Scenario: Extra minutes count
- **WHEN** a ten-minute habit has fifteen minutes recorded on the day starting at 04:00 in Finland
- **THEN** the day, its sphere and the habit row each include fifteen minutes

### Requirement: Day strip shows plan dots only on future days with open tasks
The day strip on Today SHALL show a plan dot only on future days (`date > today`, where a new day starts at 04:00 in Finland) that have at least one open, non-deleted, non-repeating task outside inactive projects. Past days and today SHALL show no plan dot. Source: `docs/design-spec.md` 3.3.

#### Scenario: Future day with an open task
- **GIVEN** it is 10:00 in Finland on 2027-01-02 and an open non-repeating task is scheduled for 2027-01-03
- **WHEN** Today is opened
- **THEN** the day strip shows a plan dot under 2027-01-03

#### Scenario: Past day with done or open tasks
- **GIVEN** it is 10:00 in Finland on 2027-01-02 and tasks exist on 2027-01-01
- **WHEN** Today is opened
- **THEN** the day strip shows no plan dot under 2027-01-01

#### Scenario: Today with open or done tasks
- **GIVEN** it is 10:00 in Finland on 2027-01-02 and open and done tasks exist on 2027-01-02
- **WHEN** Today is opened
- **THEN** the day strip shows no plan dot under 2027-01-02

#### Scenario: Day boundary at 04:00 in Finland
- **GIVEN** an open non-repeating task is scheduled for 2027-01-02
- **WHEN** the time in Finland crosses from 03:59 to 04:00 on 2027-01-02
- **THEN** 2027-01-02 has a plan dot at 03:59 (still a future day) and has no plan dot at 04:00 (now today)

#### Scenario: Excluded tasks on a future day
- **GIVEN** it is 10:00 in Finland on 2027-01-02 and 2027-01-03 has only repeating, done, cancelled, deleted, or inactive-project tasks
- **WHEN** Today is opened
- **THEN** the day strip shows no plan dot under 2027-01-03
