# Design Specification — Ursa Life

> **About this document**
> Specification of **how** Ursa Life behaves: visual direction, screens, states, flows, interactions, and voice.
> - **Layout and appearance of every screen:** [design-reference.md](design-reference.md), the approved design and the target of all design work. **Where this document disagrees with it, the reference wins.**
> - Product scope, principles, and module map: [product-spec.md](product-spec.md).
> - Tokens, surface rules, shared components, and icons: [design-system.md](design-system.md).
> - Retired concepts (legacy Themes A–C, Night Glass, Classic Celestial Atlas 2026, standalone Diary, prototype notes): [archive/retired-specs.md](archive/retired-specs.md).

## 1. Feel and principles

- **Feel on opening:** airy, calm, minimalist, harmonious.
- **Visual direction (Wave 1, 2026-12-21):** two paired active themes switched in Settings:
  - **Frosted Light** ("Quiet Air", default) — light northern mist glass with Window Light, Pearl Edge, and slow moving light that can be switched off per device.
  - **Celestial Atlas** — opaque matte ink-navy editorial chart paper, quiet slate hairlines, warm brass accents, patinated sage completion accents, variable `Literata` display serif titles and tabular numerals, and zero `backdrop-blur`.
  - Stored legacy theme values (A–D) resolve to **Frosted Light**. Daytime appearances are planned for a later wave.
- **Unwanted:** visual noise, nested card-in-card borders ("Russian-doll" framing), sub-tasks (they hide part of the work), a complex priority system, and stressful gamified percentages or red guilt indicators.
- **Surfaces:** **Frosted Light** uses layered northern mist glass over subtle sky artwork; **Celestial Atlas** uses opaque matte ink-navy chart paper over navy sky artwork. All typography, spacing, surfaces, and blur budgets come strictly from [design-system.md](design-system.md).

## 2. Screen map

- **Bottom bar (4 tabs):** **Today**, **Projects**, **Spheres**, **Menu** as text labels, all visible at once; the active one is brighter and underlined.
- **Core + Light Modules architecture:**
  - The three primary tabs form one coherent horizon family: **Today** (daily execution and pulse) → **Projects** (goals and trajectory) → **Spheres** (life balance and perspective).
  - **Menu** houses live utilities (**Habits**, **Inbox**, **Idea catcher**, **Notes**, **Shopping**, **Subscriptions**) plus planned specialized life modules (`Events & Trips`, `Medicine`, `Pets`, `Breathing`). Modules store their own domain data in Menu without duplicating the task/habit engine, surfacing gently on Today only when relevant on that day.
- **Top bar of Today:** the day title with the date line, the Settings gear, then the day strip; the tabs sit under the panel handle (§3.1). Settings opens from the gear in the Today header and from the gear in the Menu header (owner, 30 Dec).
- **Global Search:** a quiet search button in the header of Menu opens one field over tasks, habits, projects, ideas, project notes and day notes; the other parts of Menu join it when they are built.
  - Every word must be found, in any order, in the name or in the text; case and accents do not matter. Search begins with two letters. Undated and completed tasks and archived habits are found too, cancelled and deleted ones are not.
  - Results stand by section, current entries before completed ones. A task and a day note open their sheet over the results, an idea its window; a habit and a project open their page, a project note opens `History` of its project. `Back` returns to the same results. Look: [Search](design-reference.md#search).
- **Project:** three tabs (`Project`, `History`, `Links`), with a `Notes only` filter inside `History`. A "lifetime" mode is deferred.
- **Large screens** (iPad, desktop browser): a layout of their own in Frosted Light, see [Large screens](#24-large-screens). In Celestial Atlas a centered phone-width column floats over the full-viewport sky.

### 2.1 Inbox

- **Inbox:** open tasks without a project that have no date or no sphere. **Someday** is not a separate view: a task without a date waits in Inbox, or in its project when it has one. Opening and closing Inbox never changes the list.
- Non-actionable sparks (future project ideas, gift ideas, places to try) belong in the [Idea catcher](#63-idea-catcher) rather than Inbox, keeping Inbox strictly actionable.
- Adding a project moves a task out of Inbox. A task with a date but without a sphere stays in Inbox with the label of its day and is also shown on that day.
- Tasks are grouped by the day of capture: `Added <day>` for today, `Earlier` for the rest, newest first; there is no sorting. A tap on a row opens `+ Today`, `✓ Done` and `Edit`; `+ Today` is off for a repeating task and for one that is already on today. The footer names the last action, with `Undo` after `✓ Done`. The sheet has no field for adding. On Today it is opened with `From Inbox ›` at the end of the list, which has no counter and is absent while Inbox is empty. Look and states: [Inbox](design-reference.md#inbox).
- `Edit` opens the task sheet over Inbox; saving, cancelling and deleting return to Inbox.
- The file-import confirmation button reads "Upload", not "Merge".

### 2.2 Quick entry

- **On Today:** new tasks and notes come from `+`; the headings of the parts of the day have no buttons of their own. A task of a project is added with `+ Add task` on that project, which chooses the project and its spheres. A habit is added from Habits, from a sphere or from a project.
- **Quick add:** the round button at the right end of the bottom bar opens a small centered window (not a bottom sheet; owner, 2 January 2027) with one input field and four places in a row; a tap on a place saves the text there. `Today` makes a task of today, or of the later day that Today shows, and then carries its date; `Inbox` a task without a date; `Note` a note of today; `Idea` an idea in the Idea catcher. The places keep their order, and the main one follows the screen: `Today` on Today, `Idea` in the Idea catcher, `Inbox` elsewhere. With two or more non-empty lines a `One per line` switch appears (off by default): off, the first line is the title and the rest goes under it; on, every line becomes a task or an idea of its own, and a note keeps all lines together. After saving, the screen stays where it was; closing without saving keeps the text for the next opening; a text whose saving failed is not made twice when it is saved again. Look and states: [Quick add](design-reference.md#quick-add).

### 2.3 First run

Offers the eight classic wheel-of-life spheres as tap-to-pick chips with nothing preselected, an inline `Add your own…` input, and `Skip for now`.

Look, labels and the screen after skipping: [First run](design-reference.md#first-run).

### 2.4 Large screens

The same application and the same data on an iPad and in a desktop browser. The phone layout does not change. Sizes, colors and materials: [Large screens](design-reference.md#large-screens). Task: [#525](../../../issues/525).

Decided by the owner on 24 December ("Стоят на месте") and 30 December 2026 ("да, мне нравится", "Пока одна тема - фросте", "Ок, все подтверждаю", "Ручку убираем, остальное утверждаю"). Second pass: decided on 31 December 2026, given for the transfer on 1 January 2027 ("Проверяй, обновляй спеки и готовь к переносу"); the words of each decision stand in the [design reference](design-reference.md#decisions-after-the-approval). Task: [#844](../../../issues/844). Third pass, the header of Today and the height of the glass: decided on 1 January 2027, task [#859](../../../issues/859).

**Layout**

- **Landscape:** two columns, about 30 / 70. The left one is a constant list: Today, then the projects. The right one is the only working surface and shows what is chosen in the list: the day or a project. Every other screen of the application opens on the same surface.
- **Portrait:** one wide working surface, and on its foot a constant shelf of cards: Today first, then the projects.
- **Columns never change their width or place**; only the content of the surface changes.
- The list and the surface have one height on every screen and with any content; their glass goes on behind the bottom bar. It has no handle there and is not dragged (owner, 1 January 2027).
- A narrow window returns to the phone-width column of 440 px. The large layout needs a window of 744 × 600 px, two columns need 1024 px in landscape.

**Today**

- Today in the list or on the shelf shows how many tasks are left and which one is next, `All done`, or that nothing is planned.
- The tabs and the menu of modes are those of the phone ([§3.1](#31-parts-of-the-day-and-view-modes)); the tabs stand together at the left (proposed).
- In Parts of the day `All` shows the tasks on the left and the habits with the day notes on the right; `Tasks` gives the tasks the full width. The other modes and `Notes` keep their phone content except for the habit selection below.
- Finished tasks of all parts stand under one line with their number and time, open by default; it folds and opens in place, and a finished task can be returned from there. Settings offers `Fold finished tasks` on a large screen to keep today's finished tasks closed by default; on a past day the line stays open (owner, 1 January 2027). This does not apply to the other modes.
- The current part of the day is marked softly.
- The day strip stays on Today.
- The summary of the day stands in the header, for the shown day: photo, mood, energy, facts and the time; the panel has no summary handle. The other screens do not show it (owner, 1 January 2027).
- A tap on the time opens its spheres and tasks under it. Every sphere has its name and minutes in text, so color is never the only sign. The contents follow the [summary of the phone](#35-pull-down-dashboards-and-sheets).
- The title of a task is shown whole.

**List and Projects**

- Projects in the list and on the shelf are cards with their unveiled picture at the left (with the adaptive icon over it) and their two-line title and caption beside it on the glass; in landscape they share the free height below Today, and in portrait the shelf keeps its compact size (owner, 1 January 2027). The line under a name is the next step, `Choose the next step`, or `Add a task` without open tasks. A passed deadline or one at most seven days away stands there instead (owner, 1 January 2027).
- Today stays in place while the projects scroll. The open project is always in view.
- On Projects the projects in focus and in progress are rows over the full width with their stages and the last active day; without stages in any of them that column is absent; their pictures are left to the list. `Goals`, the shelves, the years and the summary work as on the phone.

**Project**

- One page without the tabs `Project | History | Links`. Left: `Next step`, tasks, tasks finished today, history. Right: vision, results, pinned note, habits, links. The head holds the name, the status, the deadline and the row of the stages, whose list opens at the top of the right column.
- Five open tasks are shown, seven in a tall portrait window (owner, 1 January 2027); `Show N more` opens the rest. A task finished today leaves the list for the line `✓ N done` under it, open by default (or folded when `Fold finished tasks` is on in Settings), from which it can be returned.
- `Change` chooses the next step from the open tasks or clears it. When the next step is finished, nothing takes its place by itself.
- A new task is always shown after it is added, also in a folded list. `Open in history ›` (of a note or of a finished stage) scroll to their entry on the same page and mark it for a moment.
- The pinned note has its full text once, on the right; the history names it and leads to it. `Notes only` shows it in full.
- A task has `→ Today` and a choice of another day; both answer with an `Undo` toast. `→ Today` is absent when the task is already on today. A repeating task opens its sheet instead, because only there one day or the series can be chosen ([§3.2](#32-task-row)); a frozen project has no `→ Today`.
- A frozen or an ended project shows its cover and the card of its status first.

**Spheres**

- `Light & balance` stands larger and above the list of spheres, always in view and without a handle; the spheres stand below in two columns (owner, 1 January 2027).
- A row shows the full name with the days of the shown week directly under it (active, quiet, still to come) and omits the personal context line. For a month the days are left to `Light & balance` (owner, 1 January 2027).

**Calendar and habits**

- The calendar opens on the surface in place of Today; its title and `Week | Month` take the place of the day strip. The list and the bottom bar stay in use: `Today` in the list closes the calendar, a project opens in its place.
- In `Month` the preview of a day stands beside the months, in `Week` the seven days stand in two columns. A tap does what it does on the phone ([§3.3](#33-day-strip-and-calendar)).
- Outside Timeline, tapping a habit name in `All` opens `Habits` with that habit selected. In `Habits` a tap updates the adjacent calendar in place. Marks, steppers and timers retain their own actions. Timeline keeps its chronological layout.
- All habits keeps its grouping and archive beside the same calendar. A habit opened from search, a sphere, a project, an idea or Timeline opens here with that habit selected.
- Show the first habit in list order when there is no available selection. Keep the choice on Back without adding history entries for row taps. When no habits are scheduled, show the ordinary empty list alone. The month opens the usual day sheet.

**Same application**

- The functions of the phone stay reachable: the day strip, `+`, `From Inbox ›`, the habits of the day, and the bottom bar.
- Rows, habits, notes and the bottom bar keep the type and proportions of the phone.
- Sheets keep the width of the phone and open in the middle of the window.
- Reduce Motion replaces the content of the surface without a transition.

**Open:** Celestial Atlas; own compositions for Now and Later, Timeline and Menu, which until then show the content of the phone on the surface.

### 2.5 New versions

The application on the Home Screen keeps itself current; the owner does nothing for it and is asked nothing (owner, 27 December 2026: automatic updating comes first).

- **When:** on the return to the application, if the server has another version. The same screen opens again, from its beginning: a list at its start, Today on the current day with its summary closed. A running timer goes on.
- **A quiet moment only:** nothing is loaded while a sheet, the calendar, a menu or a confirmation is open, while a field holds text, while a change is being saved, while a message is shown, while another screen is still opening, or once the screen was touched after the return. A missed update comes with the next change of screen or the next return.
- **Nothing typed is lost:** the text that a closed sheet keeps for its next opening is still there after an update. If it cannot be carried over, the update waits.
- **Never in the way:** without a connection or when the version cannot be learned, the application goes on as it is; one version is loaded at most once. No message, no button and no version number appear.

## 3. Today

### 3.1 Parts of the day and view modes

- Default grouping: **Morning / Day / Evening / Any time** under plain headings. New tasks come from the common `+` of the bottom bar.
- **Header:** a large light day title (Literata in Celestial Atlas), the date line `Sat, 19 Dec ⌄` under it, which opens the month calendar. On another day the title reads Yesterday, Tomorrow or the weekday, and a tap on `Today` in the bottom bar returns to today.
- **Tabs:** directly under the panel handle, `All / Tasks / Habits / Notes` choose in one tap what the list shows (owner, 31 Dec). They work in every mode; in Timeline `Now` stays in view, and `All` is the complete day story (proposed). The choice lasts until the application is closed. A tap on the name of a running timer opens `All` when the chosen tab hides its row (proposed).
- **Menu of modes:** a button with the name of the current mode at the right edge of the first heading of the list opens a menu with the icon and the name of all five (owner, 31 Dec). In Timeline, which opens at `Now`, the button stays in view under the tabs at the right, on every day and at every place of the list, and the rows dissolve before it (owner, 1 Jan 2027). On a day without rows it stands at the same place above the text (proposed). In the other modes it scrolls with the list; the block `Renewals` above the day is not grouped, so the button stands below it. `Notes` outside Timeline has nothing to group and no button (proposed).
- **End of `Habits`:** a quiet line leads to `All habits ›` and offers `+ Habit` (proposed).
- **Handle:** it is captioned `Day summary`, and `Back to timeline` or `Back to the day` while the summary is open.
- **Five modes:**
  1. **Parts of the day** (default every morning)
  2. **By projects**
  3. **By spheres**
  4. **Now and Later** (ADHD-friendly focus mode)
  5. **Timeline** (chronological constellation flow)
- **Now and Later:** the user drags 1–3 tasks to "Now" to focus on them (no hard limit in code); "Later" is muted and holds remaining and completed tasks. Rows carry a grip: a tap moves the task between "Now" and "Later", a pull drags it. In the groupings by project and by sphere a row has `+ Now` / `In Now` instead. "Now" is one card, "Later" stays flat rows. Unfinished tasks in "Now" move the next day to "Any time".
- **Timeline mode:** a quiet, compressed vertical chronological thread along a thin luminous line (never a rigid empty 24-hour calendar grid):
  - Small labels on the thread mark where **Morning · Day · Evening** begin, without heavy section headers.
  - A glowing star marks the **present moment ("Now")** on the line. Timeline opens with `Now` and the next appointment in view; scrolling away from it on today reveals a quiet `↑ Now` / `↓ Now` return pill.
  - **Above "Now" (already happened):** completed tasks placed at their completion timestamp (`doneAt`) interleaved with **Day notes** at their recorded time (`time`) — showing the natural flow of the day (e.g. a walk, a spontaneous note, then lunch). Completed habits stand in the same lines with their week of dots; a habit with steps appears once, when its goal is reached, rather than repeating every tap.
  - **Below "Now" (ahead today):** remaining open tasks and uncompleted habits stand under the label of their part of the day, tasks with a time first and in its order. A task whose time has passed stays here with its time until it is done; `Any time` stands below the thread. A row marked here stays where it stood until the day is opened again.
  - Viewing a past day in Timeline mode renders a calm chronological story of that day automatically.
- **Wave 1 visual layer:** Today pairs per-screen sky artwork behind the panel with theme-adapted day strip styling (including a brass medallion on today in Celestial Atlas), and the Now marker.
- **Memory of the mode:** every day starts in Parts of the day; switching modes during the day persists until the next day.
- **Multi-sphere tasks:** in by-sphere mode, shown once, under the primary sphere.
- **"No sphere" / "No project"** groups remain visible at the bottom even when empty so dragging into a sphere assigns it. Dragging between spheres replaces the sphere; adding a second sphere is done in the sheet.
- **Groups without rows:** a part of the day appears only while a row is dragged; other spheres and projects are not listed, a task is moved there in its sheet.
- **Place of the list:** every grouping keeps its own place under every tab while the day is open; another day starts from the top.
- **Landscape (Frosted Light):** Today, Projects and Spheres open onto the same northern lake, each hung on its own waterline: twilight sky with four-point sparks, dawn, a shore, and water below it. Menu shows the same lake behind its tiles; other screens keep a calm gradient without artwork. The day summary, the projects summary and Stars open over the water. The scene stays still while the calendar slides in, and light text on it sits on smoky glass where the dawn is bright.
- **The world breathes, quietly:** the landscape is built of separate layers, each with its own slow rhythm, so nothing pulls the eye away from a task:
  - **Picture** — sky, dawn, sparks and lake; never moves.
  - **Aurora** — muted sea-green and violet ribbons behind the shore, drifting slowly; no neon and no constellation figures.
  - **Plants** — umbel stems at the right edge, soft behind the glass of the panel; on Today the nearest one stands sharp in front of the glass and under the text. A breeze passes every 20–38 seconds and reaches farther stems later; in between they are still. The nearest stem leans a little with the moving panel and settles when it stops; scrolling a list never moves it.
  - **Lights** — faintly twinkling stars and a shimmering light path on the water; on Today also fireflies near the plants and warm motes in the dawn, only above the glass and only while the panel is pulled down.
  - Layers pause while the app is hidden or a sheet, menu or calendar covers them; Reduce Motion shows one still frame; Reduce Transparency removes the scene.
- **Day boundary at 04:00:** actions before 04:00 count as the previous day; automatic carry-over runs after 04:00.

### 3.2 Task row

- A round checkbox on the left, a title with a caption, spent time and the timer button. A completed task stays in its place with a filled checkbox and a struck-through title and keeps its spent time. Auto-carried and repeating tasks have no mark of their own. Geometry and states: [Today](design-reference.md#today).
- **Surface:** borderless rows on the single main panel, without dividers and without nested cards; only "Now" is a card.
- **Dragging:** long press grabs the row without handle icons (only Now and Later has a grip) or dashed placeholders; the dragged row lifts above the list and glides smoothly on drop.
- **Task note:** `Note` in the caption unfolds the note beneath the row and turns into `Hide`; the checkbox and the timer stay in place; by a setting the first two lines are shown instead ([Task notes](design-reference.md#task-notes)).
- **Timed habits** (owner, 1 Jan 2027, translated) — “The habit counts as fully done when the target of 10 minutes is reached.” At an `At least` goal, record completion and notify once. The clock keeps running until stopped. Save all active minutes, including extra time, on the start day. The sphere and day summary count the recorded time once, including in the expanded list. `At most` limits do not earn time.
- **Active timer indicator and floating pill:** logged minutes appear before the row timer button; active and paused timers sync across devices via the server, and multiple tasks/habits can run in parallel, with each active row pausing or resuming independently. Marking a task done via its row checkbox stops and logs any active or paused timer for that task (or matching repeating day). The [floating timer](design-reference.md#floating-timer) above the bottom bar shows the last-touched timer with Pause/Resume, Stop & save, and quick-complete (`✓`) directly on the panel (no count badges); a tap on the title goes to the task on Today, and with several timers opens the list of them. Time covered by several task timers at once counts once in the day total; the expanded total keeps every task’s full duration and adds an `N min in parallel` line. Pauses never count as parallel, and lowering a task’s minutes by hand below its recorded stretches makes them count as separate time.
- **Task sheet:** opens by a tap on the title. Header `Cancel`, `···`, `Save`; title and note are edited in place, then time spent, date, part of day or a time, spheres and project. Spheres and projects suggest up to three and narrow each other; the full lists open in place. `Save` applies the changes, `Cancel` drops them; a pull down or a tap outside closes the sheet and keeps them for its next opening. Look and states: [Task sheet](design-reference.md#task-sheet).
- **Time of a task:** optional, for an appointment. It chooses the part of the day (Morning until 12:00, Day until 18:00, Evening until 04:00) and stands in the row in its place. Choosing a part, or dragging the task to another one, clears the time. A task carried over to the next day keeps its part and loses its time; a repeating task has its time on every day.
- **Task, habit, note or idea:** the title of the sheet of an existing task, habit, day note or idea switches its kind; a new entry has no switch. The other form opens filled in, and nothing changes before `Save`, which offers `Undo`. Look: [Task sheet](design-reference.md#task-sheet).
  - The new entry starts today. Title, part of day, spheres and project pass between a task and a habit, a weekly repeat becomes the days of the habit, and the time of day is dropped. The first line of a note or an idea is the title and the rest the note of the task; a habit has only a name, so the form warns when more text would be lost.
  - The past stays. A task leaves the lists and keeps its spent time and repeat marks in past days and totals; a completed one stays completed. A habit goes to the archive with its marks. A note disappears from its day. An idea stays under `Grown` with a way to what it has become.
- **`···` menu:** `Make next step` (tasks of a project), `Repeat`, `Move to Inbox` (`Remove date` for a task of a project, which stays there), `Delete`, which asks in the menu itself. Moving to tomorrow is one tap on `Tomorrow` in the date row.
- **Spent time:** one row with the total of the day and the timer button; a tap on the total opens Hours and Minutes (no `±15m` buttons). `Stop` records the time at once, whatever happens to the other changes. A new task has no such row.
- **Repeats:** daily / weekly / monthly / yearly rules and end conditions. Changing a task’s fields or date on one of its days asks `Only this time` (that day becomes its own task) or `This and future` (from the opened day on, with its marks and time); `Back to task` returns to the form with the changes. `Move to Inbox` and `Delete` ask the same: one day, or the end of the series. Changing the repeat rule applies from today on without asking. Earlier occurrences never change. A missed occurrence stays open on its own day and is excluded from auto-carry-over.
- **No day total under the list:** time spent for the day, with its per-sphere breakdown and out-of-list time as "Other", is shown only in the day-summary pull-down ("Time spent today"), so it is not repeated at the bottom of Today.

### 3.3 Day strip and Calendar

- **Day strip:** compact day circles under single-letter uppercase weekdays (`M T W T F S S`) with circle-ring selection and soft tap pulse.
- **Photo of the day & dots:** a circle of the strip shows the photo of the day under a dark veil, without a badge, and a dot when the day has plans: an open task, or on a past day also a done one. A repeating task gives no dot. In the strip today has no dot. Mood is not drawn on the circles ("too many dots").
- **Calendar:** opens from the date line in the header; the main screen slides right and the calendar slides in. Monday-first months run one under another, years back and ahead, and every new year begins under its number. A day is a square card of one size in every month, filled by the photo of the day, without a veil; a day without a photo is a quiet card (owner, 29 Dec 2026). There is no plan dot (owner, 28 Dec 2026). Its own `Today` selects today and leaves the calendar open, and `Close` returns without changing the day. Look and states: [Calendar](design-reference.md#calendar).
- **Swipe to the calendar:** on a phone a swipe to the right anywhere on Today, except on the day strip, brings the calendar in under the finger (owner, 31 Dec 2026); a swipe to the left in the calendar leads back without changing the day (proposed). It also begins at the edge of the screen, where the back gesture of the system would open the section used before. The tap on the date and `Close` stay.
- **Preview of a day:** under the months stays a preview of one day, at first the selected one: the photo, the date, mood and energy, the first note and the facts (a past day: tasks done and habits kept; today and later: the plan). A tap on a day shows it in the preview, a second tap or `Open day` closes the calendar and shows that day on Today. Two arrows walk over the days with a photo, also into other months, and start over past the last one. A tap on the photo opens the photo of the day; without a photo the slot `+ Photo` of the same size asks for one (owner, 29 Dec 2026).
- **Week overview (`Week | Month`):** a segmented switch at the top of the calendar adds a scrollable list of **7 compact day cards** (Mon–Sun, with previous/next week controls), so the user can balance a week across several days at once. A card shows the first tasks of the day and its quiet load: the number of tasks as a line of light next to the fullest day of the week. A repeating task counts on each of its days, habits do not count. A tap on a card opens that day on Today. Events and trips join the cards with their module *(planned)*. Look: [Calendar](design-reference.md#calendar).

### 3.4 Day notes, photo of the day, and day state

- **Day notes:** time and text only. A note for today is saved with `+`; `+ Note` in the `Day notes` block at the end of the Today list adds one to the shown day. A tap on a note opens the editor with an editable time, `Cancel`, `Save`, and `Delete note` with Undo. All notes are in **Menu → Notes**, newest first and in full. Look: [Notes](design-reference.md#notes), [Note editor](design-reference.md#note-editor).
- **Photo of the day:** strictly separate from notes. One photo per day, added, replaced and removed through its slot in the Today summary or in the preview of the calendar. A photo opens softly in the middle of the screen, not in a sheet (owner, 29 Dec 2026). An empty slot opens the photo picker of the phone at once, without a window of the application; the chosen photo appears in the slot itself, blurred until it is saved (owner, 31 Dec 2026). It fills that day's circle in the strip and its card in the calendar. Look: [Photo of the day](design-reference.md#photo-of-the-day).
- **Day state (mood & energy, #537, #589):** calm mood word (`Calm`, `Good`, `Focused`, `Tired`, `Low`, `Restless`) and `1–10` energy sit right beside the photo of the day in the Today pull-down. Tapping the area opens the lightweight **Day state** sheet; tapping the active choice clears it. A value that is not chosen yet is a dashed slot, `+ Mood` or `+ Energy`, of the same family as `+ Photo`; a chosen one is plain text with one small chevron for both, which says that they can be changed (owner, 31 Dec 2026).

### 3.5 Pull-down dashboards and sheets

- **Panel height:** the list panel starts at its own fixed height on each screen; it does not follow the header text. The heights are in [Where the panel starts](design-reference.md#where-the-panel-starts).
- **Closed by default:** Today, Projects and Spheres always open with the summary closed: after another section, after "Back" and after a reload (owner, 26 Dec 2026).
- **Behind the panel:** the summary already stands behind the closed panel, fully opaque. Opening the panel reveals it; it does not appear from transparency (owner, 30 Dec 2026).
- **Movement:** the panel scrolls as a native list of the device, with its throw and bounce, between two places, closed and open. The list of a closed panel scrolls inside it and hands a pull at its top over to the panel; while the summary is open a finger on the list moves the panel. A mouse opens it by a click on the handle or by the wheel. Details: [Motion](design-reference.md#motion) (owner, 27 Dec 2026).
- **Sheets:** draggable vertically; pulling all the way down closes them.
- **Today pull-down:** pulling the Today panel down reveals the Day-horizon summary directly over the sky, sized to fit cleanly without inner scrolling. It has no tiles or counters: only the photo of the day (or a dashed `+ Photo` slot) and the time by sphere in hours and minutes, never percentages. Up to three spheres are listed; from four, the two largest and `N more spheres`, which unfolds in place.
  - **Frosted Light:** the horizon divides the summary. The photo, the mood, the energy and the quiet daily facts (`tasks done` / `habits`) sit above the shore; the tracked total (tappable to show durations by task and timed habit), bar of light, sphere list, and conditional achieved milestone line lie on the water on the left, with the right side open to the lake and plants.
  - **Celestial Atlas:** the photo and mood/energy sit beside an engraved dial with an arc per sphere and the total in the centre; the list spans the full width below.
- **Pull-to-refresh:** on a screen with a list a pull at its top refreshes it. On Today, Projects and Spheres the pull opens the summary and data refreshes by itself.
- **Loading, no connection, failed save:** common for all screens; nothing typed is lost, codes are never shown. States and texts: [Loading, offline and failed save](design-reference.md#loading-offline-and-failed-save).
- **Bottom bar:** flat and opaque, full column width, down to the screen edge, with a hairline on top; content dissolves into it instead of being cut. Frosted Light: icy active label with a soft glow and a "+" drawn by a line of light; Celestial Atlas: brass active label and "+".

## 4. Projects

### 4.1 List

- Look, sizes and labels: [Projects](design-reference.md#projects).
- **In focus:** starred active projects (toggled on the card, by the star in the header of the project screen or in its `···` menu) in a gallery that scrolls sideways. Hidden when nothing is starred.
- **Goals:** one row under `In focus`, above the other projects; without projects in focus it opens the board. However many goals there are, the projects keep their place (owner, 31 Dec 2026). Its line names the open goals in a random order: another one leads each time Projects is opened, and nothing changes while the screen stays open. Without open goals it says what became of them (`2 reached · 1 let go`), without goals it asks `What do you want from 2027?`; a past year without goals has no row. A year with a goal appears in the row of years.
  - **Screen of the goals (`Goals · 2027`):** opened by the row; `Back` returns to the same board. `Open` with `+ New goal` under it, then `Closed`. A row names the goal, its main sphere and how many projects it has (`No project yet`, `2 projects · 1 completed`), a closed one its outcome; a tap opens the goal. `+ New goal` is absent on a past year.
  - **Goal sheet:** name, `Why`, year, spheres, linked projects, `Outcome`, `Delete goal` with `Undo`. Only the name is needed. `→ Project` saves the goal, opens New project with its name, why (as the vision), year and spheres, and links the project after `Create`; the goal stays, and `Cancel` changes nothing. `Link existing` offers projects that are not ended; `×` unlinks without touching the project.
  - **Outcome:** `Reached`, `Continue into YYYY` (once the year of the goal has come) and `Let go`, each with `Undo`; a closed goal offers `Reopen`. Completed projects never close a goal. A continued goal is one record on both boards; the earlier one says `Continued into 2028`.
- **In progress · year:** the remaining active projects as cards in two columns. The line under a name tells one thing: the deadline, `No next step`, `Quiet N d` or the last active day. Long press picks a card up to reorder it; the order is shared by every year board, and hidden projects keep their places.
- **Project without a photo:** a plate with its icon on one of four drawings of the theme; a project always keeps the same drawing.
- **Awaiting attention:** a tap on it in the summary leaves only those projects in the list, with `Show all` to return.
- **Another year:** projects as rows with a star and, when the project also belongs to another year, `×`, which removes it from that board only and offers `Undo`. A past year opens its `Completed` shelf.
- **Shelves:** three collapsed rows below active projects: **Frozen**, **Completed**, and **Archive** (`Closed` and `Cancelled`, each row naming its status and date). A frozen project keeps the day it was frozen; one without a stored day shows the status alone. Every row has `Resume` or `Restore` with `Undo`.
- **Year rollover (`Continue into YYYY`):** the board of this year and of a coming year offers `+ Continue from earlier years` while there is an earlier active or frozen project to continue; an empty year says `YYYY is open` and offers the same with `+ New project for YYYY`. The chooser `Continue into YYYY` has nothing preselected; previous year's Focus leads, followed by other previous-year and earlier-year projects. Continuing a project preserves one shared history without altering past years and without auto-starring Focus on the new year's board. Task and habit sheets offer the project in each of its years. Changing the year in project settings moves only the latest board; earlier ones stay and are listed as `Also in …`. Deadlines that have passed read `Was due 3 Dec` in a neutral tone, without counting overdue days.
- **Header:** the title and a row of years: this year with its neighbours, stretched to every year that has projects.
- **New project and Project settings:** a new project needs only a name; the year is this one or the next, the status `In progress` or `Frozen`, and `+ Add stages` and `Deadline & links` start closed. The settings of an existing project hold cover, icon, name, vision, spheres, year, status, deadline and `Delete project`; stages and links are edited in their own places only. The Obsidian note field is shown only for projects that already have such a link. Look, texts and sizes: [New project](design-reference.md#new-project), [Project settings](design-reference.md#project-settings).
- **Projects summary:** the handle ("Projects summary" / "Back to projects") pulls the list down and opens the summary right on the sky and the water, without tiles, answering four calm questions without guilt:
  1. **Where time goes** (`7 d / 30 d`): project time against routine time, both totals and the share on projects;
  2. **Nearest deadline** with stage dots, days left and the date (falls back to the **Latest milestone** achieved when no upcoming deadline exists); opens the project;
  3. **Awaiting attention:** active projects missing a Next step or quiet for >14 days, with the reasons; a tap filters the list;
  4. **Selected year** in one line: time, projects by status and a bead per project. For another year the first three give way to one sentence about it.

### 4.2 Project screen

- Opens as a detail page with Back, a 1-tap Focus star toggle, and `…` (`Add/Remove from focus`, `Project settings`).
- **Head:** the project photo as a cover with the title, the project icon (adapting to the cropped corner without a circle), and the days left on it; without a photo a selectable plate with the project icon, on one of the four backgrounds of the theme (new projects pick an unused one of the year). The word of the status on the cover opens its menu. Look and sizes: [Project screen](design-reference.md#project-screen).
- **Stages:** between the head and the tabs, one row with the count, the current stage and a bar of segments. A tap opens the list in place, without a sheet; without stages `+ Add stages` stands there. New names are typed one after another in the list itself, each saved at once, and a pasted list makes a stage of every line. In the list the circle finishes a stage or opens it again, saved at once with `Undo`; the name opens the form of the stage in a sheet: name, date, place, `Make current`, `Delete stage`, and `Open in history ›` for a finished one. The first open stage is current unless another one is chosen. When all are finished, `Complete project` is offered. Stages are independent checkpoints (not tied to tasks — no sub-tasks). In an ended project they can only be looked at. See [Stages](design-reference.md#stages).
- **Three tabs (`Project | History | Links`):**
  - **Project:** a line for each goal the project leads to (a tap opens the goal), Vision text (tap to edit; `+ Add vision` when empty; an ended project without a vision or main link has no Vision section), the project's **main link** directly under Vision when set (edited in `Project settings` or `New project`, or promoted from `Links`; not repeated or counted in `Links`), **Results** of an ended project (a few words on what came of it, edited in place like the vision; `+ Add results` when empty; kept and shown when the project is brought back), the **pinned note** when one is pinned (`Edit`, `Open in history ›`), **Next step** (single top slot filled by long-press drag or `"Make next step"` in `…`; empty hint `"Choose the next step"`), **Tasks** (dated first, then undated; a task finished today stays ticked until the day ends and is then found in `History`), the active linked **Habits** with their seven days (on a day a habit is not planned its check is quiet and cannot be tapped), and `+ Add task`.
  - **History:** the days of the project, newest first: the note with its photos (up to six), the stage finished that day and one line about finished tasks and time that opens in place. `Notes only` leaves the days with notes; both views and each tab keep their place. One note is pinned to the `Project` tab; pinning another replaces it, and it stays in the history. `obsidian://` links render by note name. Look and texts: [Project history](design-reference.md#project-history), [Project note](design-reference.md#project-note).
  - **Links** (`Links N`, without a number when empty): web and `obsidian://` reference links; a tap opens the link, `Edit` renames, promotes it to the main link (`Make main link`, returning any previous main link to the list), or removes it; `+ Link` stands beside the tabs. See [Project links](design-reference.md#project-links).
- **Status:** the word on the cover opens a menu with all five statuses and what each means; a tap saves, with an Undo toast. Ending a project hides its deadline and keeps its history, notes and tasks; its tasks and stages are closed, while notes, photos and links can still be added. See [Project status](design-reference.md#project-status).

## 5. Spheres

- **List:** rows with the icon, the name, the personal context (`spheres.includes`, or up to two active projects when it is empty, or nothing), a `···` menu (`Edit sphere`, `Move up`, `Move down`, `Remove sphere` with `Undo` instead of a confirmation), and `+ New sphere` under the last row. No separate edit mode and no reordering by a long press. No period counts, percentages, overall balance score or priority filters. Look: [Spheres](design-reference.md#spheres).
- **Sphere screen:** icon, name, personal context, vision, and three tabs beneath the vision: **Projects** (default; by year, the ones in focus as cards and the rest as rows, with `+ New project`), **Habits** (active habits of the sphere with their current week, independent of the year, with `+ New habit`), and **Activity** (`Week / Month / Year` as maps of circles, one circle per day, with the days each habit was kept). A new project or habit starts with this sphere chosen. No arrows to neighboring spheres. Layout: [design-reference.md](design-reference.md#sphere-screen).
- **Active day of a sphere:** a completed task in the sphere, a marked habit of the sphere, or at least 15 minutes invested in it.

### 5.1 Balance of spheres

Three separate layers never collapsed into a single score:

1. **Where did the time go?** *(planned)* Time/activity shares (breakdown on tap; untagged tasks form a quiet "No sphere" slice excluded from Stars).
2. **Is it enough?** *(planned)* Weekly/monthly rhythm: active days against an optional target ("N days a week").
3. **How do I feel in it?** Optional 0–10 personal feeling rating tied to date (`sphere_ratings`) and a short period note (`sphere_period_notes`) inside Stars.

Rules: computed from task/habit `sphereIds`; every habit counts toward the balance of its spheres; multi-sphere tasks split shares equally and count toward rhythm in both; calendar weeks start Monday with 04:00 rollover; tone stays gentle (no red, `"3 of 5"` instead of percentages, `"last time N days ago"` when no rhythm is set).

#### Stars and the selected period

- With no spheres, show [First run](design-reference.md#first-run) or the quiet list state. Omit the period, handle and constellation. With spheres, keep the title and period fixed. The arrows move one week or month. Disable forward navigation at the current period. Tap the date range to switch between the week and its month.
- One active day counts once per sphere, even with multiple qualifying events. Start at the top and proceed clockwise in sphere order. Keep directions fixed across periods. Distance encodes the fraction of active days. Use elapsed days including today for a period in progress and the full length for a completed period. Two active days on Tuesday reach the same boundary as seven in a completed week. This boundary is a scale, never a personal target.
- The summary opens with no sphere selected. A rating changes warmth only. Zero has its own ring. An unanswered rating has no warm mark. Notes and ratings belong to the sphere and period, with no carryover.
- Follow the [shared panel rules](#35-pull-down-dashboards-and-sheets) for opening, closing, scrolling and restoring the list. The [design reference](design-reference.md#spheres) defines the open position for each theme.

#### Compact Stars

The summary has two views within **one open panel position**. Opening it reveals the expanded constellation and keeps the first part of the list visible. A tap on a sphere compresses the map and shows that sphere's details. Neither view changes the panel height when the data changes. Both themes use this structure (owner, 30 Dec).

| Starting point and action | Result |
| --- | --- |
| Summary closed → tap or pull the handle | Show the expanded map of stars, with no sphere selected. Keep the list visible below it. |
| Either view → tap a star | Select that sphere. Its icon replaces the star. The map compresses and the details of that sphere open. |
| Compact → tap the centre, empty map space or `Expand constellation` | Clear the selection, hide the sphere icon and show the expanded map of stars, with short names and counts. |
| Expanded → tap a name or count | Select that sphere and show compact details. |
| Expanded → tap the centre or empty map space | Keep the expanded map of stars, with no sphere icon. |
| Either view → change period | Keep the current view and selection, including none. Update distances, counts, marks, note and feeling for the new period. |
| Either view → tap the handle | Close the summary. |
| Tap a visible list row | Open the [sphere screen](design-reference.md#sphere-screen). Its `···` menu remains a separate action. |

Only direct star and constellation taps start [tap ripples](design-reference.md#tap-ripples). Resolve star targets before testing the pearl boundary. A tap outside the shape can still expand the map silently.

**Details.** Show the full sphere name, active day count and denominator, followed by the days and two actions. Use `6 / 7` for six active days in a finished week and `2 / 2` for both elapsed days on Tuesday. The seven Monday-first marks are read-only. Dragging over them never scrubs the chart or changes the period. For a month, `View dates` opens a read-only calendar with active dates in seven columns. A period with no records keeps the selector and both actions available.

- `Note` opens the period note sheet. `Save` keeps the edit; `Cancel` leaves the previous note intact. When a note is saved for the period, the detail-column button label changes from `Note` to `Notes` and reopens that period note (separate from `Menu → Notes`).
- `Feeling` or the saved value opens the optional 0–10 scale. Tapping a number saves and closes it. Tapping the saved number again clears it. Return to the same details after closing any of these sheets. Keep the common [failed-save behavior](design-reference.md#loading-offline-and-failed-save).
- Expose the full name, active days and selected state of each star. Provide an explicit expand/collapse button with its current state. Only visible controls participate in focus order. When targets overlap, use the nearest star centre. The decorative rings never intercept a tap.

## 6. Other screens and modules

### 6.1 Habits

- **Tracking:** `Yes / no`, `Count` with a free unit, `Time`; the last two with `At least` or `At most`. There is no separate type for giving something up: the wanted behavior becomes the name (`Phone-free breakfast`) and is marked when it is kept.
- **Habit form:** one sheet for a new and an existing habit: icon and name, tracking and goal, days, part of day, spheres, project, and a live `In Today` row. Look and behavior: [Habit form](design-reference.md#habit-form).
- **All habits:** `Part of day` sets the order of Today, `Spheres` lists a shared habit under each of its spheres with `Also in …`; the choice is kept on the device. A habit is edited straight from the list; the archive is collapsed at the end and offers `Restore`. No streaks. Look and states: [All habits](design-reference.md#all-habits).
- **On Today:** borderless row with seven day dots under the name (no card border, no streaks). Yes/no is checked on the left; count has a compact paired `− | +` stepper on the right with a step of 1, and a tap on the value enters an exact amount; time starts its timer on the right.
- **Habit page:** a read-only year map with faint outlines for future days, a month calendar for past days, and one line about the current week; no streaks, no percentages. Everything about the page is in [Habit page](design-reference.md#habit-page).

### 6.2 Menu & Life Modules

- **Menu canvas:** tiles float directly over the sky background with **no outer `[data-slot="panel"]` sheet** (avoiding surface-on-surface stacking). Working parts are tiles; planned ones are only named, in quiet blocks under the line `Coming soon`. Geometry, look and states: [Menu](design-reference.md#menu).
- **Header:** large light display title `Menu` matching the other main sections, plus the round Settings gear button and to its left the round button of **Global Search**.
- **Grouped module catalog:**

| Group | Module | Status | Core behavior |
| --- | --- | --- | --- |
| **Active** | **Habits** | Live | Opens All Habits (`/habits`) |
| | **Inbox** | Live | Opens the Inbox sheet |
| | **Idea catcher** | Live | Opens the ideas by month; see [Idea catcher](#63-idea-catcher) |
| | **Notes** | Live | Opens all day notes grouped by date, newest first; tap to edit |
| | **Shopping** | Live | Two lightweight tabs: **`Buy now`** (fast checklist with free-form sections, Markdown list paste, and dimmed `Bought` with `Clear bought` + `Undo`) and **`Wishlist`** (categorized slow wants with optional small photo, link, and note, plus 1-tap **"→ Buy now"**) |
| | **Subscriptions** | Live | Recurring service and trial monitor: per-currency monthly average total, list sorted by next renewal date, `Trial` badge, folded `Paused` section, `Mark renewed`, and gentle pre-renewal reminder surfacing on Today (default 3 days, configurable) |
| **Mind & Time** | **Events & Trips** | Planned | Unified chronological **Upcoming** feed → automatic **Past / Archive** memory folder once passed. Supports one-off items and **yearly recurring** events (one persistent card with per-year history of gifts, places, and notes). Trips add optional modular blocks: **Logistics** (flights/trains/hotels/tickets — AI/MCP-populated), **Packing & Prep** (reusable checklist templates + prep tasks that stop auto-carrying on the event day), **Places & Tips** (external map links), **Notes & Photos**, short-range weather preview, and a quiet **1-line post-trip weather memory** |
| **Care & Calm** | **Medicine** | Planned | Personal health log (medications, doctor visits, symptoms, measurements) with due items surfacing on Today |
| | **Pets** | Planned | Pet profiles, vet visits, vaccinations, and recurring care treatments surfacing on Today when due |
| | **Breathing** | Planned | Instant 1-tap interactive calm breathing utility (e.g. 4-7-8 / box breathing), optionally ticking a linked habit |

### 6.3 Idea catcher

- An idea is a text with the day it was caught. It is written with `Idea` of Quick add, which `+ Idea` beside the first heading opens too, and waits in the list by month; there is no state, tag, folder or counter to keep, and an idea never appears on Today by itself. The list shows the whole text, so nothing has to be opened to read it; the arrow beside an idea opens a small window for editing, not a sheet.
- **`Remember this?`:** once a day the screen shows one idea older than a month with `→ Task`, `→ Project` and `Keep`. The choice is the same on every device and does not change during the day; any answer closes the block until tomorrow. A kept idea is not shown again for another month.
- **Growing:** `→ Task` makes a task in Inbox at once and offers `Undo`; `→ Project` opens the form of a new project filled in with the text, and nothing changes before `Create`. The kind switch of the window turns an idea into a habit or a day note as well. An idea that has become something stands folded under `Grown`, and its row opens what it has become.
- Saving from the iPhone Share sheet, links and pictures as parts of an idea, and handing ideas over to the vault are planned. Look and states: [Idea catcher](design-reference.md#idea-catcher).

### 6.4 Weekly Review, Settings, and Task Rating

- **Weekly Review (planned):** a lightweight 3-step guided sheet tying the three horizons together — (1) triage Inbox and carried-over tasks, (2) review active projects missing a Next step, (3) glance at the upcoming week load and sphere balance/feelings.
- **Settings sheet:** opens from the round gear in the Today header and from the round gear in the Menu header (owner, 30 Dec). **Personalisation:** theme, moving light, **Summary behind glass** (on by default), **Fold finished tasks** (on a large screen, off by default), visibility of **Menu items** (hiding keeps the data), **Task notes**. **Data & access:** [Data and backups](design-reference.md#data-and-backups) with upload preview and erasing (scoped to the signed-in user), plus owner-only [Agents](design-reference.md#agents) and [Friends](design-reference.md#friends), all as screens of their own. Invited friends see `Signed in as <email>` above `Sign out` and do not see `Agents` or `Friends`. Rows, texts and states: [Settings](design-reference.md#settings).
- **Sign-in, friend invites, and agent access:** see [Sign in and out](design-reference.md#sign-in-and-out) (owner password plus quiet `Sign in with email` for invited friends, and `/invite/<token>` onboarding) and [Access of an agent](design-reference.md#access-of-an-agent).
- **Task rating (planned):** optional subjective rating shown quietly beside spent time on completed tasks only (exact scale and placement to be validated with the owner).

## 7. Text and voice

- Warm, calm, non-judgmental voice (e.g. *"The day is closed, you can breathe out 🌿"*).
- No nagging prompts when a habit is missed or a sphere is quiet; the user always decides.

## 8. Visual language

- **Type scale:** Manrope body/UI scale (`44 / 24 / 18 / 16 / 16 input / 14 / 13 / 12 / 11 px`; see [design-system.md](design-system.md)). **Celestial Atlas** swaps display titles and large numerals to variable `Literata` (optical sizing, tabular lining figures) via tokens. **Weights:** bold headings (`700`, `-0.015em` tracking), medium row titles (`500`), light display totals (`300`).
- **Themes:** two paired Wave 1 themes (**Frosted Light**, default, and **Celestial Atlas**), switched in Settings; stored legacy values (A–D) resolve to Frosted Light.
- **Screen consistency:** all active screens — Today, Projects, Spheres, Menu, Habits, Notes, detail views, and Sign-in — share one cohesive sky-and-panel framing appropriate to the active theme (mist glass over sky artwork in Frosted Light; opaque engraved chart paper over navy artwork in Celestial Atlas). On wide desktop viewports (`> 440 px`), the panel floats cleanly with rounded corners on all sides; on Today, Projects and Spheres it ends at the bottom bar, as on the phone.
- **Sphere & habit colors:** color lives in icons, dots, progress segments, and accents rather than heavy card backgrounds. Palette values live in `platform/src/styles/tokens.css`.
- **Icons:** Lucide and matched SVG icons (`paths.ts`, `lucide.ts`), never hand-drawn, except the ten pictograms of the spheres.
- **Motion:** calm and short, the same in both themes; the values are in [design-reference.md](design-reference.md#motion). Always disabled under `prefers-reduced-motion: reduce`.
- **Week and calendar label:** the month label has no star.
