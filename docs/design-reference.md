# Design Reference — Ursa Life

> **About this document**
> **How the application must look**: every screen in the two Wave 1 themes, **Frosted Light** and **Celestial Atlas**, as the owner approved them. It is the only target for design work.
> - It does not describe the current application. For that, read the code.
> - Token rules and shared components: [design-system.md](design-system.md). Behavior and flows: [design-spec.md](design-spec.md).
> - Which screens are measured, built and checked: [#627](../../../issues/627).

## Rules

1. **The reference is the target.** Where the application, a token or another document differs from it, the reference wins.
2. **A decision is the owner's own words with a date.** A commit, a merge, a contributor's report or silence is not a decision.
3. **A value changes for two reasons only:** the owner decided so (add a row to [Decisions](#decisions-after-the-approval)), or the mockup was read wrongly.
4. **Found a difference in the application?** Open an issue. Never edit the reference to match the application.
5. **Nothing is invented silently.** A value that no mockup shows is written down as proposed and shown to the owner before it is built.

Every value has one of three marks:

| Mark | Meaning |
| --- | --- |
| no mark | read from the approved mockup |
| `(owner, 23 Dec)` | the owner's decision outside the mockups, with its date in 2026; a later year is written out |
| `(proposed)` | absent from the mockups and derived from the general rules; waits for the owner |

A mark in a heading covers everything under that heading.

## What is approved

The reference has two layers, both approved before the rollout began on the evening of 21 December 2026.

| Layer | Defines | Drawn as |
| --- | --- | --- |
| **Layouts** | what a screen contains, its structure, behavior and labels; sizes of all screens except the main ones | one approved layout per screen, drawn before the themes |
| **Themes** | appearance: colors, materials, typefaces, radii, motion; sizes of Today, Projects, Spheres with their summaries | two finished mockups, one per theme |

Where a theme mockup omits or changes something that the layout contains, the layout stays: the themes were a new skin on the same skeleton.

### Decisions after the approval

| Date | Decision |
| --- | --- |
| 22 Dec | Mood is one of six calm words, energy is a number from 1 to 10 |
| 22 Dec | A sphere can be rated from 0 to 10 for a period, with a short note |
| 22 Dec | Projects get into `In focus` by a star set by hand |
| 22 Dec | The Frosted Light landscape moves on Projects and Spheres as well as on Today |
| 22 Dec | Activity of a sphere is shown as circular `Week / Month / Year` maps. No mockup exists for them |
| 23 Dec | The photo of the day in the summary is larger than drawn |
| 23 Dec | The Today summary has a quiet line of facts: tasks done, habits |
| 23 Dec | A habit can be edited straight from the list of habits |
| 24 Dec | The application returns to the reference everywhere, except for the decisions in this table |
| 24 Dec | The habit page is the approved layout with the year on top and the month below; the circular maps leave that page |
| 24 Dec | The day strip shows a week from Monday to Sunday |
| 24 Dec | The day sheet of a yes/no habit has two buttons only: a tap on `Done` or `Not done` saves and closes it, and a chosen `Not done` looks neutral |
| 24 Dec | `At most` habits: a past day without a record counts as kept |
| 24 Dec | The look of the habit page in both themes, with the values that the layout did not show |
| 24 Dec | The photo of the day is 88 × 88 |
| 24 Dec | In the day summary the line of facts stands under the energy, a stage reached that day has its own row, and a tap on the total shows the time by task |
| 24 Dec | The look of the lists on Today and of the cards on Projects in both themes |
| 24 Dec | A project with a photo opens with a large cover; a project without one has a plate with its icon, with several backgrounds for each theme given at random |
| 24 Dec | In the task sheet the date and the part of day are segmented controls, spheres and projects are chips |
| 24 Dec | A task of a project has `Remove date` in its menu instead of `Move to Inbox`: it stays in the project |
| 24 Dec | A new task from a project opens the task sheet with the project and its spheres chosen and without a date |
| 24 Dec | With several timers a small arrow stands beside the time on the panel; a tap on the title opens their list |
| 24 Dec | The look of the calendar, notes, the note editor and the sheet of the photo of the day in both themes |
| 24 Dec | The `Day notes` block with `+ Note` always closes the list on Today, also without notes |
| 24 Dec | The note editor has `Cancel` on the left, as the task sheet |
| 24 Dec | The look of all habits and of the habit form in both themes |
| 24 Dec | In the list of habits `···` takes the place of the chevron; a habit can be moved to another part of the day |
| 24 Dec | A changed goal and changed days of a habit count from today on; past days do not change |
| 24 Dec | The habit form shows twelve icons, the rest under `All icons`, and all ten colors |
| 24 Dec | The look of the history, links, note, stages, status, forms, year boards and shelves of projects in both themes |
| 24 Dec | While the history of a project is read, its head and path scroll away; the tabs and the line `Latest`, `Notes only` stay, and the title moves to the header |
| 24 Dec | In an ended project the tasks and stages are closed; notes, photos and links can still be added |
| 24 Dec | A project leaves the board of this year through its `···`, the board of a coming year by `×` |
| 24 Dec | Stages and links leave the project settings; `+ New project` stands under the active projects, above the shelves |
| 24 Dec | A stage is `finished`, a project and its shelf are `Completed` |
| 24 Dec | The look of the menu, screen, activity and form of a sphere and of the first run in both themes |
| 24 Dec | On the screen of a sphere the projects in focus are cards and the others are rows below them, without repeats |
| 24 Dec | A full circle in the activity of a sphere means an active day: a completed task, a marked habit or 15 minutes. It does not show how much was done. The year is twelve small months; a tap on a day opens it on Today |
| 24 Dec | A sphere is removed without a question and with `Undo`; its tasks, projects and habits stay |
| 24 Dec | The spheres use their ten own pictograms everywhere; an existing sphere with an icon of the same meaning gets the new drawing |
| 24 Dec | The look of Menu, the settings with their pages, agents, data and erasing in both themes |
| 24 Dec | Menu has no panel: its tiles lie over the lake, in Celestial Atlas over the star chart |
| 24 Dec | One switch `Moving light` stops all slow movement; window light and pearl edge have no switches |
| 24 Dec | The sign-in screen with the Bear and the page of agent access; `Sign out` at the end of the settings, without a question |
| 24 Dec | A failed save keeps the sheet open with its text; without a connection records can be read and not changed; no error codes on the screen |
| 24 Dec | The small values that the mockups do not show are accepted as written in this document |
| 24 Dec | From another day a tap on `Today` in the bottom bar returns to today |
| 24 Dec | Stars: a period without a note offers `+ Add a note`, and without active days says that there are no records yet; a month of another year is written with its year |
| 24 Dec | `N active days` on a focus card counts the last 7 days |
| 25 Dec | Glass of Frosted Light after a check on a phone: nothing sharp shows through sheets and through the tiles of Menu; the pearl edge runs along the top only, the sides have no line; the grain is fine on every screen; a large field that takes the caret by itself has a quiet frame |
| 25 Dec | The photo of the day stays 88 × 88 in both themes |
| 25 Dec | A task may have a time: the fifth segment of `Part of day` in the task sheet. The time chooses the part of the day and stands in the row on Today |
| 25 Dec | A task, a habit and a day note turn into each other: the title of the sheet of an existing entry is the switch, with its own icon |
| 26 Dec | The look of `Idea catcher` in both themes: a list on the glass panel of the notes, not on the open sky |
| 26 Dec | One old idea a day stands above the list under `Remember this?`; there are no tags, folders and counters |
| 26 Dec | `+` saves an idea too; the kinds an entry can turn into include an idea |
| 26 Dec | Menu has no `Idea or bug`: its tiles are `Habits`, `Inbox`, `Idea catcher` and `Notes` |
| 26 Dec | Frosted Light: every screen has one source of light and everything follows from it; the glass has a thickness with a bent edge; denser glass, lighter captions and a quieter nearest stem under the text; the bottom sheet has an edge and a highlight; one "+" on every tab. No shade under the day strip |
| 26 Dec | Frosted Light, Today, Projects and Spheres — Diffuse reflected light on the lake, no added glints. “Too many small details break up the image and distract the eye from the information” (owner, translated). Shimmer remains an idea for a future motion review. |
| 26 Dec | Frosted Light, Projects and Spheres — “Keep this layer separate from both the background and the glass so we can try different saturation levels and shapes” (owner, translated). |
| 26 Dec | Frosted Light, Projects and Spheres — “I agree with the northern reflection” and “I prefer A, it is closer to our calm, fresh morning/evening palette” (owner, translated). Light aquamarine reflection. |
| 26 Dec | Frosted Light, Projects and Spheres — “Let’s go with A” (owner, translated). Thin refracting edge. |
| 26 Dec | Frosted Light — “I agree, let’s record it that way” (owner, translated). Light matte glass for Menu tiles and dense matte glass for bottom sheets throughout the app. |
| 27 Dec | Frosted Light — “Adopt the new procedure and correct the rollout” (owner, translated). Quiet Today grain, continuous shading outside the panel corners and visible lake blur through Menu tiles. |
| 27 Dec | Bottom sheets and the menu of a sphere, both themes — “It seems better, I approve it for now” (owner, translated, after a try on a phone). One movement without swinging and stretching; the values stand in [Motion](#motion). |
| 27 Dec | Summary panels of Today, Projects and Spheres, both themes — “A pleasant movement and a pleasant bounce” of the list in Menu is the model, “Yes, move it to Today and Projects”, “Yes, everything is good” (owner, translated, after tries on a phone). The panel moves as a native list of the device; what lies behind it stands still; see [Motion](#motion). |
| 27 Dec | Frosted Light — “The shadows under the glass should have complex colour” and “The muted version is approved” (owner, translated). Muted indigo contact and a soft, low-chroma blue cast. |
| 27 Dec | Frosted Light, tiles of Menu — “Variant A has transparency, I can see the flower” (owner, translated, after a try on a phone). Clear glass: the flower behind the last tile is seen through it. This replaces the matte glass of the tiles decided on 25 and 26 Dec; sheets stay dense and matte. |
| 27 Dec | Spheres, Frosted Light — “The panel flies all the way to the bottom”, “Can we tap the constellation so it takes up the whole area?” and “C is better” (owner, translated). Keep the list in view. Give the constellation the larger share and expand it in place. |
| 27 Dec | Spheres, Frosted Light — “I don’t like the colored strip either”, “The finger mode overloads the diagram” and “It would be better if an icon appeared in its place when you tap a star”, followed by “I agree, better if they stay” (owner, translated). Keep one selected icon. |
| 27 Dec | Spheres, Frosted Light — “The pearly one in particular needs clearer boundaries”, “Bring all the graphics into the style of this theme”, “Tone down the glow a little”, “Make elegant little stars” and “Mark the boundary of the circle they move toward, like ripples on water” (owner, translated). |
| 28 Dec | Spheres, Frosted Light (owner, translated) — “The entire compact Frosted Light summary with its dimensions, expansion, data and waves. Leave the list and the sphere page as they are.” “Let’s keep only the waves connected to the constellation — the stars and the constellation — and make them all softer.” “And centre them correctly.” See [Compact Stars](#compact-stars). |
| 28 Dec | Quick entry, both themes — “Option 2, the idea and Inbox are fine” (owner, translated, after mockups on the running interface). `+` has four places in one row, only the main one a light pill and the others without a frame; `From Inbox ›` stands at the end of the day instead of the icon in the header; `+ Idea` stands beside the first heading of the Idea catcher. It replaces the three buttons of `+` |
| 29 Dec | Calendar, both themes — “1 the cards, and 4 the preview at the bottom” and “Quiet cards and the slot plus photo” (owner, translated, after an interactive study). Photo cards in the month and a preview of a day; see [Calendar](#calendar). |
| 29 Dec | Calendar, both themes — square days, no lower rows in months without photos, earlier and later months, a clear boundary between years, and a larger preview of a day (owner, translated, after using the build); see [Calendar](#calendar). |
| 29 Dec | Photo of the day — “not as a sheet, but opening softly in the middle of the screen” (owner, translated); see [Photo of the day](#photo-of-the-day). |
| 29 Dec | Celestial Atlas, materials and shell — owner's material decisions for struck brass (`+` with engraved inner ring and primary button), top-lit paper with fine grain, ink controls with brass switch knob, thin-framed Menu tiles, polished brass sheet rim, 2 px brass dock underline, smooth chips, engraved 2 px dividers, ink secondary buttons, wide warm Bear foil glint, golden Bear star halos, and slow golden wing shimmer on the Swift; no sideways shadows. See [Colors](#colors), [Materials](#materials), [Motion](#motion) and [Menu](#menu). |
| 29 Dec | Celestial Atlas, main screens, instruments and spheres — owner's material decisions for diffuse golden star glow on Spheres constellation; sculpted task checkboxes (debossed open ring, embossed brass done dot) while keeping habit checkboxes and week dots flat; coined brass selected day and thin gold unselected-today ring in the Today day strip; thin-framed project cards, flat summary progress dots and coined brass stage marks; matte inline timer pill, light brass rim on the floating timer panel and plain timer icons; brass-rimmed deep-face dial with matte sphere arcs and crisp sphere stars in the day summary; brass-rimmed Projects sextant with beveled gold arc and brass rivet pointer/axis; thin Timeline line, light nodes and golden-halo `Now` star; brass-bezel sphere seals, flat activity hairline and framed period switcher; and italic vision with left gold bar, brass-rimmed active tabs and debossed active day circles on the sphere screen (and vision/tabs on the project screen). See [Today](#today), [Projects](#projects), [Spheres](#spheres), [Sphere screen](#sphere-screen), [Project screen](#project-screen) and [Floating timer](#floating-timer). |
| 29 Dec | Celestial Atlas, habits, secondary screens and sheets — owner's material decisions for a flat year heatmap, deep debossed month day circles and a crisp bright rim on a partial level fill; gold stars before date and month headings and a plain ink `Remember this?` card; a brass-framed search field, gold stars before search sections and filled match highlighting in both themes; an engraved line on shopping category headings, a muted Bought list and a text-only Wishlist promote; a brass-rimmed monthly subscription summary, an outlined Trial badge and a golden upcoming renewal; a thin-bordered Quick add field, a hint with a left gold bar and golden secondary destinations; a plain ink Inbox card, a golden `+ Today` and a plain text Today label; brass-rimmed settings groups, a golden outline on the selected theme and light chevrons; a peach border on the offline notice and danger zones, a peach left stripe on a save error and an ink undo toast; a thin-bordered sphere action menu; a color-selection ring in the sphere or habit color; matte habit weekday toggles, an ink numeric goal and a debossed stepper; ink repeat interval fields, gold-bordered selected repeat weekdays, plain upcoming dates, golden series date text, ink scope cards and simple chevrons. See [Habit page](#habit-page), [Notes](#notes), [Idea catcher](#idea-catcher), [Search](#search), [Shopping](#shopping), [Subscriptions](#subscriptions), [Quick add](#quick-add), [Inbox](#inbox), [Settings](#settings) and [Bottom sheet and controls](#bottom-sheet-and-controls). |
| 30 Dec | Spheres, both themes — the constellation and the sphere screen follow the Frosted Light structure: Compact Stars with the list in view, and the same sphere page. Celestial Atlas keeps its own materials (owner). See [Compact Stars](#compact-stars) and [Sphere screen](#sphere-screen). |
| 30 Dec | Spheres, both themes — “By default the constellation is expanded, with no sphere selected. It compresses only when a sphere is tapped, and then the data opens. A tap in the centre hides the sphere icon, expands the constellation and leaves stars without sphere icons. Both screens.” (owner, translated). See [Compact Stars](#compact-stars). |
| 30 Dec | Celestial Atlas 2027 — owner approved modernizing the visual language to editorial ink-paper while keeping all screen structures and Compact Stars unchanged (classic 2026 brass edition archived in `docs/archive/retired-specs.md`): variable `Literata` for display titles and large numerals (replacing Georgia and Baskerville), deeper matte ink-navy surface ladder (`#0b1624` sky, `#132234 → #0f1c2c` panel, `#18293d` flat matte cards, `#0d1927` recessed inputs, `#1a2c40 → #122031` sheets, `#0c1725` unified `64 px` dock, unified `r 16` panel), quiet `1 px` translucent slate hairlines and matte neutral grab handle, restrained top brass rim on panels and sheets, flat warm brass (`#e8c68d`) reserved for primary actions/navigation/selected day/goals arc (no metallic bevels, coined buttons, or engraved inner rings), patinated sage (`#8ec7b8`) for completed task rings and active switches, warm terracotta (`#e69b7a`) for attention/danger, flat precision Dial and Sextant without drop-shadows or decorative `✦` glyphs, quieter Today coast (`0.42`) and marks (`0.22`), uniform `10 px` tinted sphere seals, active grouping label in `--ink` with `--accent` icon, and opaque Atlas preserved under Reduce Transparency. See [Shared shell](#shared-shell), [Colors](#colors), [Materials](#materials), [Today](#today), [Projects](#projects), [Spheres](#spheres), and secondary screens. |
| 30 Dec | Projects, both themes — a place for goals that are not projects yet: written down, linked to projects and turned into them; “Let’s try!” (owner, translated). See [Goal sheet](#goal-sheet). |
| 30 Dec | Projects summary, both themes — the time and its share are named `on projects`, no longer `on goals`: goals are records of their own now (owner). |
| 30 Dec | Large screens — “да, мне нравится” (owner, translated: yes, I like it). Today in the list or on the shelf shows how many tasks are left and which one is next. In an open project, `Next step` stands above the tasks. The imprint of the day and the time by sphere lie on the water, without a panel; every sphere has its name and minutes in text. See [Large screens](design-spec.md#24-large-screens). |
| 30 Dec | Large screens — “Пока одна тема - фросте” (owner, translated: for now one theme, Frosted). The first large-screen mockup is Frosted Light only. Celestial Atlas stays open. See [Large screens](#large-screens). |
| 30 Dec | Large screens — “Ок, все подтверждаю” (owner, translated: OK, I confirm everything). About 80/20 and 30/70; one menu of the five modes; `→ Today` and another day with `Undo`; the phone order of the project; the time by sphere as in the summary of the phone; a soft mark of the current part of the day; a narrow window returns to 440 px; the day strip stays on Today; type and proportions of Frosted Light stay those of the phone. |
| 30 Dec | Large screens, Frosted Light — “Ручку убираем, остальное утверждаю” (owner, translated: we remove the handle, I approve the rest). The section is approved from the mockup; the panel of Today has no summary handle there. Calendar, the page of a habit and Celestial Atlas are not drawn yet. See [Large screens](#large-screens). |
| 30 Dec | Large screens — “Подходят, если что - подправим в следующем выкате” (owner, translated: they fit; if anything, we will adjust in the next release). The Settings gear right of the day strip; the timer over the lower end of the surface; the open summary of Projects and Spheres beside the list. See [Large screens](#large-screens). |
| 30 Dec | Large screens — “Да, всё подходит, рисуй календарь и страницу привычки”, then “да” to the drawings (owner, translated: yes, everything fits, draw the calendar and the page of a habit; yes). The day of a task in a small menu, a repeating, a frozen and a finished task; Calendar and the page of a habit on the surface. See [Large screens](#large-screens). |
| 30 Dec | Today — “И мне нужна шестеренка настроек на экране тудей” (owner, translated: and I need a Settings gear on the Today screen). The same Settings sheet opens from a gear in the Today header. The Menu gear stays. See [Today](#today) and [Settings](#settings). |
| 30 Dec | Summary panels, both themes — “Сделай еще чтобы дашборды были за шторками уже, а не появлялись при открытии из прозрачности” (owner, translated: make the dashboards already stand behind the curtains, and not appear from transparency when opening). The summary stays fully opaque behind the closed panel. See [Motion](#motion) and [Settings](#settings). |
| 30 Dec | Task sheet, both themes — “Note теряется в этом дизайне… Вариант 1” (owner, translated: Note gets lost in this design… Variant 1). The task note sits in a compact recessed field with a leading note icon, growing from one line, with text in primary ink. See [Task sheet](#task-sheet). |
| 31 Dec | Celestial Atlas — “Да, убираем шум совсем, остальное как предлагаешь” (owner, translated: yes, we remove the noise completely, the rest as you propose). No grain anywhere in this theme; the Bear of the sign-in screen is flat brass; the Swift stands at 72 %; the glow of the `Now` star stays. See [Grain](#grain). |
| 31 Dec | Frosted Light, panel of Today — “В тудей у шторки не такой край как в шторках других экранах. Надо сделать такую же” (owner, translated: on Today the edge of the panel is not like on the panels of other screens. Make it the same). Today takes the thin edge, the even top line and the shadow of Projects and Spheres. |
| 31 Dec | Frosted Light, main buttons — “Давай е, что-то как0то стекло на стекле и лпастик на стекле утяжелают и удешевляют” (owner, translated: let's take E, glass on glass and plastic on glass somehow make it heavy and cheap; after seven variants on the running interface). A line of light along the edge and almost no fill replace the milky white. See [Materials](#materials). |
| 31 Dec | Projects, both themes — goals must not harm how projects look. Of three variants (a row with a screen of its own, tabs, a gallery): “Let’s take the first variant, and show goals at random (those not reached yet)” (owner, translated). See [Screen of the goals](#screen-of-the-goals). The same day: “Let’s move the goals under the projects that are in focus”; a tab `Goals` in the bottom bar was considered and is not made for now (owner, translated). |
| 31 Dec | Today, both themes — “сделай выход на большой календарь свайпом с экраном тудей” (owner, translated: make a way to the large calendar by a swipe from the Today screen), to the right. The calendar comes in from the left under the finger. See [Calendar](#calendar). |
| 31 Dec | Day summary, both themes — “Let’s make the dashed slots” for the mood and the energy that are not chosen yet, after a mockup on the running interface (owner, translated). See [Today](#today), Empty summary. |
| 31 Dec | Day summary and photo of the day, both themes — “The mood and the energy have to be aligned with the upper edge of the photo”, and another way to choose a photo from the gallery instead of the frame in the middle of the screen, which the owner did not like in the end; then “Yes, roll it out” to the slot that takes the photo in place (owner, translated). See [Today](#today) and [Photo of the day](#photo-of-the-day). |
| 31 Dec | Projects, both themes — “Отбивочка для целей” (owner, translated: a divider for the goals), with a line drawn above and below the row on a screenshot. The row `Goals` stands between two thin rules. See [Projects](#projects). |
| 31 Dec | Today, both themes — “Мне нравится А, но в выпадающем списке не просто иконки, а названиями режимов”, then “давай а3” (owner, translated: I like A, but with the names of the modes in the drop-down list, not only icons; let's take A3; after mockups on the running interface). Four words under the handle take the place of the grouping icons and the filter; the groupings are a menu beside the first heading. See [Today](#today). |
| 31 Dec | Large screens, Spheres — “сферы можно не прятать за шторкой а поместить на экран” (owner, translated: the spheres need not hide behind a curtain, they can stand on the screen). The list stands beside `Light & balance`, which is always in view; Spheres has no handle there. See [Spheres on the surface](#spheres-on-the-surface). |
| 31 Dec | Large screens, projects — “сделать проектные карточки в боковой панели, а на главном экране разместить нужную инфу без переключалок” (owner, translated: make project cards in the side panel, and place the needed information on the main screen without switches). The list shows projects as cards with their picture; a project is one page without tabs. See [List and shelf](#list-and-shelf) and [Project on the surface](#project-on-the-surface). |
| 31 Dec | Large screens — finished tasks of Today fold into one line, the cards of the list are 72 tall, and projects in progress are rows on Projects (owner, answers to four questions about the mockup). See [Today on the surface](#today-on-the-surface) and [Projects on the surface](#projects-on-the-surface). |
| 31 Dec | Large screens, project — “Плюсу к варианту а”, then “Показывать пять открытых задач” (owner, translated: plus one for variant A; show five open tasks). Work and history on the left, what the project is for on the right. This replaces the phone order of the project and the vision beside the pinned note, decided on 30 December. |
| 1 Jan 2027 | Large screens — the mockup of the second pass is given for the transfer into the application: “Проверяй, обновляй спеки и готовь к переносу” (owner, translated: check it, update the specs and prepare the transfer). Values marked `(proposed)` in [Large screens](#large-screens) differ from that mockup or are not decided and wait for the owner. |
| 1 Jan 2027 | Large screens — “Да по всем пунктам” (owner, translated: yes to all points). A project in the list shows a deadline only when it has passed or is at most seven days away; the head of a project shows it always; finished tasks of a past day are open; no days in the rows of Spheres for a month; seven open tasks in a tall portrait window; `Add a task` for a project without open tasks. See [Large screens](#large-screens). |
| 1 Jan 2027 | Timeline of Today, both themes — “Таки где переключатель режимов?”, then “Давай” (owner, translated: so where is the switch of modes; let’s do it) to the proposal to fix the button at the top right, directly under the tabs, with the thread scrolling under it and the rows dissolving before it. The button leaves the `Now` line. See [Today](#today). |
| 1 Jan 2027 | Stages of a project, both themes — “Мильстоуны не отмечаются в проектах”, then “Да” (owner, translated: milestones do not get marked in projects; yes) to the proposal: the circle in the list finishes a stage with one tap and is saved at once with `Undo`, `Mark finished` and `Reopen stage` need no `Save`, the look does not change. A second “Да” (owner, translated: yes) to the question whether `Make current` is to be saved at once, without `Save`, as well. See [Stages](#stages) |
| 1 Jan 2027 | Stages and status of a project, both themes — “Галочка наконец ставится, но в остальном - очень неудобная юзабилити. И так же за статусом надо далеко лезть” (owner, translated: the tick finally works, but the rest is very inconvenient, and the status is far away as well). Then “1-а согласна” with the question what the checkbox in the closed row is for (owner, translated: I agree with 1-A), and to its second round “не слишком ли много шторок? … 2 да 3 пока да” (owner, translated: are there not too many sheets? 2 yes, 3 yes for now). One row under the cover replaces the path and opens the list in place, without a circle while it is closed; the next open stage becomes current by itself; the status is a word on the cover with a menu, `In progress` too, for now. This replaces the circles of the path, `Edit stages`, the sheet `Stages` and the sheet and card of the status. See [Stages](#stages) and [Project status](#project-status). |
| 1 Jan 2027 | New stages, both themes — “Как добавить сразу несколько стадий?”, then “И задаче со стейджами тоже да” (owner, translated: how do I add several stages at once; yes to the one with the stages too) to the proposal: names are typed one after another in the list itself, without a sheet, and a pasted list makes a stage of every line. See [Stages](#stages). |
| 1 Jan 2027 | Results of a project, both themes — “Когда проект закрыт, нужно добавить возможность написать пару строк итогов - где-то под видением” (owner, translated: when a project is closed, there has to be a way to write a couple of lines of results, somewhere under the vision). See [Project screen](#project-screen). |
| 1 Jan 2027 | Idea catcher, both themes — “избавиться от шторки на шторке. И сделать полную видимость заметки. И окно для редактирования не широкой”, then “видно всю идею, а окошко редактировать нужно тоже отдельно, но не шторкой” and “возле полной заметки оставить стрелочку которая открывает редактирование” (owner, translated: no sheet on a sheet, the note fully visible, the editing window not wide; the whole idea is seen, and the window to edit it is separate but not a sheet; an arrow beside the full note opens the editing). See [Idea catcher](#idea-catcher). |
| 1 Jan 2027 | Frosted Light — “И еще в шторке проектов осталось шумное зерно на стекле” (owner, translated: noisy grain is also left on the glass of the projects panel). The project screen gets the quiet grain of the lists. See [Grain](#grain). |
| 1 Jan 2027 | Task sheet, both themes — “Вот это выглядит не как поле, которое надо заполнять, а как заголовок к полю ниже”, then “Делай а” (owner, translated: this does not look like a field to fill in but like a heading of the field below; do variant A). The title of a task stands in its own field, like the note and the names in the other forms. See [Task sheet](#task-sheet). |
| 1 Jan 2027 | Large screens — “Мне нравится вариант Д”, then “да, убираем”, “строки”, “ок”, “да, без” (owner, translated: I like variant D; yes, we remove it; rows; ok; yes, without). The summary of the day moves into the header of Today and the other screens have none; the water at the bottom goes away; tasks stay rows, not cards; Today in the list keeps its next task; the mood and the energy in the header have no dashed frames. See [Header](#header). |
| 1 Jan 2027 | Large screens — “вариант с растворением мне кажется не подходит к нашему дизайну, у нас нет растворяющихся стекол, но есть шторки, так что можно сделать по типу шторок, только не шторку”, then “Да” (owner, translated: the dissolving variant does not suit our design, we have no dissolving glass, but we do have sheets, so it can be made in the manner of the sheets, only not a sheet; yes). The glass keeps one height on every screen and its foot goes behind the bottom bar; it has no handle and is not dragged. In portrait the shelf of projects stands on the same glass. See [Geometry](#geometry). |
| 1 Jan 2027 | Habits — “Мне кажется календарь и привычки можно обьединить на одном экране, просто от тыца на привычку показываются ее данные”, then “На все да, если что - поправим” (owner, translated as combining the list and calendar on a large screen and selecting a habit by tapping it). Future days on the year map have a faint outline in both themes. |
| 2 Jan 2027 | Quick add, both themes — opens in the same small centered window as editing an idea, instead of a bottom sheet over the glass panel, eliminating the sheet-on-sheet appearance (owner, 2 Jan 2027). See [Quick add](#quick-add). |
| 1 Jan 2027 | Project main link, both themes and large screens — “Я в первую очередь искала куда добавить линк по проекту, а эти линки ощущаются как дополнительные линки по проекту”, then “Ок” (owner, translated: I was looking for where to add the project link first, and these feel like additional links; OK). `Project settings` and `New project` have a `Link` field under `Vision`; the project screen shows it under `Vision` as its host with `↗`; `Links` holds the other links and its sheet offers `Make main link`. See [Project screen](#project-screen), [Project links](#project-links) and [Project settings](#project-settings). |
| 1 Jan 2027 | Project covers and icons, both themes — “Фото заменяет встроенную обложку ок, а то что иконку и информацию закрывает - не классно”; “Иконки в кружочке не нравятся, нравятся без, но надо чтоб на светлом фоне их было видно и на темном”, then “Да” (owner, translated: photo replacing the built-in cover is fine, hiding the icon and information is not; no circle around the icon, visible on light and dark backgrounds; yes). The icon stands over photos without a circle or corner darkening, adapting ink and halo to the cropped corner; card titles wrap to two lines with equal row height; project forms show a `Cover` row with `Photo` and the four drawings, defaulting new projects to an unused drawing of the year. See [Projects](#projects), [Plate of a project without a photo](#plate-of-a-project-without-a-photo), [New project](#new-project) and [Project settings](#project-settings). |
| 1 Jan 2027 | Large screens — “Карточки а / сферы да” and “И давай сделаем сделанные задачи по умолчанию открытыми, но в настройках сделаем возможность оставить их закрытыми?” (owner, translated: cards A, spheres yes; make finished tasks open by default with a setting to keep them folded). In landscape the list shows larger project cards (variant A: nearly square photo at the left without a veil, adaptive icon over it, 2-line title and caption beside it on the glass, sharing the free height; portrait shelf keeps `212 × 60`). On Spheres `Light & balance` stands larger and above the two-column sphere list with weekday dots under each full name and no personal context line. Finished tasks (`✓ N done`) start open by default on large screens; Settings offers `Fold finished tasks`. See [List and shelf](#list-and-shelf), [Today on the surface](#today-on-the-surface), [Spheres on the surface](#spheres-on-the-surface) and [Settings](#settings). |
| 2 Jan 2027 | Today Timeline and Project history, both themes — “Мне кажется что ноут слишком крупным шрифтом. А в хистори хочется заметки как-то разграничить, мб тонкими линиями как сферы?”, then “Да” (owner, translated: the note feels too large in font size, and notes in History should be separated by thin lines like Spheres; yes). Timeline notes match Day notes (`15/22` in Frosted Light, `15.5/23` Literata in Celestial Atlas); consecutive notes of the same day in Project history are separated by a thin `1 px` Spheres-style rule below their actions. See [Today](#today) and [Project history](#project-history). |

## How to read the tables

- Baseline: a 390 × 844 px screen. `y` is counted from the top **without the status bar**, `x` from the left edge. Measured values are rounded to 1 px, text sizes to 0.5 px.
- `F` is Frosted Light, `A` is Celestial Atlas; one value covers both.
- `14/20` is size / line height, `w500` is weight, `ls` is letter spacing, `caps` is uppercase, `r` is radius.
- Values are written out and do not refer to tokens, because tokens change. A color of a sphere or a habit is data and is not listed.

## Where the panel starts

The panel (the sheet with the list) starts at a **different height on each screen, by design**: each header holds different content.

| Screen | Panel top, closed | Last element above it | Gap to the panel | Panel top, summary open |
| --- | --- | --- | --- | --- |
| Today | F 190 · A 224 | day circles | F 19 · A 15 | F 386 on an empty day, 419 with one sphere, 447 with two, 475 with three or more · A 352, 388, 419, 450 |
| Projects | 120 | row of years | F 36 · A 26 | F 343 · A 431 |
| Spheres | 98 | F title and period · A activity hairline | F open sky · A 8 | 330, see [Compact Stars](#compact-stars) |
| Menu | no panel: tiles lie on the sky (owner, 24 Dec) | — | — | — |

- The panel top is a fixed number per screen and theme. In Frosted Light the summary remains visible outside both rounded corners throughout the pull. The shading on Today, Projects and Spheres follows the arc through the full radius, even at full extension. No horizontal seam crosses the exposed corners.
- On Today and Projects the open height follows the content; the numbers above are for the listed content. On Today one more row in the summary adds F 28 · A 31; the larger photo of the day fits without moving the panel.
- Celestial Atlas Today is 34 px taller than Frosted Light because its day strip sits lower, at y 160: the bear stands at full size to the right of the title.

## Shared shell

| Element | Geometry |
| --- | --- |
| Side margin of content | 20 |
| Screen title, Today | y F 16 · A 17; F 38/1.05 w300 ls −0.7 · A Literata 41 w400 ls −0.02em |
| Screen title, Projects | y 14; F 36 w300 ls −0.6 · A Literata 37 w400 ls −0.02em |
| Screen title, Spheres | y 14; F 35 w300 · A Literata 36 w400 ls −0.02em |
| Panel | full width, bottom at the bottom bar; radius on top only: F 26 · A 16 |
| Handle zone | Today 38, Projects 36, Spheres F 48, A 42 tall. The whole zone answers a tap and a pull |
| Handle | centred pill. Today F 42 × 3.5, A 40 × 3.5; Projects 42 × 3.5 (A 40 × 3.5); 8 below the panel top. Spheres 44 × 3.5 (A 40 × 3.5), 11 below |
| Handle caption | 12/16 (Spheres 12.5), centred, 16–18 below the panel top |
| Bottom bar | 64 tall, 1 px hairline on top, side padding 20; labels 14, active w500 with an underline (A: 2 px flat brass bar) |
| "+" button | 42 × 42, x 328, y 791; icon 19, stroke 2.1; identical on every tab in both themes |
| Fade above the bar | 32; Today in Atlas 28 |

## How each theme dresses the screens

The layouts were drawn once, before the themes. Positions and sizes are the same in both themes; the parts below differ. Every screen is described under [Complete screens](#complete-screens).

| Part | Frosted Light | Celestial Atlas |
| --- | --- | --- |
| Panel and sheet | mist glass, r 26, light rim | opaque matte ink-navy paper, r 16, subtle 1 px top brass rim |
| Card, settings block, Menu tile | r 18, no frame | r 10, quiet 1 px slate hairline, flat matte with soft top light |
| Button, field, segmented control | r 14, thumb r 12 | r 10, thumb r 8 |
| Chip, switch | pill | pill |
| Icon tile | 38–40 px: r 15 | 38–40 px: r 7; a sphere uses a uniform r 10 tinted matte seal |
| Screen and sheet titles | Manrope w300 | Literata w400 (optical sizing) |
| Item titles (project, sphere, setting group) | Manrope w500 | Literata w400 |
| Large numbers | Manrope, lining figures | Literata, tabular lining figures |
| Divider between rows | 1 px, fades at both ends | 1 px quiet slate hairline (`rgba(218,229,240,.10)`), full width |
| List edge while scrolling | the text itself fades (mask), no dark strip | painted fade in the paper color |

## Motion

| Movement | Value |
| --- | --- |
| Summary panel | moves as a native list of the device: its scrolling, throw and bounce, without values of our own, in both themes. It has two places, closed and open, and always comes to rest at one of them; a tap on the handle takes it to the other |
| Summary panel under the finger | the handle, the tabs, a list that stands at its top and, while the summary is open, the whole list and the summary move the panel; it can be caught and reversed at any point; let go, it takes the place the throw leads to. A list that is scrolled away goes to its own top first |
| Summary panel past an end | gives way and bounces back as a native list. The header, the landscape, the light of the window, the stems and the summary stand still. Past the open place the shading of the summary goes on evenly down to the panel; past the closed place the panel goes over the header, and no gap opens above the bottom bar |
| Summary longer than its room | scrolls by itself first; at its end the pull goes on to the panel |
| Summary panel with Reduce Motion | a tap changes it at once; under the finger it moves as a native list |
| Bottom sheet, menu of a sphere | one movement for all, in both themes: a spring, response 300 ms, that stops without passing its goal, so that any way looks finished after about 320 ms; it starts from rest after a tap and with the speed of the finger after a pull |
| The same after a flick | response 360 to 520 ms, the longer the way is for the speed, so that after the finger it slows down and hardly speeds up; it brings along only as much speed as the rest of the way can take up softly, passes the goal by 2–3 px at most, returns once and does not swing. A sheet that leaves the screen slows down on the way and does not come back |
| Bottom sheet past its place | under the finger it goes on ever harder, never further than 8 px. It moves as it is and is never stretched: it goes on below the edge of the screen |
| Bottom sheet under the finger | follows exactly down; can be caught while it comes in; closes when pulled down more than 110 px |
| Flick of a sheet | faster than 0.35 px/ms over the last 77 ms; it decides by its direction. A finger that stood longer before it was lifted makes no flick |
| Swipe between Today and the calendar | both screens follow the finger exactly, side by side, and can be caught on the way; the way, the flick and the spring are those of a sheet, without passing the goal (proposed) |
| Backdrop of a sheet | as light as the sheet is far from its place, also under the finger |
| Handle caption | crossfades while the panel moves. Old text leaves / new one arrives, in % of the travel: Today A 36–56 / 44–64, Today F 48–60 / 56–68, both with a 2 px shift; Projects and Spheres 0–48 / 32–80, 4 px |
| Summary content | already stands behind the closed panel, fully opaque; opening the panel reveals it (owner, 30 Dec) |
| Bear, Swift | with the summary opening the bear shrinks by 21 % while its right edge stays in place, left of the Settings gear (`x 182–324, y 20–102`) and its labels 01–03 fade in the first 38 % of the travel; the swift fades from .72 to .30. With Reduce Motion the bear turns into a blind impression (owner, 30 Dec) |
| Segmented thumb | 260 ms, `cubic-bezier(.22, 1, .36, 1)`; label color 180 ms |
| Switch knob | 260 ms with a light overshoot, `cubic-bezier(.22, 1.25, .36, 1)`; track 220 ms |
| Checkbox | 200 ms with an overshoot, `cubic-bezier(.22, 1.4, .36, 1)`; fill 180 ms; the mark appears in 150 ms |
| Press | scale 0.92–0.96, 140 ms, `cubic-bezier(.2, .8, .2, 1)`; checkbox and stepper .88, chip .94, 120 ms |
| Glint | one pass along the rim of "+" (Frosted Light only, 440 ms) and across a primary button (both themes, 420 ms), `cubic-bezier(.2, .7, .2, 1)`; restarts on every tap, never covers the icon |
| Toast | slides in 260 ms, fades 200 ms, stays 3.2 s |
| Edge fades of a list | 140 ms |
| Shelf chevron, activity hairline | 160 ms; 260 ms |
| Cloud Shadow (Frosted Light) | one pass 34 s, linear; fades in over the first 16 % and out over the last 16 % |
| Light on the foil (Celestial Atlas) | Bear: one pass 29 s, wide warm glint moves during the first third, then rests. Swift: one pass 24 s, slow golden wing shimmer during the first third, then rests (owner, 29 Dec) |

- Only `transform` and `opacity` move; on Today in Frosted Light the summary is also revealed with `clip-path`. The panel keeps its height and slides behind the bottom bar.
- **Reduce Motion:** ambient movement, glints and transitions stop; the panel still follows the finger and settles at once.
- Ambient movement stops while the app is hidden or covered.

## Colors

| Role | Frosted Light | Celestial Atlas |
| --- | --- | --- |
| Base behind everything | `#324b6d`; Projects and Spheres `#344c6e` | `#0b1624` |
| Main text | `#f7fbff` | `#f5ede0` |
| Secondary text | `#dceaf7` | `#b6c4d2` |
| Captions | on the glass of a panel `#d3e2f1` (owner, 26 Dec), in sheets `#bcd0e4` | `#8395a8` |
| Accent | `#e2f2ff` | `#e8c68d` |
| Progress, time on projects | `#9ceee2` | `#e8c68d` |
| Done | `#b8ecc8` | `#8ec7b8` (patinated sage, owner 30 Dec) |
| Needs attention | `#ffd0ab` | `#e69b7a` |
| Personal feeling | `#ffd4ab` | `#e8c68d` |
| Active tab | `#f4f9ff` with a cool glow | `#e8c68d`, no glow |
| Bottom bar | `#2d4567` | `#0c1725` |
| "+" fill, icon | as the primary button, on every tab (owner, 31 Dec); icon `#ffffff` | flat matte warm brass `#e8c68d` on every tab; icon `#111e2f` (owner, 30 Dec) |
| Primary button | almost no fill, `rgba(214,234,252,.07)`, text `#ffffff`; the edge is a line of light, see [Materials](#materials) (owner, 31 Dec) | flat warm brass `#e8c68d`, text `#111e2f` (owner, 30 Dec) |
| Card on the panel | `rgba(238,248,255,.11)`, light line on top | flat matte `#18293d`, frame `rgba(218,229,240,.10)`, top highlight `rgba(248,240,226,.05)` (owner, 30 Dec) |
| Dark card: tiles and cards on the sky, cards with small text on the light part of the panel (owner, 24 Dec) | haze `rgba(244,251,255,.16)` from the side of the source, `rgba(232,246,255,.05)` at 60 %, over `rgba(46,68,98,.72)`; light line on top. Tiles of [Menu](#menu) are clear glass | as the card on the panel; tiles of [Menu](#menu) carry fine grain over `rgba(24,41,61,.94)` to `rgba(20,35,53,.96)` |
| Button of a dangerous action (owner, 24 Dec) | text `#ffd0ab`, fill 12 % and frame 34 % of it | text `#e69b7a`, fill 10 % and frame 30 % of it |
| Field | `rgba(28,44,68,.42)` | recessed `#0d1927`, frame `rgba(218,229,240,.14)` |
| Segmented track, thumb | `rgba(238,248,255,.10)`, `rgba(242,250,255,.22)`; on the open sky (All habits, calendar) `rgba(40,60,90,.70)`, `rgba(242,250,255,.18)` (owner, 26 Dec) | `#0d1927`, `#21354c` with `#f5ede0` text |
| Switch off, on | `rgba(232,246,255,.18)`, `#9ceee2` | `#1e3147`, `#8ec7b8` (patinated sage, owner 30 Dec) |
| Knob of the switch off, on | `#ffffff`, `#1d354c` | `#b6c4d2`, `#101d2e` (owner, 30 Dec) |
| Bottom sheet | from the top `rgba(52,79,111,.84)`, `rgba(40,61,90,.91)` at 37 %, `rgba(34,54,82,.95)`. At the source on the top edge, ellipse 42 % × 5 `rgba(255,249,230,.38)` gone at 90 % over ellipse 76 % × 145 `rgba(244,248,255,.13)` gone at 81 % (owner, 26 Dec). Without a blur behind it (cards of sign-in and agent access) `rgba(56,80,114,.94)` to `rgba(42,62,92,.97)` | matte ink paper `#1a2c40` to `#122031`; subtle top brass rim `rgba(236,214,176,.24)` fading to slate (owner, 30 Dec) |
| Divider | `rgba(232,246,255,.18)`, fades at both ends | 1 px quiet slate hairline `rgba(218,229,240,.10)`, full width (owner, 30 Dec) |
| Stepper body, buttons, value | `rgba(238,248,255,.10)`, `rgba(242,250,255,.22)`, `#9ceee2` | `#0d1927` with frame `rgba(218,229,240,.12)`, `#21354c`, `#e8c68d` |
| Toast | `rgba(46,68,98,.94)`, frame `rgba(240,249,255,.28)` | `#1b2d42`, frame `rgba(218,229,240,.16)` |

## Materials

Layers from back to front. One light runs through a whole theme, and in Frosted Light one grain. Shadows are written as `x y blur`.

### Light

Every screen of Frosted Light has one source. Its place is one number on a scale from −1 (left) to 1 (right), and every haze, glow, rim, highlight and shadow follows from it; nothing has a direction of its own (owner, 26 Dec). Sheets opened over a screen take the light of that screen.

| Screen | Source | Place | x of the light |
| --- | --- | --- | --- |
| Today, project screen, other secondary screens | the window, high on the right | .68 | 80.6 % |
| Projects, Spheres, Menu, sign-in | the low sun of their horizon | .05 | 52 % |

Calculated from the place `a`: x of the light 50 % + 45 % × a; haze runs from the source, 180° + 66° × a; shadows fall aside by 14 px × a at full strength. Offsets below are written for .68; on the screens with a low sun they are close to 0. Celestial Atlas has no window light: its relief is lit from straight above, and a slow light runs over the foil ([Motion](#motion)).

| Part of the light | Today | Project screen and other secondary screens |
| --- | --- | --- |
| Source | x 80.6 % of the width | same |
| Lies | over the lake, the shore and the stems behind it, under the nearest stem; ends at the edge of the panel | over the sky; ends at the edge of the panel |
| Warm pool | ellipse 55 × 28 % at y 4 %: `rgba(255,233,203,.35)`, gone at 80 %. A second one 42 × 23 % at y 40 %: `rgba(255,225,182,.24)`, gone at 75 % | ellipse 72 × 40 % at y 10 %: `rgba(255,232,202,.30)`, `rgba(212,238,255,.10)` at 48 %, gone at 76 % |
| Beam | 68 % wide, 96 % tall, begins 16 % above the screen, turned −22.4° around its top; `rgba(255,240,218,.18)`, `rgba(214,238,255,.07)` at 44 %, gone at 78 %; blur 16, opacity .54 | same width, turn and blur, opacity .85; 88 % tall, begins 14 % above; `rgba(255,240,218,.15)`, gone at 74 % |
| Shade on the far side | ellipse 68 × 72 % at x 18.7 %, y 54 %: `rgba(16,30,54,.26)`, gone at 72 % | none |
| Cloud Shadow | two lobes `rgba(14,28,50,.36)` and `rgba(18,34,58,.28)`; strength by height: .92 at the top, .85 at 48 %, .18 at 68 %, gone at 88 % | none |
| Shadows | fall 9.5 px to the left at full strength; softness 3.55 % of the width, at least 12: 13.8 at 390 | same |

No shade lies under the day strip of Today: it takes the lightness away from the screen (owner, 26 Dec). Its letters and numbers are white, w500, without a text shadow (owner, 26 Dec).

Projects, Spheres and Menu have no window light and no Cloud Shadow. The light of Projects and Spheres is the warm glow inside the glass under the sun. A soft shade lies on their sky behind the words of the header: Projects ellipse 200 × 44 at 78 / 94, `rgba(32,50,78,.36)`; Spheres 220 × 52 at 88 / 46, `rgba(32,50,78,.32)`; both gone at 78 %.

**Diffuse lake reflection (owner, 26 Dec).** Frosted Light on Today, Projects and Spheres only. Keep the existing horizon, shore and stems. Soften the lake image below the waterline with blur 4, masked from zero at the shore to full at 16, full through 95, zero at 175. This belongs to the artwork, separate from the single panel blur. Keep the lake reflection itself free of ripple strokes and animated highlights. The [tap ripples](#tap-ripples) belong to the chart alone.

From front to back over the landscape, below the treeline and window light. Offsets in px from the waterline, positive downward. Ellipse radii in px, fading from the centre to transparent at the edge.

- All three: at the light source x, 142 × 103 at +32 `rgba(255,230,200,.14)`, then 164 × 57 at −16 `rgba(255,216,183,.29)`.
- Today: sky gradient 160°, transparent at 4 %, `rgba(22,51,86,.31)` at 23 %, transparent at 38 %.
- Projects: 92 × 46 at 79 % / +14 `rgba(21,51,82,.40)`, then 102 × 70 at 46 % / +48 `rgba(175,223,246,.05)`.
- Spheres: 120 × 40 at 51 % / +21 `rgba(15,46,78,.53)`, then 180 × 100 at 33 % / +86 `rgba(164,227,249,.06)`.
- No text shadows on the Projects summary period buttons or Spheres constellation labels.

**Independent reflection layer (owner, 26 Dec).** On Projects and Spheres, composite the reflection above the landscape and below the moving glass. It takes its colours and position from the sky, light and waterline. Keep it separate from both the landscape artwork and the panel fill. The same reflection continues from exposed water under the glass and stays aligned with the shore as the panel moves.

For design studies the reflection can be hidden or replaced. Vary its saturation independently of its shape (width, curvature, extent and mask), opacity and softness. Keep the underlying scene and the glass tint, blur, grain and edge unchanged across trials. The northern reflection follows the curve of the sky reflected in the lake. Shift the warm part toward light aquamarine (185°), soften by 15 px, saturation 1.1, opacity .74. Mask strength from the waterline to the bottom: zero at the shore, .24 at 10 %, full at 29 %, .72 at 58 %, zero at 96 %.

### Grain

A still texture of equal numbers of black and white specks. It never moves with the content and is not animated.

| Theme | Today | Other screens |
| --- | --- | --- |
| Frosted Light | above the bottom bar, including the text, at 28 % strength (owner, 27 Dec); speck .67 px, source opacity 0–5.1 %, 2.5 % on average | on every panel, bottom sheet and the bottom bar, at 24 % strength (owner, 26 Dec for lists and sheets, 1 Jan 2027 for the glass of a project; the other panels and the bar follow as one grain, proposed); speck .67 px (owner, 25 Dec; drawn 1), source opacity 0–3.5 %, 1.8 % on average; tile 120 × 120 |
| Celestial Atlas | none: clean matte paper (owner, 31 Dec) | none |

### Frosted Light: mist glass

| # | Layer | Drawn as |
| --- | --- | --- |
| 1 | Sky, Today | vertical, by `y`: 0 `#294164`, 119 `#45658c`, 232 `#7899b8`, dawn 310 `#edd0ba`, 328 `#6b8aa9`, 437 `#476688`, 662 `#2e486a` |
| 1 | Sky, Projects | 0 `#2b4366`, 70 `#486990`, 108 `#7fa0be`, dawn 124 `#ecd0b9`, 136 `#7b9ab8`, 240 `#4f7092`, 390 `#3a577a`, 500 `#2c4566` |
| 1 | Sky, Spheres | 0 `#2b4366`, 62 `#486990`, 98 `#7fa0be`, dawn 111 `#ecd0b9`, 131 `#6c8cab`, 328 `#466688`, 593 `#345072`, 780 `#283f5e` |
| 1 | Sky, secondary screens | 0 `#2b4366`, 118 `#486990`, 219 `#7898b7`, 464 `#446385`, 844 `#2a4262`; no dawn, no landscape |
| 2 | Landscape | the same lake on all three screens: shore at y 329 on Today, 128 on Projects, 113 on Spheres; treeline on the waterline, umbel stems at the right edge, aurora, faint stars. Today has four stems: two far ones (blur 1.65), a near one (.86) and the nearest one (.48). On Projects, Spheres and Menu there are two, faint: 32 %, blur 1. Aurora, stems and lights move slowly on Today and, by decision (owner, 22 Dec), on Projects and Spheres |
| 3 | Light, Cloud Shadow | see [Light](#light) |
| 4 | Blur | the picture behind the panel blurred by 16 px once, saturation 1.3 on Today and 1.25 on Projects and Spheres (owner, 26 Dec); on Today three stems are drawn again on the blurred lake: the two far ones, and the near one at 78 %. Secondary screens have no blur layer. Behind a bottom sheet 36 px, saturation 1.2. Behind Menu tiles 2 px, saturation 1.3, brightness .8 (owner, 27 Dec) |
| 5 | Glass body, Today (owner, 26 Dec) | glow at the source: ellipse 90 × 30 %, `rgba(255,240,218,.16)`, gone at 70 %, over smoky blue: `rgba(40,61,91,.74)`, `rgba(40,60,90,.72)` at 20 %, `rgba(42,63,93,.66)` at 45 %, `rgba(40,60,90,.80)` |
| 5 | Glass body, secondary screens (owner, 26 Dec) | the same glow, over `rgba(40,61,91,.72)`, `rgba(40,60,90,.72)` at 45 %, `rgba(40,58,86,.82)` |
| 5 | Glass body, Projects and Spheres (owner, 26 Dec) | over the reflection, from the top `rgba(27,48,74,.56)`, `rgba(27,48,75,.62)` at 35 %, `rgba(32,52,81,.72)` |
| 5 | Bent edge, Today, Projects and Spheres (owner, 31 Dec) | Thin 6 px strip following the rounded top. Sample the lake with the independent reflection where present, shifted inward along the normal by 18 × (1 − t)² px, where t is the distance from the rim divided by 6. Opacity is .64 × (1 − t)^1.25 × ny^1.65, where ny is the vertical component of the inward unit normal. A narrow warm highlight faces the sun. Fade down both corners. The refracting layer is at 60 % opacity. Outside the arc the background continues uninterrupted. Recompute the sampled area as the panel moves. |
| 6 | Nearest stem, Today | in front of the glass and of the sheen, sharp (.48), 42 % (owner, 26 Dec); the text of the list lies over it. The fireflies stay above the panel |
| 6 | Sheen | under the top edge at the source: Today ellipse 68 × 24 %, `rgba(255,244,228,.16)`, `rgba(212,238,255,.05)` at 55 %, gone at 78 %; secondary screens 68 × 22 %, gone at 76 %. None on Projects and Spheres |
| 7 | Pearl edge, secondary screens | 1.25 px along the top edge, thinning out in the rounded corners; the sides have no line (owner, 25 Dec; drawn as a ring). Brightness runs around the panel from 44.9°: warm `rgba(255,250,240,.92)` facing the light, `rgba(244,250,255,.50)` 36° further, `rgba(220,240,255,.06)` at 84°, cool reflection `rgba(182,222,252,.22)` at 178°, `.04` at 232°, `rgba(244,250,255,.44)` at 322°. |
| 7 | Thickness, secondary screens (owner, 26 Dec) | inside the panel: line 1 px `rgba(255,250,240,.34)` under the top edge, light bevel `0 7 9 −6 rgba(255,244,226,.42)`, dark line `0 17 16 −13 rgba(37,50,82,.45)` |
| 7 | Edge, Today, Projects and Spheres | even top line 1 px `rgba(245,248,255,.34)`, no ring, inside `0 8 10 −9 rgba(202,235,255,.35)` (owner, 31 Dec) |
| 8 | Panel shadow (owner, 31 Dec) | Today, Projects and Spheres `0 −5 16 rgba(45,70,104,.21)`; secondary screens `−3.3 −3 10 rgba(37,50,82,.30)` and `−7.1 −10 22 rgba(45,70,104,.22)` |
| 9 | List edges | the text itself fades. Today: 6–32 px at the top, 22 px at the bottom. Projects and Spheres: 0–14 px at the top only. Project screen: 0–14 and 18 px. A painted 32 px strip lies above the bottom bar; on `Timeline` it is 76 tall while the pill `↓ Now` stands on it |
| 10 | Bottom bar | opaque, top line `rgba(255,255,255,.15)`, Today `.16` |

### Celestial Atlas: editorial ink-navy paper

| # | Layer | Drawn as |
| --- | --- | --- |
| 1 | Night paper | deep ink-navy `#0b1624` with subtle vertical gradient (`#0b1624`, `#0f1d2e`, `#0a1421`; secondary `#0b1624`, `#122132`, `#0b1624`) |
| 2 | Engraving | Bear on Today, about 180 × 104 at x 144–324, y 26–130 (x 182–324, y 20–102 with Day summary open), between the title and the Settings gear and never under the gear, over quieter coast (`opacity .42`) and faint chart marks (`opacity .22`, fading on pull), with a wide warm foil glint and soft golden screen-blended halos around its 10 stars; Swift on Projects at x 195–372, y 20–120, at 72 % (owner, 31 Dec), with top light `#fff4c9b0` and a slow golden wing shimmer; star chart on Spheres. Secondary screens have none (owner, 29 and 30 Dec) |
| 3 | Panel paper | opaque matte vertical gradient `#132234` to `#0f1c2c` across all panels; sheets `#1a2c40` to `#122031` (owner, 30 Dec), without grain (owner, 31 Dec) |
| 3 | Paper under the day strip | lies over the engraving of the sky |
| 3 | Paper of the day summary | `#162639` → `#111f30` → `#0d1927`; continues behind the rounded corners of the panel |
| 4 | Lines on the paper | faint engraved lines over the paper. Today: circles of an astrolabe around 447 / 278 of the panel. Projects and Spheres: faint arcs. Day summary: circles around the dial. Secondary screens have none |
| 4 | Brass edge | 1 px restrained warm rim on top, `rgba(236,214,176,.22)` |
| 5 | Panel shadow | `0 −8 24 rgba(3,9,18,.36)` |
| 6 | Bottom bar | opaque ink `#0c1725`, top line `rgba(218,229,240,.10)` |

No blur and no transparency in the Atlas panel; opaque Atlas preserves its surfaces under Reduce Transparency.

### Edges and shadows of parts

Fills are in [Colors](#colors). A top line is the first 1 px of the part itself, on its very edge; a part without a frame has nothing outside this line.

| Part | Frosted Light | Celestial Atlas |
| --- | --- | --- |
| Handle of the panel | `rgba(205,228,248,.44)`, `rgba(248,253,255,.96)` in the middle | matte neutral slate `rgba(182,196,210,.44)`, no shadow (owner, 30 Dec) |
| Spark on the panel edge | 1 px, 44 % of the width, `rgba(235,248,255,.65)` in the middle; runs to the right while the panel is pulled | same, `#fff0c778` |
| "+" | as the primary button, without a shadow | flat matte warm brass `#e8c68d`, shadow `0 2 10 rgba(3,9,18,.36)`, no inner ring (owner, 30 Dec) |
| Primary button | line of light 1.5 px `rgba(236,247,255,.88)` along the whole edge, inner glow `0 0 12 rgba(190,224,252,.34)`, outer glow `0 0 14 rgba(176,220,252,.26)`; no shadow and no highlight (owner, 31 Dec) | flat matte warm brass `#e8c68d`, shadow `0 2 10 rgba(3,9,18,.32)`, no border (owner, 30 Dec) |
| Secondary button | top line `rgba(246,252,255,.18)` | flat ink fill `#18293d` with quiet frame `rgba(218,229,240,.14)` (owner, 30 Dec) |
| Card | top line `rgba(246,252,255,.26)`, Projects .28 | flat matte `#18293d`, quiet frame `rgba(218,229,240,.10)`, subtle top highlight `inset 0 1 0 rgba(248,240,226,.05)` (owner, 30 Dec) |
| Field | top line `rgba(246,252,255,.16)` | recessed `#0d1927`, quiet frame `rgba(218,229,240,.14)`, no inset shadow (owner, 30 Dec) |
| Large field that takes the caret by itself: Quick add, note editor | frame 1 px `rgba(246,252,255,.30)` instead of the line of the accent color (owner, 25 Dec) | frame `rgba(232,198,141,.55)` on focus (owner, 30 Dec) |
| Segmented thumb | top line `rgba(255,255,255,.24)`, shadow `0 2 6 rgba(6,16,30,.22)` | recessed track `#0d1927`, flat matte thumb `#21354c` with soft top highlight `inset 0 1 0 rgba(248,240,226,.07)` (owner, 30 Dec) |
| Chosen chip | ring 1 px of the progress color | smooth surface without relief, fill `#21354c`, ring 1 px of the progress color, text `#f5ede0` (owner, 30 Dec) |
| Switch | track pressed in `0 1 3 rgba(6,14,26,.34)`; knob `0 2 5 rgba(6,14,26,.35)` | flat matte tracks `#1e3147` (off) and `#8ec7b8` patinated sage (on); knob `#b6c4d2` (off) and `#101d2e` (on) (owner, 30 Dec) |
| Selected day of the strip | frame `rgba(255,255,255,.88)`, `−1.7 2 6 rgba(12,26,48,.34)`, inner warm light `1.3 1 4 rgba(255,250,240,.46)` | clean solid warm brass `#e8c68d`, number w600 `#101d2e`, no coin ring or bevel; unselected today has a thin 1.5 px `#e8c68d` ring (owner, 30 Dec) |
| Photo of the day | outline 1 px `rgba(244,251,255,.42)`; `−1.7 2 4 rgba(10,22,42,.34)` and `−5.5 7 10.8 rgba(10,22,42,.42)` | flat outline `rgba(218,229,240,.16)`, no shadow (owner, 30 Dec) |
| Project cover | `−3.3 6 18 rgba(10,22,42,.36)`; the lower 70 % darkens to `rgba(12,24,42,.82)` | straight downward `0 6 18 rgba(5,12,22,.45)` (owner, 26 Dec); same lower darkening |
| `↓ Now` | `rgba(48,72,104,.94)`, frame `rgba(240,249,255,.36)`, `0 4 14 rgba(12,24,44,.32)` | `#1b2d42`, frame `rgba(236,214,176,.28)`, `0 4 14 rgba(3,9,18,.48)` |
| Star of "Now" | glow 7 px `rgba(255,214,166,.88)` | warm soft golden halo (`#fff1bd`, `#ffbd55`) |
| Bottom sheet | outside `0 −3 14 rgba(37,50,82,.19)` and `0 −16 42 rgba(45,70,104,.34)`. Inside top line `rgba(245,248,255,.38)`, light bevel `0 6 7 −6 rgba(202,235,255,.36)`, dark line `0 10 9 −8 rgba(37,50,82,.24)` (owner, 26 Dec), screen behind `rgba(6,14,28,.54)` | subtle top brass rim `rgba(236,214,176,.24)` fading to slate, outside `0 −14 44 rgba(3,9,18,.52)`; matte neutral handle `rgba(182,196,210,.44)`; screen behind the same (owner, 30 Dec) |
| Toast | `0 12 30 rgba(4,12,24,.45)`, top line `rgba(246,252,255,.22)` | ink fill `#1b2d42`, quiet frame `rgba(218,229,240,.16)` (owner, 30 Dec) |
| Active tab | glow 12 px `rgba(176,220,252,.55)` | 2 px flat warm brass bar `#e8c68d` (r 2), no shadow and no text glow (owner, 30 Dec) |
| Text over the picture | Today header `0 2 10 rgba(20,36,60,.36)`, the years of Projects also `0 1 3 rgba(20,36,60,.50)` (owner, 26 Dec), list `0 1 4 rgba(18,34,56,.34)`; titles of Projects and Spheres `0 2 12 rgba(24,40,66,.26)` | titles of Projects and Spheres `0 1 8 rgba(8,18,34,.45)` |

**Reduce Transparency:** light, Cloud Shadow, blur, sheen, pearl edge and bent edge go; the tiles of Menu are plain dark cards; the Frosted panel is solid `#385174`, cards on Projects `#425e84`, "+" `#385174`. Opaque Celestial Atlas keeps its normal surfaces (owner, 30 Dec). **Reduce Motion:** light, glass and grain stay, Cloud Shadow stops.

Instruments of the summaries are described with their screens: bar of light and dial on [Today](#today), halo and sextant on [Projects](#projects), [Compact Stars](#compact-stars) on [Spheres](#spheres).

## Other phone sizes

- Text, rows, buttons and gaps keep their size on every phone. Only widths stretch: content fills the screen minus the 20 px margins.
- The artwork scales with the width.
- A taller screen shows more of the list; the panel starts at the same height.
- Narrow phones shrink these parts only:

| Width | Changes |
| --- | --- |
| up to 375 | dial 124; Timeline thread at x 30.5, text at x 49 |
| up to 345 | title 36 on Today, 32 on Projects, 30 on Spheres; dial 114; sextant 134 × 76, halo 88; feeling stops 23; Timeline thread at x 25.5, text at x 42; bottom bar labels 13 |

- The photo of the day has its own sizes, see [Today](#today).
- On a low screen the panel starts higher. Today, below 712 px: F 166, A 188, bottom bar 54. Below 640 px: Projects 92, Spheres 76, bottom bar 52.

## Large screens

An iPad and a desktop browser, Frosted Light only; Celestial Atlas has no drawing yet. Behavior and the open questions: [design-spec.md §2.4](design-spec.md#24-large-screens).

Approved by the owner on 30 December 2026; the list, Today, Projects, a project and Spheres were redrawn in a second pass, given for the transfer on 1 January 2027. The header of Today, the height of the glass and the shelf follow the third pass, accepted on 1 January 2027.

Everything this section does not name keeps its size, type, color and material from the phone: rows, habits, buttons, sheets, menus, the toast.

### Window and layout

| Window | Layout |
| --- | --- |
| narrower than 744, or lower than 600 (a phone on its side) | the phone column of 440 (owner, 30 Dec) |
| from 744, portrait, or narrower than 1024 | one surface, the shelf on its foot |
| from 1024, landscape | the list on the left, the surface on the right |
| lower than 712 | the same layout with lower parts, see the last column below |

An iPad window of any size follows the same rows: half of a landscape iPad (590) is the phone column.

### Geometry

The list, the surface and the bottom bar stand still on every route; only the content of the surface changes (owner, 24 Dec).

| Part | Landscape | Portrait | Landscape lower than 712 |
| --- | --- | --- | --- |
| Side margin | 20 | 20 | 20 |
| Gap between the list and the surface | 12 | – | 12 |
| List and surface begin | 100 | the surface at 172, because the summary of the day has a line of its own; the same on every route | 88 |
| List | 30 % of the width without margins and gap (owner, 30 Dec: about 30 / 70) | shelf, 73 tall with its hairline, on the foot of the surface | as landscape |
| Surface | the rest | full width without margins | as landscape |
| Bottom bar | 64, full width | 64 | 54 on every route |

The glass of the list and of the surface has one height on every route and with any content. Its foot goes behind the bottom bar; only the upper corners are round and it does not fade out (owner, 1 Jan 2027).

Checked frames, left–right × top–bottom:

| Window | List | Surface, as far as it is seen | Bottom bar |
| --- | --- | --- | --- |
| 1180 × 820 | 20–358 × 100–756 | 370–1160 × 100–756 | 756–820 |
| 820 × 1180 | 20–800 × 1043–1116 | 20–800 × 172–1116, its content to 1043 | 1116–1180 |
| 1440 × 900 | 20–436 × 100–836 | 448–1420 × 100–836 | 836–900 |
| 1133 × 660 | 20–344 × 88–606 | 356–1113 × 88–606 | 606–660 |

The safe areas of the device are added at the top and at the bottom.

### Header

- **Today:** title at y 14, date with its chevron at y 60, both 24 from the left edge, over the list. The Settings gear stands at the right margin, in the place it has on Menu (owner, 30 Dec). The day strip is 34 % of the window wide, 332 to 440, y 20 (12 in a low window), 12 to the left of the gear, with a soft dark veil behind it.
- **Summary of the day, Today only** (owner, 1 Jan 2027, variant D): photo with mood, energy and facts, then the time. It is about the shown day. Contents, states and taps are those of the [summary of Today](#today), without its heading.

| Part of the summary | Landscape | Portrait |
| --- | --- | --- |
| Place | y 16, from x 246 to 96 before the day strip, at most 540 wide; two columns 1.1 / 1 | a line of its own at y 98 between the margins of 24; the time is 265 wide at the right |
| Photo | 62, r 18 | the same |
| Mood, energy, facts | lines of 24 one under another, level with the top of the photo (owner, 31 Dec); mood 19. Empty `+ Mood` and `+ Energy` have no dashed frame (owner, 1 Jan 2027). The line `1 task` appears under them and moves nothing | the same |
| Time | one line of 44 with the total, `tracked` and a chevron at its right end, under it the bar of light. Under 1100 wide the total is 21; `tracked` leaves when a long total has no room for it | the same |

- **Details of the time:** a tap on the total opens the shared menu 12 under it, at its right edge and 24 inside the window: 306 wide, at most 385 tall, then it scrolls. Headings `Time by sphere` and `Tasks` (`Tasks and habits` when timed habits are included), rows of the phone; the title of a task is shown whole. A tap outside, Escape or the total closes it. Without time and tasks there is no chevron and nothing opens.
- No title of a day (`Yesterday`, `Wednesday`) reaches the photo, and the photo does not cover the touch area of the date.
- **Projects, Spheres, Menu:** the title in the same place, the controls at the right margin.
- **Project and other screens with Back:** Back and the actions stand 8 above the surface, at its edges. On All habits Back, the title, the grouping and `+` share that line.

### List and shelf

- **Today** comes first: icon 40, title, one quiet line `4 left · Water seedlings`, the number of open tasks of today and the next one (owner, 30 Dec). With none left: `All done`; on a day without tasks: `Nothing planned for this day.` (proposed). Chosen, it is a card; otherwise it has no fill.
- **Projects** follow as cards with their picture (owner, 31 Dec), in the order of the Projects screen: in focus, then in progress. Finished and frozen projects are not in the list; when one is open, no card is chosen.

| Card of a project | Landscape | Shelf |
| --- | --- | --- |
| Size | the width of the list without 8 at each side; cards share the free height below Today between 88 and 118 tall (owner, 1 Jan 2027) | 212 × 60 |
| Gap, radius | 8, r 18 | the same |
| Picture | the cover photo or [plate](#plate-of-a-project-without-a-photo), 106 wide at the left without a veil (variant A, owner, 1 Jan 2027) | 60 wide at the left, no veil |
| Icon | 20 at 8 / 8 over the picture, adapting ink and halo to the cropped top-left corner without a circle (owner, 1 Jan 2027) | 20 at 6 / 6 |
| Text | on the card glass beside the picture, padding 8 / 10: name w500 up to two lines with an ellipsis, caption in one line below | padding 0 / 8, both one line with an ellipsis |
| Open project | light outline of 1 px in full ink around the card | the same |

- **Line under the name:** `Next · Water seedlings`; without a next step `Choose the next step`; without open tasks `Add a task` (owner, 1 Jan 2027). A deadline that has passed or is at most seven days away takes its place, in the words of the [project screen](#project-screen); a passed one in `#ffdcad`. A later deadline does not hide the next step (owner, 1 Jan 2027).
- **Landscape:** Today stands still and only the projects scroll under it. While there is more below, the lower 47 dissolve; at the end of the list nothing does. The open project is scrolled into view.
- **Shelf:** stands on the glass of the surface behind a hairline `rgba(214,235,255,.2)`, without a panel of its own (owner, 1 Jan 2027). Nothing of the surface scrolls under it. Today and the projects scroll sideways together and dissolve at the right; the card of the open project comes to the middle.

### Surface

- **Panel:** the glass of the phone with its upper corners round. Like the panel of the phone it goes on behind the bottom bar, but it is not dragged.
- **Veil at the right edge:** from 55 % of the width `rgba(27,48,74,0)` to `.42`, so that times and dates stay readable over the sun.
- **Handle of the summary:** Projects only. The summary of Today stands in its header (owner, 1 Jan 2027), the one of Spheres stands above the list (owner, 1 Jan 2027).
- **Text and touch:** a button that is only text keeps its text on the edge of its column; the touch area of 44 grows outward from it (proposed).
- **Open summary of Projects:** opens inside the surface, beside the list; the panel goes down behind the bottom bar, in portrait behind the shelf.
- **Timer:** its panel lies over the lower end of the surface and never covers the bottom bar or the shelf.
- **Menu:** its tiles stand on the same surface; padding 20.

### Today on the surface

- The tabs of the phone, 32 apart, stand together at the left (proposed).
- **`All` and `Tasks` in Parts of the day** share one row of a task. `All` puts the habits and the day notes beside the tasks; `Tasks` gives the tasks the full width.

| Part | Geometry |
| --- | --- |
| Columns of `All` | tasks and habits 3 : 2, under 1100 wide the habits keep 265; 16 (12), a hairline, 16 (12) between them |
| Part of the day | padding 6 / 8, r 16, 6 between parts, 2 in a low window, 24 in a portrait window from 960 tall; an empty part is absent |
| Name of the part | in a column of 104 at the left, 11/16 caps, level with the title of the first task; the menu of the modes stands under the first name |
| Current part | card with the fill `rgba(201,230,255,.09)` and a top light `rgba(239,250,255,.15)`; its name takes the full ink and a dot of 4 (owner, 30 Dec: softly) |
| Task | the row of the phone, not a card (owner, 1 Jan 2027), at least 54 tall, 48 in a low window; the title is shown whole, in as many lines as it needs; the time and the timer stand in one column at the right edge |
| Finished tasks | one line under the last part, 48 tall: `✓ 2 done`, at the right the time they took and a chevron (owner, 31 Dec) |
| `From Inbox ›` | under the finished tasks, 44 tall |
| `Habits` | the first heading of the right column, rows of the phone |
| `Day notes` | 12 under the habits, above them the hairline; `+ Note` at the right edge |
| No tasks | the words of the phone at the left edge of the column; the habits stay beside them |

- **Finished tasks** of all parts share that line and start open by default (owner, 1 Jan 2027); a tap folds or opens them in place, and a tap on a check returns the task to its part. `Fold finished tasks` in [Settings](#settings) keeps today's line closed by default, while a past day still starts open (owner, 1 Jan 2027).
- **`Habits`** pairs the list with the [chosen habit](#habits-beside-the-list) outside Timeline. **`Notes`** keeps the phone list.
- **By project, By sphere, Now and Later, Timeline:** the content of the phone. Now and Later stand in two columns that scroll together with the surface (proposed). `↓ Now` of Timeline stands in the middle of the surface.

### Projects on the surface

| Part | Geometry |
| --- | --- |
| `In focus` | one card over the full width for each project, 65 tall, r 16, padding 10 / 12: name, under it the line of the project, at the right the columns, the star 22 at the right edge |
| `Goals` | the row of the phone between its two rules, 16 under the last card |
| `In progress · 2026` | rows 58 tall (owner, 31 Dec: rows): icon 19, name, the line of the project; no picture, because the list beside it already shows it |
| Columns | `Stages` 68 wide (`1 / 4`, without stages `–`; the column is absent while no shown project has stages) and `Last active` 90 wide (`Today`, `2 d ago`), named once above the rows; in `In focus` they stand at the same x (proposed) and carry their name under the value |
| Line of a project | the one of its card in the list |

- `+ New project`, the shelves, the boards of other years, the filter and the summary behind the handle keep the content of the phone. A long press still picks up a row to reorder it.

### Project on the surface

One page without tabs (owner, 31 Dec): the left column is the work and its history, the right one is what the project is for.

**Head**

| Element | Geometry |
| --- | --- |
| Place | padding 20 of the surface, the head at least 14 above and below its content, a hairline under it |
| Name | F Manrope w300, 23 to 31 with the width of the surface, two lines at most; as wide as the left column |
| Line under the name | 13: the status with its menu, as on the cover of the phone but without a background (proposed), the deadline in the words of the [project screen](#project-screen), and `View cover` for a project with a photo, in the accent color (owner, 1 Jan 2027: the deadline; proposed: `View cover` here) |
| Stages | the row of [Stages](#stages) as wide as the right column, or `+ Add stages` in its place. Its list opens as a card at the top of the right column, so the name and `Next step` keep their places (proposed) |
| Cover | not in the head of a project in progress; its picture stands in the list |

**Columns:** about 60 / 40, gap 28 (433 and 289 at 1180). Both scroll with the surface.

| Left column | Geometry |
| --- | --- |
| `Next step` | section label in `#a7f3e5`, at the right `Change ⌄`, without a next step `Choose the next step ⌄` |
| Card of the next step | 44 tall, r 16, fill from `rgba(113,212,206,.21)` to `rgba(178,216,255,.09)` at 112°, frame `rgba(160,244,230,.33)`; check, name 18 w500, day of the task |
| `Tasks · 7` | the number of open tasks without the next step; beside it `Show 2 more ⌄` or `Show fewer ⌃`, at the right edge `+ Add task` |
| Tasks | card r 18, rows 46. Five open tasks (owner, 31 Dec); seven in a portrait window from 1000 tall (owner, 1 Jan 2027) |
| `✓ 3 done` | under the card, 44 tall, tasks finished today; open by default, folded when `Fold finished tasks` is on in [Settings](#settings) (owner, 1 Jan 2027) |
| `History` | section label; at the right in the same line `+ Note`, `Latest ↑`, `Notes only` |
| Day of the history | the date in a column of 90, the entries beside it on the baseline of the date (proposed) |
| Pinned note in the history | one line `Pinned note ↗` to its card, with `Edit` and `Unpin` in the same line (proposed); under `Notes only` its full text |

| Right column | Geometry |
| --- | --- |
| Goals the project leads to | above the vision, the lines of the [project screen](#project-screen) (proposed) |
| `Vision`, `Results` | 17/24, no card; a tap edits it. The main link of the project stands directly under `Vision` when set (owner, 1 Jan 2027) |
| `Pinned note` | card r 18, padding 12 / 14, 14/20 with its photo; `Edit` and `Open in history ›` |
| `Habits` | rows of the project screen |
| `Links` | section label with `+ Link` at the right edge, the rows of [Project links](#project-links) |

**Behavior of the lists**

- **Next step:** `Change ⌄` opens a menu of the open tasks with `Clear next step` at its end; long press on a task and `Make next step` in its sheet stay. A finished next step goes to the finished tasks, its card disappears and the heading asks to choose another one.
- **Finished tasks** leave the list at once, so five open tasks stay in view. Opening `✓ 3 done` brings its rows into view (proposed); a tap on a check returns the task.
- **New task:** the list opens, scrolls to the new row and lights it for 2100 ms. A jump into the history lights its entry for 1150 ms. With Reduce Motion the row is scrolled into view without the light (proposed).
- **Task:** at its right end a calendar 16 with the day (`Today`, `Sat, 2 Jan`, `No date`), then `→ Today` in the accent color, 16 apart, both 44 tall. `→ Today` is absent on a task of today (owner, 30 Dec). The day opens the month picker, in a small menu of 254 under it (owner, 30 Dec). A repeating task has only its day, and the day opens the task sheet, which asks about one day or the series; a frozen project has no `→ Today`, because Today hides its tasks; a finished task has neither (owner, 30 Dec). The toast says `Added to Today` or `Moved to Sat, 2 Jan`, with `Undo`.

**States**

| State | Look |
| --- | --- |
| New project | `+ Add a task` in the card of the next step, at least 52 tall; `+ Add vision`, `+ Link`, `+ Note`, `+ Add stages` in their places |
| No next step, but open tasks | `Choose the next step ⌄` in the heading, no empty card |
| The next step is the only open task | no card of tasks and no count, `+ Add task` stays |
| Frozen or ended | the cover or the plate of the phone as wide as the left column, the stages beside it. No `Next step` heading without a next step (proposed). An ended project has no `+ New stage`, `Change ⌄` and `+ Add task` |

### Spheres on the surface

| Part | Geometry |
| --- | --- |
| Layout | `Light & balance` larger and centered above the list, spheres below in two top-down columns, column gap 32 (owner, 1 Jan 2027) |
| `Light & balance` | label 11/16 caps in the middle, 20 from the top of the surface, under it [Compact Stars](#compact-stars) up to 500 wide |
| Heading of the list | `8 active spheres` 12 above the two columns; no personal context label and no weekday initials header |
| Row | at least 54 tall: icon 32, full sphere name with seven dots of the shown week directly under it (no personal context line), `···` 44 × 44, bottom 1 px rule |
| Dots | 7, 14 apart. An active day has the color of the sphere with its glow, a past day without activity a quiet fill, a coming day a dashed outline |
| `+ New sphere` | 44 tall under the two columns |

- There is no handle and no button that closes the summary (owner, 31 Dec); the button that returns from a chosen star to all of them is shown only while a star is chosen (proposed). A choice of a star, its details and the period work as in [Compact Stars](#compact-stars).
- **`Month`:** the dots are absent, because a month does not fit seven of them (owner, 1 Jan 2027).
- Eight spheres and `+ New sphere` fit a landscape iPad without scrolling.

### Calendar on the surface

Drawn and approved on 30 December 2026. It takes the place of Today on the surface: the list with `Today` chosen, the landscape and the bottom bar stay in view and in use. Texts, states of a day and taps are those of the [Calendar](#calendar) of the phone.

| Part | Geometry |
| --- | --- |
| Title `Calendar` | in the place of the title of Today, 38 w300; the day strip and the gear give way |
| `Today`, `Close` | in the same line, at the right margin |
| `Week`, `Month` | 300 wide at y 14, in landscape from the left edge of the surface, in portrait 160 from the right edge of the window |
| Months | the left 61 % of the surface (484 of 790), padding 20, gap 4; the cards stay square and grow with the surface: 60 at 1180 |
| Weekday initials | 16 below the top of the surface; the months scroll under them from 32 |
| Preview of a day | a column on the right, a little darker, after a vertical hairline that fades at its ends; padding 20 |
| Photo of the preview | a square as wide as the column (266 at 1180), 16 above the text; in a low window it gets lower, not narrower |
| Text of the preview | 172 tall, with `Open day ›` and the arrows at its foot, so they stay in place from day to day |
| Week with its arrows | 6 below the top of the surface and 6 from its sides |
| Cards of the week | two columns, Monday to Thursday and Friday to Sunday; gap 8 between the cards, 12 between the columns, padding 20 |

- An ordinary week fits a landscape iPad without scrolling; in a low window it scrolls.
- **Motion:** no slide. The panel stays and its content appears in 250 ms, with Reduce Motion at once.

### Habits beside the list

In Today’s `Habits` tab and in All habits, the list occupies the left half and the selected habit the right half. The separator uses the hairline of Today’s `All`. Light the chosen row with the current part of day material. Keep the row controls in place.

The right column starts with the tile, name, caption and `···`. The [Habit page](#habit-page) supplies the year map, month with arrows, week line and day sheet. The month circles are 34 and the numbers 13. Keep the detail visible as a long list scrolls. A short window allows the entire calendar to scroll into view. Without a habit the list uses the whole width.

### Landscape

- One lake for every route. The picture of Today keeps the scale of the phone, stands at the right edge, and its sky continues to the left. Artwork width: 390 / 1280 of the window, at least 640.
- Waterline at 58 % of the height. The trees of the shore keep their size and repeat to the left. Aurora, plants and lights stay with the right part.

### Bottom bar

Full width; the four sections and `+` stand in the middle within 440.

### Motion

- Choosing a row or a card replaces the content of the surface; the list and the landscape do not move.
- **Reduce Motion:** the content changes without a transition.

## Complete screens

Screens measured element by element. A section is complete when it answers all of these for both themes: geometry, type, labels, colors, materials (light, grain, edges, shadows), every state including the empty one, taps, motion, Reduce Motion, narrow and wide phones. A new screen gets its section here before it is built.

### Today

One day: what is planned, what is done, and a summary behind the list. The header, the day strip, Timeline and the summary come from the theme mockups. The other four groupings come from the layouts; the theme mockups do not draw them, so their look was drawn anew and accepted (owner, 24 Dec).

**Structure, top to bottom:** title, date, Settings gear · day strip · panel with the handle, the tabs and the list · bottom bar. When the panel is pulled down, the day summary appears between the strip and the panel.

**Header and day strip**

| Element | Frosted Light | Celestial Atlas |
| --- | --- | --- |
| Date line | y 64, 13.5/18, chevron after it | y 69, 13/18 |
| Settings button | circle 44 × 44, x 332, y 11; gear 21; the same button as in [Menu](#menu) (owner, 30 Dec) | same place and look as Menu |
| Day strip, closed | y 122, x 16, width 359; weekday 12/16 | y 160 |
| Day strip, summary open | does not move | rises to y 122 |
| Week | Monday to Sunday, always one whole week; the selected day does not move to the centre (owner, 24 Dec) | same |
| Day circle | 30, number 15; y 141–171, 19 above the panel | y 179–209, 15 above the panel |
| Plan dot | 3.5, 6 below the circle, glow 6 | 3, 6 below the circle |
| Day with a photo | the photo fills the circle under a dark veil | same |

**Tabs.** The row starts 38 below the panel top, 40 tall. Four words 15, spread evenly from x 20 to the right margin (owner, 31 Dec). A 1 px rule closes the row: F fades at both ends, A runs the full width. The rule lights up under the chosen word: F 1 px, 7 wider than the word on each side and fading at both ends, `#e6f4ff` with a glow 6; A 2 px of flat brass `#e8c68d` as wide as the word (owner, 31 Dec).

**Menu of groupings.** The name of the current grouping 13/16 and after it, 4 apart, a chevron 12, at the right margin on the line of the first heading; touch area 44 tall. It opens the shared menu: icon 20 and name of each grouping, a check at the current one (owner, 31 Dec). In `Now / Later` the first heading is the one inside the card. In Timeline the button stays in view (owner, 1 Jan 2027): it stands at the right margin on the line of the first row, 16 below the rule of the tabs, and the thread scrolls under it. In that corner, 96 wide, the rows are fully dissolved down to 34 below the rule and whole again at 52; to the left the corner opens over 32 (proposed).

**Labels**

| Place | Text |
| --- | --- |
| Handle | `Day summary`; summary open: `Back to timeline` in Timeline, `Back to the day` in the other groupings (owner, 24 Dec) |
| Groupings, button | `Parts of day`, `Projects`, `Spheres`, `Now / Later`, `Timeline` |
| Groupings, menu | `Parts of day`, `By projects`, `By spheres`, `Now and Later`, `Timeline` |
| Parts of the day | `Morning`, `Day`, `Evening`, `Any time` |
| Tabs | `All`, `Tasks`, `Habits`, `Notes` |
| Task row | `Note`, `Hide`; `+ Now`, `In Now` |
| Empty `Now` | `Drag here from Later` |
| Group without a project | `No project` |
| Time of a habit | `12 / 20 min` |
| Running timer | `18:04` |
| Return to the present | `↓ Now · 11:40`, `↑ Now · 11:40` |
| Empty day | `Nothing planned for this day.` and below it `Add a task with +, or pull one from Inbox.` (owner, 24 Dec) |
| Empty day under `Habits`, `Notes` | `No habits scheduled for this day.`; `No notes for today yet.`, `No notes for this day.` (proposed) |

**Timeline**

| Element | Frosted Light | Celestial Atlas |
| --- | --- | --- |
| Thread | 1 px, centred at x 34.5; `rgba(232,246,255,.32)` | `#a9c2cf66` |
| Node, small node | 7 × 7 `#eef6fc`, 4 × 4 `#95afc4` | `#e5e8e7`, `#96aebb` |
| `Now` | star 19 `#fff5e4`; text 15/20 w500 `#ffebd2`; line `rgba(255,232,202,.52)`, fades to the right | star 18 `#ffe9b5`; `#ffe4ac`; line `#ffdfa987` |
| Time | 13/20 at x 55, `#dbe8f5` | same, `#dbe3e9` |
| Note | 15/22 w400, `#ffffff` (owner, 2 Jan 2027) | Literata 15.5/23, `#f5ede0` |
| Task | 40 tall; checkbox 19 at x 55, text 16/21 at x 84 | same |
| Task with a time | the time at x 55 as in `Time`, then the checkbox, 10 after it, and the text, 10 after the checkbox; a small node on the thread (owner, 25 Dec) | same |
| Completed line | 34 tall, 15/20, `#cde0f0`; time `#cfe0ef`; `✓` 13 `#bdd4e8` | `#b0bec9`, `#b8c5cf`, `#a6bbc9` |
| Habit in the stream | week dots 12 ls 2 beside the name, `#9ceee2` | `#ade1d0` |
| `↓ Now` | pill 13, padding 8 × 16, r 22, 10 above the bottom bar | padding 9 × 16, text `#ffeac4` |

- Past above `Now`: completed tasks at the time they were completed, notes at their time. Ahead: under the label of each part first its appointments by time, then its other open tasks. An appointment whose time has passed stays below `Now` until it is done (owner, 25 Dec); `Any time` stands below the thread.
- Opens with `Now` and the next appointment in view. The pill appears when `Now` leaves the screen.

**Rows of the other groupings** (owner, 24 Dec: sizes of the layout, type and colors of the theme)

| Element | Geometry |
| --- | --- |
| Heading of a part | 11/16 w500 ls 1.6 caps, accent color at 92 %; the first at 92 below the panel top, 18 above and 4 below. No counter and no `+` |
| Heading of a project or a sphere | the same with a dot 7 of its color, gap 8 |
| Row | at least 58 tall, padding 7 vertical, no divider between rows |
| Checkbox | 19, line 1 px, at x 20; touch area 44 × 44 |
| Title | x 52, 16/21; up to two lines, never cut by the controls |
| Caption | 3 below the title, 13/17.5: dot 7, project (without a project the sphere), 12 to `Note` with an icon 14. In `Projects` the caption names the sphere, in `Spheres` the project; outside `Parts of day` the part of the day follows after a middle dot. A time takes the place of the part and is shown in every grouping: `Home · 14:30` (owner, 25 Dec) |
| Note, unfolded | 14/20 under the caption, 10 from a line 2 px wide; the checkbox and the timer button stay beside the title |
| Spent time | 12, before the timer button |
| Timer button | triangle 20 at the right edge, touch area 44 × 44 |
| Running timer | pill 32 tall, padding 12, r 16, pause sign 12 and time 14 in the progress color on the same color at 17 % |
| `+ Now`, `In Now` | 32 tall in a 44 touch area, 13, padding 10; `In Now` w500 on the fill of a chosen segment |
| Yes/no habit | square 21, r 7, line 1.5 px of the habit color; done: filled, dark tick 13 |
| Count habit | icon 22 on the left; stepper on the right: pill 38 tall, buttons 30, sign 17, value 14 w500 at least 38 wide |
| Time habit | icon 22 on the left; `12 / 20 min` 13 and the timer button on the right |
| Week of a habit | 4 below the name: for yes/no the icon 17 first, then seven dots 7, gap 5. Today has a ring 1 px, 2 px outside |
| `Now` | the card of the theme, 8 wider than the list on each side, padding 12 / 12 / 6, 18 below; scrolls inside when taller than 160; grip of six dots 16 × 18 at the right |
| `Later` | titles at 69 % |

**`From Inbox ›`.** A quiet line after the last row of the day and above the day notes, in every grouping, in Timeline after its last entry (owner, 28 Dec).

| Element | Geometry |
| --- | --- |
| Line | 44 tall, 4 below the list; icon of Inbox 16 at x 20, stroke 1.55, gap 8, text 14; secondary text |

- With an empty Inbox there is no line. The tabs `Habits` and `Notes` hide it (proposed).

**`All habits ›`.** The tab `Habits` ends with a line of the same geometry: at the left the icon of a repeat and `All habits ›`, at the right `+ Habit` in the accent color, as `+ Note` (proposed).

**Day notes.** The last block of the list in every grouping except Timeline, where notes stand in the stream.

| Element | Geometry |
| --- | --- |
| Heading | `DAY NOTES` as a heading of a part, 22 above; `+ Note` 14 at the right edge, accent color, touch area 44 tall |
| Note | time 13 in a column 46 wide, gap 10; text 15/22 at x 76; 11 above and below, 1 px rule between notes |
| No notes | `No notes for today yet.` 14/20 in caption color; another day `No notes for this day.` (owner, 24 Dec) |

- Newest first, each note in full with its line breaks. The block is always there, also on an empty day (owner, 24 Dec).
- The tab `Notes` leaves only this block; `Tasks` and `Habits` hide it. In Timeline `Notes` leaves the notes on the thread (proposed).

**States of a row** (from the layout; colors of a done row from the theme)

| State | Look |
| --- | --- |
| Done | checkbox filled with the progress color, inner ring 4 px (F `#324c6e`; in A hollow tinted patinated sage ring `rgba(142,199,184,.15)` fill, `rgba(142,199,184,.68)` border, `#9ed6c7` checkmark, and flat open ring `rgba(182,196,210,.48)`; owner, 30 Dec); only the title is struck through; text F `#c4d8ea`, A `#8395a8`; no timer button, spent time stays |
| Moved from another day | no mark and no count |
| Long title | two lines, the row grows |
| Habit goal reached | count: stepper body in the habit color at 17 %, value in the habit color, icon filled. Time: value in the habit color |
| Dot of a day: done, part, nothing, ahead | habit color; left half of the dot; `rgba(220,236,252,.28)`; outline only |
| Dragged | rises above the list; hold to pick up |
| Part without rows | hidden; appears while a row is dragged (owner, 24 Dec) |
| Empty day | text centred, 16/21 and 13/17.5, 110 below the tabs; no picture (owner, 24 Dec) |

**Day summary**

| Element | Frosted Light | Celestial Atlas |
| --- | --- | --- |
| Lies on | the landscape; shade on the left `rgba(28,46,72,.54)`, `.38` at 48 %, `.14` at 68 %, gone at 82 %. Continue the shade outside the upper corners without a step at the height of the handle, including at zero tracked time | paper `#162639`, `#111f30` at 58 %, `#0d1927`; top line `rgba(236,214,176,.22)` |
| Caption `Day summary` | x 22, y 200, 10.5 w500 ls 1.8 caps, `#e0f0ff` | y 199, 11 ls 2 caps, `#b6c4d2` |
| Photo of the day | x 22, y 222, r 14, 12 to the text; 88 × 88 (owner, 24 and 25 Dec); drawn 64 | y 235, r 10; 88 × 88 (owner, 24 and 25 Dec); drawn 66 |
| Mood | x 122, 22/24 ls −0.2, its capitals level with the upper edge of the photo (owner, 31 Dec); 6 after it the chevron of the date, 14: the value can be changed (owner, 31 Dec) | Literata 22; the same chevron |
| Energy `7 / 10` | 13.5/18 `#dceaf7` | 14/19 `#b6c4d2` |
| Facts `4 tasks · 2 habits` (owner, 23 Dec) | third line, 3 below the energy, 13/18, caption color (owner, 24 Dec) | same |
| Waterline | y 329, between the photo and the total | — |
| Total | y 332, 24 w300 ls −0.4; `tracked` 13 `#cce0f2` beside it | in the dial |
| Time by sphere | bar of light, y 366, 230 × 4 | dial 134 × 134, x 239, y 201 |
| Sphere rows | from y 378, 28 tall, x 22–252; dot 7, 8 to the name 14 `#eef5fc`, value 13.5 `#dce8f4` | from y 342, 31 tall, full width; dot 7, 8 to the name 15, value 15 `#f5ede0` (owner, 30 Dec) |
| Rule between rows | `rgba(232,246,255,.24)`, `.06` at 82 %, then gone | 1 px quiet slate hairline `rgba(218,229,240,.10)` |
| `N more spheres ⌄` | 13.5 `#d4e3f2`, dots 5.5, gap 3; sum 13 `#c6d8e8` | 14 `#b6c4d2`, dots 5.5, gap 3; sum `#b6c4d2` |
| Stage reached that day | one more row: `Sleeves finished` and the project on the right (owner, 24 Dec) | same |

- Up to three spheres are listed. From four: the two largest and `N more spheres`; a tap unfolds all of them and shows `Show fewer ⌃`.
- A tap on the total replaces the spheres with the tasks and timed habits of the day and their time, in the same rows without dots; the last row reads `5 min in parallel` when timers overlapped (owner, 24 Dec). Another tap returns the spheres.
- The panel moves down by one row for every added row: F 28, A 31.

**Empty summary**

| Part | Frosted Light | Celestial Atlas |
| --- | --- | --- |
| Photo slot | dashed 1 px `rgba(232,246,255,.58)`, fill `rgba(42,64,94,.46)`; `+` 18 w300 and `Photo` 12 `#eaf4fd` | dashed `rgba(218,229,240,.24)`, `rgba(13,25,39,.65)`; `+` 17 `#e8c68d`, `Photo` 12 `#b6c4d2` |
| `+ Mood`, `+ Energy` (owner, 31 Dec) | slots in the colors of the photo slot, one under another at x 122, the first level with the upper edge of the photo: 30 tall, as wide as the text and 12 on each side, r 14, gap 5; `+` as in the photo slot, 6 to the text 14. With the facts under them they are as high as the photo, 88 | the same with its own colors |
| Only one is chosen | the other one stays a slot; the chevron stands at the chosen value | same |
| Low screens, below 712 px | the slots 24 tall, text 12.5, side by side, the facts under them | the slots 24 tall, text 12.5, one under another |
| `0 min tracked` | `#dceaf7`; the bar is one line `rgba(206,225,244,.22)` | `#b6c4d2`; the dial is one ring `rgba(218,229,240,.14)`, 3.5 wide |
| Facts, spheres, stage | absent | absent |

**Colors.** Everything not listed follows [Colors](#colors).

| Part | Frosted Light | Celestial Atlas |
| --- | --- | --- |
| Title | `#ffffff` | `#f5ede0` |
| Date, its chevron | `#e4f0fb`, `#d0e8fc` | `#f5ede0`, `#b6c4d2` |
| Days | `#edf4fb` | `#e8eef4` |
| Selected day | ring of light | flat solid warm brass `#e8c68d`, number w600 `#101d2e`; unselected today 1.5 px ring `#e8c68d` (owner, 30 Dec) |
| Plan dot | `#e4f4ff` | `rgba(232,198,141,.78)` |
| Handle caption | `#e3eef8` | `#b6c4d2` |
| Tabs, chosen | `#d3e2f1`, `#f7fbff` | `#8395a8`, `#f5ede0` |
| Menu of groupings, its button | `#dceaf7` | `#b6c4d2` |
| Rule under the row | [Divider](#colors) | [Divider](#colors) |
| Checkbox | `#e4f1fa`, done `#9ceee2` | flat open ring `rgba(182,196,210,.48)`, done hollow sage ring `rgba(142,199,184,.15)` / `rgba(142,199,184,.68)` with `#9ed6c7` check (owner, 30 Dec) |

**Instruments**

| Instrument | Drawn as |
| --- | --- |
| Bar of light (F) | one piece per sphere, as long as its share of the total, gap 3, r 4, in the color of the sphere with a glow 6 of the same color |
| Dial (A), field 180 drawn at 134 | flat precision instrument without drop-shadow: matte face disc r 85 `#111f30`, crisp 1 px warm brass rim r 82 `rgba(232,198,141,.34)`, 90 fine ticks at r 75 `rgba(182,196,210,.32)`, inner ring r 56 `rgba(218,229,240,.14)` (owner, 30 Dec) |
| Dial, arcs | r 65, 4.5 wide, flat ends, from the top clockwise, matte flat color of each sphere; gap 2.8°, from four spheres 3.6°; shortest arc 2.5°. A point r 2.4 `#e8c68d` marks the start |
| Dial, centre | total Literata 21 (18 from ten characters), `tracked` 14, `#f5ede0` / `#8395a8`; no decorative `✦` glyph (owner, 30 Dec) |

The summary has no frame, no card and no blur of its own. Light, grain, glass, paper and shadows are in [Materials](#materials).

**Taps and gestures**

| Action | Result |
| --- | --- |
| Handle: pull or tap | the summary opens and closes |
| Date, a swipe to the right | the month [calendar](#calendar) |
| `From Inbox ›` | the [Inbox](#inbox) sheet |
| Day of the strip | that day; a swipe moves by a whole week |
| Photo | the [photo of the day](#photo-of-the-day) in the middle of the screen |
| `+ Photo` | the photo picker of the phone (owner, 31 Dec) |
| Mood and energy | the sheet of the day state |
| Tab | switches at once |
| Name of the grouping | the menu of groupings; the list keeps its place in each of them |
| Checkbox | done, the row stays where it is |
| Title | the task sheet or the habit page |
| `Note` / `Hide` | unfolds the note in the row |
| Timer button | starts the timer; on a running one, pauses it |
| `−`, `+` | one unit; the value opens the exact amount |
| `+ Note`; a day note | the [note editor](#note-editor) with a new note for the shown day; the same with this note |
| `+ Now` / `In Now`, grip | adds to `Now` or takes out of it; the grip also drags |
| Hold a row | drags it to another part, project or sphere |
| `Today` in the bottom bar | from another day returns to today (owner, 24 Dec); the header has no button for it. The calendar has its own `Today` |

**Motion.** Panel, caption, bear and presses follow [Motion](#motion). Only here:

| Movement | Value |
| --- | --- |
| Breeze (F) | every 20–38 s, 9.4 s long |
| Row done, note unfolded | 180 ms (owner, 24 Dec) |
| Reduce Motion | the panel settles at once, the landscape is one still frame |

**Phones.** General rules are in [Other phone sizes](#other-phone-sizes).

| Width | Photo of the day (owner, 24 Dec) |
| --- | --- |
| 376 and more | 88 |
| 346–375 | F 88 · A 78; drawn 58 and 60 |
| up to 345 | F 78 · A 60; drawn 54 |
| low screen, below 712 px | F 46 · A 53, as drawn |

### Projects

All projects of a year: the ones in focus as large covers, the active ones as cards, the rest in three closed shelves. The theme mockups draw the header, the summary, the shelves and the rows; the gallery, the two columns and the card texts come from the layout. The application returns to them (owner, 24 Dec).

**Structure, top to bottom:** title · years · panel: handle, `In focus`, `Goals`, `In progress`, `+ New project`, `Frozen`, `Completed`, `Archive` · bottom bar. When the panel is pulled down, the projects summary appears between the years and the panel.

**Header**

| Element | Frosted Light | Celestial Atlas |
| --- | --- | --- |
| Years | words at y 60, 24 tall, 15, gap 16; `rgba(244,250,255,.94)` (owner, 26 Dec); selected w500 `#ffffff` with a line 1.5 px | control at y 62, 170 × 32, r 10, fill `rgba(15,28,44,.86)`, frame `rgba(218,229,240,.14)`; cells 24 tall, 13, padding 5 × 10, r 7, gap 2; selected fill `#21354c` |

**List**

| Element | Geometry |
| --- | --- |
| Section heading | 11/16 w500 ls 1.6 caps, accent color at 92 %; the first at y 164. Count 12 at the right edge, caption color |
| Goals | one row 16 below the focus gallery, without focus projects in the place of the first heading. A 1 px rule like the one over the shelves above and below it, none above when it is the first on the board; the row keeps 11 to the upper rule and 10 to the lower one: icon tile 40 × 40 with a flag 19 in the accent color, `Goals` as the name of a row, under it one line of text 12.5/17 with an ellipsis, `›` 18 in caption color at the right edge. The next heading follows with its usual gap (owner, 31 Dec) |
| In focus | gallery at y 190; cards 328 × 174, gap 10, one card per swipe; the next one looks in from the right edge |
| Cover of a focus card | 119 tall; body 55 (owner, 24 Dec) |
| In progress | heading 16 below the gallery, cards 25 below the top of the heading; two columns, gap 10, card 170.5 × 160, cover 105 |
| Card | r F 18 · A 10; body padding 8 / 10 / 9; title 15/19, F w500 ls −0.15 · A Literata w400, up to two lines then an ellipsis, cards in a row share one height (owner, 1 Jan 2027); caption 12/16, 3 below, one line with an ellipsis |
| Star | 22 × 22, 8 from the corner of the cover, `✦` 11, accent color on `rgba(16,30,52,.54)`; focus cards only |
| Cover | photo or [plate](#plate-of-a-project-without-a-photo); the project icon stands at 10 / 10 over both, adapting ink and halo to the cropped corner of a photo without a circle or darkening (owner, 1 Jan 2027) |
| `+ New project` | row 44 tall, 6 below the cards, 14, accent color; not on a past year. See [Boards of the years](#boards-of-the-years) |
| Shelves | directly below that row, on a past year 14 below the cards; 42 tall each, 1 px rules; arrow 13 in a 12 wide column, gap 9, name 14, count 13 at the right edge |
| Open shelf | content 21 from the left; row 49 tall: name 13.5/18, caption 12/16 1 below; `Restore` or `Resume` 12.5, padding 4 × 8, r 10, progress color. Texts: [Shelves of a year](#shelves-of-a-year) |
| Row (filter, future year) | 61 tall, padding 11, 1 px rule on top; icon tile 40 × 40, r F 15 · A 7, glyph 19; name 15 w500, 12 from the tile; caption 12.5/17, 2 below; at the right a note 12 (filter) or the star and `×` (future year) |

**Labels**

| Place | Text |
| --- | --- |
| Handle | `Projects summary`, open: `Back to projects` |
| Goals | names of the open goals: `Run ten kilometres · Sing in a choir`; `2 reached · 1 let go`; `What do you want from 2027?` |
| Headings | `In focus`, `In progress · 2026`, `Awaiting attention`, `Planned for 2027` |
| Shelves | `Frozen`, `Completed`, `Archive` |
| Caption of a card | stages, then one signal: `2 of 4 · Due 31 Dec`, `1 of 3 · No next step`, `1 of 3 · Quiet 16 d`, `2 of 4 · 2 d ago`; `No stages yet`; a focus card without stages `Health · 4 active days`, counted over the last 7 days (owner, 24 Dec) |
| Order of signals | deadline, no next step, quiet for more than 14 days, last activity; one only (owner, 24 Dec) |
| Caption of a row | `Family · 1 of 3 stages`; note `No next step`, `Quiet 16 d` |
| Filter | notice `Showing 2 awaiting attention`, button `Show all` |

**States**

| State | Look |
| --- | --- |
| Nothing in focus | the section and its heading are absent, `In progress` moves up |
| No active projects | `In progress · 2026` stays with one line `No active projects this year.` 14/20 in secondary text (owner, 24 Dec) |
| Signal that asks for attention | `Due …`, `No next step` in the attention color; `Quiet N d` and `N d ago` stay in secondary text |
| Overdue | `Was due 3 Dec` in secondary text, no count of days |
| Shelf with no projects | absent (owner, 24 Dec) |
| `Awaiting attention` on | notice 31 tall under the handle, r of a card, ring 1 px of the attention color; text 12.5, `Show all` 12 underlined. The list becomes rows under the heading `Awaiting attention` |
| Past year | `Completed` is open |
| Future year | rows under `Planned for 2027`; empty: `2027 is open`. See [Boards of the years](#boards-of-the-years) |

**Projects summary**

| Element | Frosted Light | Celestial Atlas |
| --- | --- | --- |
| Lies on | the landscape, no plate; padding 6 / 20 / 10 | the paper of the header, same padding |
| Structure | signals x 20, width 194; gauge x 228, width 142; 14 px and a vertical divider between them; the year line below | gauge on top, below it a ledger with 1 px rules, then the year line |
| Heading `Where time goes` | absent | y 134, 10.5/15 w500 ls 1.8 caps |
| `7 d`, `30 d` | words at y 130, 11.5, gap 12; selected w500 `#ffffff` with a line 1.5 px, other `rgba(222,238,252,.78)` | control 88 × 30, x 281, y 126, r 10; cells 24 tall, 12, r 8 |
| Gauge | halo 102 × 102, x 255, y 156 | sextant 158 × 88, x 212, y 160 |
| Time on projects | `6 h 40 min projects` 11/14, y 263; time w500 in the progress color | `6 h 40 min` Literata 23, y 161, accent; `On projects` 12 below it |
| Routine | `4 h 15 min routine` 11/14, y 278; time w500 `#ffffff` | Literata 19, y 209, main text; `Routine` 12 |
| Nearest deadline | y 142: label 11, name 15.5/19 w500 `#ffffff`, stage dots 5.5 gap 4, `12 d left · 31 Dec` 12 | row 67 tall, y 257: label 10/13 w500 ls 1.4 caps, name Literata 16/19.5, dots; right `12 d left` 13 w500, `31 Dec` 11.5 |
| Awaiting attention | y 211, 68 tall: label `Awaiting attention ›` 11, `2 projects` 15.5 w500, reasons `1 no next step · 1 quiet >14 d` 12 | row 67 tall, y 324, same texts in the type of the ledger, `›` 18 at the right |
| Its state `on` | warm glow `rgba(255,208,171,.24)`, 280 × 88, centred at x 35 %, gone at 80 % | row 8 wider on the left, `rgba(230,155,122,.14)` fading to the right, line 2 px of the attention color on the left |
| Year line | y 310, 12/16: `2026 · 142 h · 4 active · 1 frozen · 2 done`, the year w500 `#ffffff` | y 398, same |
| Beads | one per project, 6, gap 4: active `#9ceee2` glow 6, frozen `#9eb4cb`, done `#b8ecc8` | active `#e8c68d`, frozen `#7e93a8`, done `#8ec7b8` (flat circles, owner 30 Dec) |
| Stage dots | reached `#9ceee2` glow 6, ahead `rgba(220,236,252,.28)` | reached `#e8c68d`, ahead the same as F |

**Summary of another year and empty parts**

| Case | Content |
| --- | --- |
| Past year | `Year summary · 2025` 10.5 caps at y 126; `3 projects completed · 118 h total` 15.5 w500 at y 149; `Completed shelf is expanded below for review.` 12; the year line. No gauge, no signals. Panel at F 246 · A 240 |
| Future year | `Planned horizon · 2027`; `2 ideas sketched for 2027 · nothing active yet`; `Open any planned project below to set its first step.`; the year line. Panel at F 246 · A 240 |
| No deadline ahead | label `Latest milestone`, the last stage reached and its date |
| Nothing awaits attention | the block is absent; the panel rises by its height (owner, 24 Dec) |
| No time logged | the gauge shows its empty track, `0 min` in both lines, no share (owner, 24 Dec) |

**Instruments**

| Instrument | Drawn as |
| --- | --- |
| Halo (F), field 120 drawn at 102 | pool of light r 51: `rgba(156,238,226,.16)`, `rgba(216,240,255,.07)` at 70 %, gone at the edge; track r 44, 5.2 wide, `rgba(232,246,255,.18)` |
| Halo, share of projects | from the top clockwise, 5.2 wide, round ends, `#e0fffb`, `#9ceee2` at 52 %, `#78d4da`, with a glow of blur 3.4; at its end a white spark of four rays, 6.5, with a point 2.6 |
| Halo, routine | the rest of the circle, 2.1 wide, `rgba(234,246,255,.52)`, 3.5 free on both sides |
| Halo, centre | `61%` 24 w300 ls −0.5, `on projects` 10.5 `#cfe4f7` |
| Sextant (A), field 164 × 90 drawn at 158 × 88 | flat precision half circle around (82, 80) without drop-shadow: 1 px outer rim r 70 `rgba(232,198,141,.38)`; inner r 53 at 22 %, base at 28 %; 25 ticks, every sixth longer in `#e8c68d` (1 px; others 24 %, 0.65 px) (owner, 30 Dec) |
| Sextant, share of projects | flat warm brass arc r 62 from the left, 4.5 wide, `#e8c68d` (no metallic gradient or bevel highlights); the rest is routine, 4.2 wide, `rgba(182,196,210,.28)` (owner, 30 Dec) |
| Sextant, pointer | dashed line 2 / 2 `rgba(232,198,141,.50)`, flat brass knob r 3.5 (`#e8c68d`, stroke 0.7 `#0f1c2c`), flat brass axis r 2.5 (owner, 30 Dec) |
| Sextant, centre | `61%` Literata 21 `#f5ede0`, `on projects` 10.5 `#8395a8`, backed by 2 px `#0f1c2c` paint-order stroke (owner, 30 Dec) |

**Taps and gestures**

| Action | Result |
| --- | --- |
| Handle: pull or tap | the summary opens and closes |
| Year | the board of that year; the summary changes with it |
| Card, name in a shelf | the project |
| Star | takes the project out of focus or puts it back, with `Undo` |
| Hold a card | reorders it |
| Shelf | opens and closes in place |
| `Restore`, `Resume` | returns the project to active, with `Undo` |
| `7 d` / `30 d` | another period, without closing |
| Nearest deadline | the project |
| `Awaiting attention` | filters the list; a second tap or `Show all` removes the filter |

**Motion.** The panel follows [Motion](#motion). Shelf arrow turns by 90° in 160 ms. The gauge does not animate on its own. With Reduce Motion the panel settles at once.

#### Screen of the goals

A secondary screen like Notes: round `Back`, title `Goals · 2027`, panel (owner, 31 Dec).

**Structure, top to bottom:** `Open` with its count · open goals · `+ New goal` · `Closed` with its count · goals with an outcome. A part without goals is absent; without any goal the text `What do you want from 2027?` 14/20 in secondary text stands above `+ New goal`.

Headings and rows are those of [Projects](#projects): the row of a future year with a flag in the icon tile, a check for a reached goal. A long name wraps; the name of a closed goal is in secondary text. `+ New goal` looks as `+ New project`.

#### Goal sheet

(proposed) Built from the parts of [Project settings](#project-settings); the owner reviews the look in the application (30 Dec: “If anything, we will redesign it; the main thing is that there is structure and logic”, translated).

**Structure, top to bottom:** handle · `Cancel`, `New goal` or `Goal`, `Save` · `What do you want?` · `Why` · `Year` · `Spheres` · `Projects`: linked ones, `→ Project` and `Link existing` in two equal columns · `Outcome` · `Delete goal`. The last two are absent for a new goal.

On the `Project` tab of a project its goal is a card of the theme above the vision: flag 17, name 14 w500, `Goal · 2027` 12, `›`.

#### Plate of a project without a photo

Takes the place of the photo everywhere: on a card and at the head of the project. The whole section: owner, 24 Dec.

| Element | Geometry |
| --- | --- |
| Size, radius, frame | those of the photo it replaces |
| Icon | the icon of the project, stroke 1.45, F `#ffffff` · A `#e8c68d`, shadow `0 1 5 rgba(14,28,50,.5)`; on a card 24 at 10 / 10, at the head 30 at 14 / 14. Over a photo it stands in the same place and size without a circle or corner scrim: dark ink (`#102033` F · `#0f1c2c` A) with a light halo on a light corner, the plate ink with a dark halo on a dark corner, denser halo on busy corners (owner, 1 Jan 2027) |
| Darkening | at the head only: from 34 % of the height down to `rgba(16,30,52,.58)` |
| Crop | drawn on a field 351 × 132; a card shows the right part of it |
| Choice | selectable in the `Cover` row of the project forms and stored by number (1–4) so it keeps its pair across themes; existing projects without a stored choice keep their id-derived drawing; new projects default to a drawing unused in the same year when one is free (owner, 1 Jan 2027) |
| Drawing | code, not pictures; it does not move |

| Frosted Light | Drawn as |
| --- | --- |
| Dawn over the lake | `#567aa1`, `#8fafc8`, dawn `#ecd0ba` at 60 %, water `#7f9dba` to `#4a6b90`; far shore `#38557b`; path of light under a warm pool at the right |
| Umbels | `#7d9dbb` to `#3f5f86`, warm pool at the top right; four stems `#1d3454`, sharp in front and blurred by 0.9 and 2.6 behind |
| Aurora | `#2b4366` to `#55789c`; two ribbons blurred by 9, `#9ceee2` at 62 % and `#c9b8f2` at 50 %; stars and three sparks |
| Light on the water | `#86a5c0` to `#38567c`, warm pool at the top right; short strokes `#fff3e0`, longer and paler towards the viewer |

| Celestial Atlas | Drawn as |
| --- | --- |
| Paper of all four | `#1b3145`, `#1f364a` at 55 %, `#132335`; lines in brass `#b88950`, `#f7ddb0`, `#c0935a`, 0.6–1 px; stars `#ffe9bd` |
| Astrolabe | rings around one centre at the lower right, a scale of 120 ticks, two hands, an ellipse |
| Constellation | eight stars on a thin line over a faint grid |
| Chart lines | seventeen waves that rise to a hill under one star and fade to the left |
| Moon | a crescent with engraved shade, a dotted ring, a path with two stars |

### Spheres

The Stars summary shows active days and an optional feeling for each sphere. The title and period stay above the list. The handle reveals [Compact Stars](#compact-stars) in both themes. Both use the shared [panel motion](#motion) and the [same activity and period rules](design-spec.md#stars-and-the-selected-period).

**Header and list**

| Element | Frosted Light | Celestial Atlas |
| --- | --- | --- |
| Period | right edge at x 370, y 20; range 13.5/18; arrows 24 × 24, sign 17, no frame | in a frame 138 × 28, y 18, r 10, fill `rgba(15,28,44,.86)`, line `rgba(218,229,240,.14)`; arrows 20 × 20 |
| Arrow that cannot be used | 34 % | same |
| Activity hairline | Omit the strip, including in an empty period (owner, 27 Dec) | y 87, 3 tall, gap 2, no glow. Each sphere has a segment proportional to its active days. Track `rgba(218,229,240,.12)`, one line `rgba(218,229,240,.16)` without activity |
| Line above the list | Rows directly below the handle (proposed) | y 148, 12, caption color. Sphere count on the left, `Personal context` on the right |
| Row | 70 tall, padding 14 vertical. First row at y 146 closed or 378 open (proposed) | 70 tall, padding 14 vertical, first at y 174 |
| Icon | circle 38: `rgba(238,248,255,.18)`, `.03` at 68 %, then gone; glyph 20, stroke 1.75, color of the sphere, glow 6 `rgba(200,236,255,.35)`. Frosted disc 40 with the selected-star pictogram is proposed for owner review | flat matte tinted seal 40 × 40, uniform r 10 (`color-mix(in srgb, <color> 14%, #18293d)`), transparent border, no inset shadow. Glyph 20, stroke 1.75, softened `color-mix(in srgb, <color> 64%, var(--ink))` (owner, 30 Dec) |
| Name | x 72, 16.5/20 w400 ls −0.17 | x 74, Literata 17/21 |
| Context | 13/17.5, 3 below, one line with an ellipsis, secondary text | same |
| `···` | 34 × 38, 18, x 336, caption color | same |
| Rule between rows | from x 68 to the right edge, fades at both ends | full width |
| `+ New sphere` | row 44 tall under the last sphere, 14, accent color, 1 px rule above | same |

**Labels**

| Place | Text |
| --- | --- |
| Handle | F `Light & balance`, A `Stars & reflection` (no `✦`, owner 30 Dec); open: `Back to spheres` |
| Period | `14–20 Dec` for a week; `December` for a month (owner, 24 Dec) |
| Context of a row | the words of the owner, otherwise up to two active projects. With neither, centre the name vertically |
| Month of another year | with its year, e.g. `December 2025` (owner, 24 Dec) |
| Ends of the scale | `Rough`, `Great` |

#### Compact Stars

The summary opens on the expanded constellation of stars, with no sphere selected. A tap on a sphere compresses the map and shows that sphere's details and icon. A tap in the centre expands the map again and leaves stars without sphere icons. The panel has two stops, closed and open. Frosted Light draws the map on the water, with a pearl edge, fine four-point stars and tap ripples. Celestial Atlas uses the same structure, distances and taps, drawn on chart paper with brass lines, crisp stars and the diffuse golden feeling glow (owner, 30 Dec). The [interaction table](design-spec.md#compact-stars) defines what each tap does.

**Review frame.** Coordinates use the [standard origin](#how-to-read-the-tables). In a 390 × 844 device frame with a 50 top status inset and a 28 bottom home-indicator inset (92 dock total), panel tops of 98 and 330 land at screen y 148 and 380, leaving 324 between the list start (y 378) and the dock (y 702). Status and home-indicator insets belong to the device.

| Element | Geometry and appearance |
| --- | --- |
| Panel | Travel 232. Handle zone 48. With the summary open, the list starts at y 378, leaving 402 above the 64 bottom bar in the baseline 390 × 844 content frame (324 with 50 top and 28 bottom device insets — four complete rows and part of the next). Keep the shared glass, grain, curved edge and native bounce. |
| Summary | x 0, y 112, 390 × 218. Compact map occupies the left 244. The detail column starts at x 246, width 126, right inset 18. Centre the column vertically at 51% of the field. No separate legend or card. |
| Detail | Name 17/22 medium, wrapping within the column. Count 38 w300, slash and denominator 17 w350, `active days` in size 12 below the count. Seven evenly spaced 11.5 letters, then 6.5 dots in sphere color or muted blue. `View dates` replaces the week in month mode. |
| Actions | A thin divider above `Note` or `Notes` and `Feeling` or `8/10`. Text 12.5, writing icon 15, warm four-point star 14. Use the shared sheet for notes, dates and the 11 rating stops. Keep the rating scale outside the map. |
| Map control | Lower left at x 0, y 294, 36 × 36. A pair of diagonal arrows reverses on expansion. Stars have 44 × 44 hit areas even though the artwork is smaller. |
| Expanded map | Use the full 390 × 218. Replace details with names 12.5 and counts 13 in sphere color. Stars stay stars while no sphere is selected. Keep the visible list, header and dock in place. |

**Positions.** Work in local map units. The centre relative to the field is (122, 110) at scale 1.59 in compact view and (195, 110) at 1.27 in expanded view. Expansion makes room for labels. It preserves the ratio of each distance to the boundary.

- For sphere index `i` in a list of `n`, use `θ = 2πi/n`. For active days `a` and eligible days `d` use `r = 23 + 31 × clamp(a/d, 0, 1)`. Offset the centre by `scale × (r sin θ, −r cos θ)`. The maximum is always 54 units, including a quiet period. The radius is about 86 screen px in compact view and 69 in expanded view. Never normalize by the busiest sphere.
- Eight equally spaced directions are a review example. Place labels clockwise from the top at (195, 19), (301, 48), (327, 110), (301, 172), (195, 200), (89, 172), (63, 110), (89, 48) in field pixels. Move the top and bottom captions outward by up to 5 at high activity. For other counts or long names, keep full names accessible and keep labels clear of icons, the handle and each other.
- With no spheres show [First run](#first-run) or the quiet list. One sphere draws a point, two draw a segment, three or more form a closed outline. In an entirely quiet period omit the outline and fill. Keep the boundary at r 54. Place the selected icon and dimmed remaining stars at r 23. Show a zero count with the period denominator.

**Drawing order, back to front.** Confine the effect to Stars. Keep the lake and the panel independent. A local Spheres reflection opacity of 36% is proposed for review. The shared reflection specification remains in force pending approval. The geometry below is in map units unless marked in screen pixels.

| Layer | Treatment |
| --- | --- |
| Water | Fine continuous boundary at r 54, width 0.61, cool white to pale aqua at 18–60% opacity. A faint second ring at r 57.6, width 0.57, fades from 29% to transparent along the circle. No ticks, spokes or target grid. Only the inner circle measures activity. |
| Pearl | Join neighbouring star centres with straight segments and rounded joins. A diagonal wash runs from (18%, 0) to (75%, 100%). Use `#ffefe4` at 33%, `#dbc7f9` at 28%, `#9bceef` at 14%, `#88f8ea` at 26% and `#b1cef9` at 18% opacity. Stops at 0, 24, 49, 69 and 100%. Keep the centre translucent. The soft outer edge has blur 2 and opacity 14%. |
| Moving water | Pass one wave over the fill and beneath the sharp edge, stars, labels and icon. The wave never moves data points, captures a tap or changes the selection. |
| Edge | A cool refracted line at 95.8% scale, width 0.42 at 19%. The main edge passes through the star centres, width 0.88 at 79%, from ivory to pale cyan. Keep it legible against the brightest water. |
| Stars | Four tapered rays with longer vertical tips, about 15 × 21 screen px, white with a small diamond in sphere color and a white pinprick. Restrained cool halo. Keep the same apparent size in both views. |
| Selection | Replace the spark at its exact centre with a single frosted disc about 32 screen px across. Smoky blue core, fine cool rim, soft upper reflection, rounded outline pictogram in sphere color. No time limit or surrounding ring of icons. |
| Feeling | A positive rating `v` adds a warm peach glow behind the point with radius `13 + 12 × v/10` at `0.28 + 0.46 × v/10` strength before the star scale of 1.59. Zero uses a warm outline outside the mark, including when selected. Leave unrated stars cool. |

**Motion.** Each transition starts at the displayed state. Keep the [shared panel and sheet motion](#motion) independent of chart timing. Keep the chart anchored to the water during a pull.

| Trigger | Visual result at normal speed |
| --- | --- |
| Selection | Spark to icon 310 ms, focus 335 ms, local ripple on direct taps. During a 410 ms change the old details rise 8 px and fade over the first 29%. The name, total, day marks and actions start entering at 28%, staggered by about 16 ms, from 9 px below. Repeated taps never stack icons. |
| Expand / return | 495 / 445 ms. Centre the map as details fade out, then reveal labels from 43% to 97% of the transition. Reverse on return. A single subdued light travels along the edge over 620 ms on expansion or period change. |
| Period | Date 300 ms, radial movement 425 ms. Interpolate counts and the contour through the same points. Keep the selected icon attached throughout. |
| Rating | Warmth or the zero ring changes over 480 ms. Distances stay fixed. |
| Reduce Motion | Apply the final view, icon, data and rating immediately. Keep both resting rings. Skip pulses, traveling highlights and waves. Preserve the shared native behavior under the finger. |

##### Tap ripples

One tap has one source. Replace the previous wave immediately. Both crests sit above the fill and below the sharp edge. Use a soft blur of 0.49 map units and a fainter trailing line. Over normalized time t, interpolate the radius with 1 − (1 − t)^1.92.

- A star or its selected icon sends a lightly tinted wave from the exact star centre, radius 8 to 24 over 1,160 ms.
- The pearl interior or edge away from star targets sends a cool white and aqua wave from the activity circle centre, radius 0 to 66 over 1,650 ms. Follow the moving centre throughout expansion and return.
- Empty space outside the shape, first reveal, the map control, a label, a period change and a rating produce no wave.

##### Visual checks for Compact Stars

At 390 px, use synthetic data. With one active day in seven, a star sits at r 27.43. With six it sits at r 49.57. With seven it sits exactly on the inner ring. Check both views at these distances and with all spheres quiet. At full activity the top and bottom icons must clear the labels. Compare the panel at both stops and halfway, with short and long lists. A quick second tap must leave one icon and two resting circles after the wave settles.

### Menu of a sphere

A floating card at the bottom, opened by `···` of a row in the list. The screen behind it is darkened. It is not the [small menu](#bottom-sheet-and-controls).

| Element | Frosted Light | Celestial Atlas |
| --- | --- | --- |
| Card | 366 × 246, x 12, 14 above the screen edge, over the bottom bar; r 20; padding 12 / 14 / 10 | same |
| Fill, frame | opaque `#324a6d`, 1 px `rgba(240,249,255,.30)` | opaque `#18293d`, 1 px `rgba(218,229,240,.16)` (owner, 30 Dec) |
| Shadow | `0 18 42 rgba(0,0,0,.48)` | same |
| Backdrop | `rgba(6,14,26,.54)` | same |
| Head | 41 tall: name of the sphere 16/21.6 w500, `✕` 28 × 28 at x 331; rule 1 px `rgba(230,242,255,.14)`, 4 below it to the first row | name Literata 16 w400 |
| Row | 42 tall, gap 2, text 15, padding 6, no icons | same |
| `Remove sphere` | attention color of the theme (owner, 24 Dec; drawn as `#f4a498` in both) | same |

| Row | Result |
| --- | --- |
| `Edit sphere` | the [sphere form](#sphere-form) |
| `Move up`, `Move down` | the row changes its place at once and the card closes; the first sphere cannot move up, the last one cannot move down |
| `Remove sphere` | the sphere leaves the list at once, without a question; its tasks, projects and habits stay without it (owner, 24 Dec) |

- Toast after a removal: `Home removed (tasks & projects kept)` with `Undo`; then `Restored`. `Undo` returns the sphere to its place and to everything it was linked to.
- On the [sphere screen](#sphere-screen) the same card has two rows, `Edit sphere` and `Remove sphere` (owner, 24 Dec). After a removal the list opens.
- Closes with a row, `✕`, a tap on the backdrop or a pull down. **Motion.** As the bottom sheet, see [Motion](#motion).

### Sphere screen

One sphere: what belongs to it, how it should feel, its projects, habits and activity. Contents and labels come from the layout. Its base layout follows the [project screen](#project-screen) and the list of [Spheres](#spheres) (owner, 24 Dec).

**Structure, top to bottom:** Back and `···` · icon, name, personal context · vision · tabs · the content of the tab · bottom bar with `Spheres` active. There are no arrows to the neighboring spheres; the tabs start on `Projects`.

**Frosted Light artwork, 27 Dec (proposed).** The same sphere pictogram can connect the selected star, list row and sphere page. The proposed page composition needs a separate owner decision. Keep the head below as the reference until then.

- On the secondary blue sky, place a few fine stars and a fading line behind the selected disc. Use the high light at the upper right. No lake horizon or activity rings on the sphere page.
- Centre the disc in a 90 × 90 box at x 150, y 51. Centre the name at y 170 in Manrope 26/34 w400, the context 6 below in 13 and the vision 18 below that in 15/23 with a maximum width of 324.
- In the two-line vision example, the glass begins at y 330. Tabs sit at x 20, y 347, 350 × 38. Preserve the controls, years and contents specified for each tab.

**Head**

| Element | Geometry |
| --- | --- |
| Header | as on the [project screen](#project-screen): 62 tall, `‹ Spheres` 14 at x 14, `···` in a 44 × 44 area at x 332; no star |
| Panel padding | 18 / 20 / 40 |
| Icon | 46 × 46, glyph 24; F the circle with a halo, A the flat tinted matte seal with uniform r 11 |
| Name | x 80, y 80; 27/30, F Manrope w300 ls −0.4 · A Literata w400; two lines, then an ellipsis (owner, 24 and 30 Dec) |
| Context | 13/17.5, 4 below the name, secondary text; the same words as in the list. Without it the name stands in the middle of the icon |
| Vision | 14 below; F Manrope 16/23, A Literata italic 17/23 with 2 px left brass bar `#e8c68d` and 12 px left padding (owner, 30 Dec); main text, two lines, then an ellipsis |
| Tabs | 16 below, full width; the control of the project screen: `Projects`, `Habits`, `Activity` (A: active tab `#21354c` with `#f5ede0` ink and subtle 1 px `rgba(232,198,141,.32)` rim; owner, 30 Dec) |

**Projects**

| Element | Geometry |
| --- | --- |
| Line of the years | 44 tall, 8 below the tabs; `In focus` as a section label on the left, on the right the years in the form of [Projects](#projects): F words 15, gap 16, chosen with a line, A control 32 tall |
| Projects in focus | the gallery and cards of [Projects](#projects), 328 wide, gap 10; sideways one card at a time |
| Other projects | label with their number 12 on the right, 18 above, 6 below; row 61 tall under a rule: tile 40, name 15/19, second line 12.5/17, star 18 in a 44 × 44 area |
| `+ New project` | row 44 tall under a rule, 14, accent color |

- The years are those that have projects of this sphere, and always this year; next year appears with its first project (owner, 24 Dec). The year changes the projects only.
- Second line of a row as on the card in [Projects](#projects); in a coming year `Continued from 2026` or `New for 2027`; a frozen or ended project shows its status, `Frozen · 2 Nov`, `Completed · 3 Oct`, stands after the active ones at 72 % and has no star (owner, 24 Dec).
- Star: in or out of focus of this year, with `Undo`; the project moves between the two groups.

**Habits**

| Element | Geometry |
| --- | --- |
| Line of the week | 44 tall: `This week` as a section label, `14–20 Dec` 12 in caption color on the right |
| Row | 50 tall, 1 px rule between rows; mark in a column 24 wide, gap 12, name 15/20 in one line, value 13, seven dots 7 with a gap 5 |
| Mark | yes/no: the check 21 of Today; count and time: the icon 22 in the habit color, with the value `4/10` or `4/10 min` before the dots |
| `+ New habit` | row 44 tall under a rule, 14, accent color |

Only active habits, in the order of [All habits](#all-habits). The week is always the current one.

**Activity.** See [Activity of a sphere](#activity-of-a-sphere).

**States**

| State | Look |
| --- | --- |
| No vision | `+ Add vision` 15/23, caption color |
| No projects at all | no line of the years; 48 below it `No projects yet` 16/21, `Start one here, or choose this sphere in the settings of a project.` 14/20, secondary button `+ New project` 44 tall, 18 below (owner, 24 Dec) |
| Nothing in focus this year | `Choose a project from this year to keep it here.` 14/20 under the line of the years; the label below reads `All projects` |
| No projects in the chosen year | `No projects in 2025.` 14/20 (owner, 24 Dec) |
| No habits | the same form: `No habits yet`, `Habits of this sphere appear here with their week.`, `+ New habit` (owner, 24 Dec) |

**Taps**

| Tap | Result |
| --- | --- |
| Back | the list of spheres, at the same place |
| Vision, `+ Add vision` | the [sphere form](#sphere-form) with the cursor in `Vision` |
| Card, row of a project | the [project screen](#project-screen); Back returns here |
| Mark of a habit | today: a yes/no habit changes at once, another one opens the day sheet of the [habit page](#habit-page) |
| Name of a habit | the habit page |
| `+ New project` | the sheet [New project](#new-project) with this sphere and the chosen year |
| `+ New habit` | the [habit form](#habit-form) with this sphere |
| `···` | the [menu of the sphere](#menu-of-a-sphere) |

Each tab keeps its scroll position. **Motion.** Opens like every secondary screen; the thumb of the tabs follows [Motion](#motion), the content changes at once. Materials: column of secondary screens in [Materials](#materials).

### Activity of a sphere

The third tab of the [sphere screen](#sphere-screen): on how many days the sphere was alive. No mockup was drawn for it: the look, the meaning of a circle and the tap on a day are accepted by the owner (24 Dec); what the pictures did not show is marked.

A day is active when a task of the sphere was completed, a habit of the sphere was marked, or at least 15 minutes were logged in it. This is the count of [Spheres](#spheres). The circle does not show how much was done. The feeling from 0 to 10 stays in the Stars summary and is not repeated here.

**Geometry**

| Element | Geometry |
| --- | --- |
| Line of the period | 44 tall, 8 below the tabs; on the left `Week`, `Month`, `Year` in the form of the years; on the right two arrows 44 × 44 at x 294 and x 338, chevron 20 |
| Name of the period | 13/17.5 w600, accent color, 2 below |
| Number | 2 below it, 36 tall: F Manrope 32 w300, A Literata 33; then `of 6 days` 15 in secondary text |
| Week | 14 below: initials 11/15, circles 38 in seven equal columns, 8 between them; number of the day 13 |
| Month | the calendar of the [habit page](#habit-page): initials, circles 30, week pitch 46, number 12 |
| Year | twelve small months, four in a row, 77 wide, gap 14 across and 16 down; name 12/16 on the left, number of active days on the right; 5 below it seven columns of circles 8.9 with a gap 2.5, Monday first |
| `Habit check-ins` | section label, 18 above, 6 below; row 41 tall with a rule: name 15, `5 days` 13 in secondary text on the right |

**Look of a day**

| State | Week and month | Year |
| --- | --- | --- |
| Active | full circle in the color of the sphere, number w600 F `#223854` · A `#111e2f`, flat (owner, 30 Dec) | full circle |
| Not active | neutral circle of the habit page, F `rgba(232,246,255,.18)` · A `#1b2d42`, flat | same |
| Today | ring 2 px, 2 outside: F `#f7fbff` · A `#e8c68d` | ring 1 px, 1 outside |
| Future | 1 px line, F `rgba(232,246,255,.30)` · A `rgba(218,229,240,.22)`, number in caption color | line .75 px |

**Labels**

| Place | Text |
| --- | --- |
| Period | `14–20 December`, `December 2026`, `2026` |
| Number | `5 of 6 days`, `12 of 19 days`, `166 of 353 days` |
| Nothing in the period | `No days logged` 16 in place of the number |
| Under the map of a sphere that has no activity yet | `A day counts when you finish a task, mark a habit or log 15 minutes in this sphere.` 14/20, secondary text |
| Habits | `5 days`, `1 day`, `0 days`: on how many days of the period the habit was kept |

- The second number is the days that have passed. Today joins both numbers only when it is active, as on the habit page.
- The tab opens on the current week and remembers `Week`, `Month` or `Year` on this device (owner, 24 Dec).
- `›` cannot be used in the current period; `‹` stops at the period of the first active day (owner, 24 Dec).
- A tap on a past day or today opens that day on Today; in the year a tap on a month opens this month (the month: owner, 24 Dec). A future day does nothing.
- A sphere without habits has no `Habit check-ins`.
- **Motion.** The map of another period appears as another month on the habit page: 220 ms with a 12 px shift from the side of the arrow. `Week`, `Month` and `Year` change at once (owner, 24 Dec). With Reduce Motion everything changes at once.
- On phones up to 345 px wide the week circles are 34; the circles of the year become smaller with the width, 6.4 at 320.

### Sphere form

A sheet for a new sphere and for an existing one, opened by `+ New sphere`, by `Edit sphere` and by a tap on the vision.

**Structure, top to bottom:** handle · `Cancel`, title, `Save` · `Card preview` · icon and name · `Personal context` · `Vision (optional)` · `Remove sphere`.

| Element | Geometry |
| --- | --- |
| Header | as in the [task sheet](#task-sheet), without `···` |
| `Card preview` | card of the theme 66 tall, padding 14, with the icon, name and context of the list; it follows every change |
| Icon button | 52 × 52, 14 below the preview; F the circle with a halo, A the seal; glyph 27 |
| Name | field 288 × 52, text 16, 10 to the right of the icon |
| Icon and color | the card of the [habit form](#habit-form), 10 below the name: twelve icons, `All icons ›`, ten colors (owner, 24 Dec; the layout has six icons and eight colors). The ten pictograms of the spheres come first |
| `Personal context` | field 44 tall, up to 120 characters; hint 12/17 in caption color, 6 below |
| `Vision (optional)` | field at least 92 tall, 16/23 |
| `Remove sphere` | 44 tall under a rule, 14, attention color; only for an existing sphere |
| Label of a field | 13/17.5 w500, 14 above, 6 below |

| Place | Text |
| --- | --- |
| Title | `New sphere`, `Edit sphere` |
| Empty preview | `Untitled sphere`, `Shown with name alone` |
| Placeholders | `Sphere name`, `e.g. Repairs · Everyday routines`, `How you want this part of life to feel` |
| Hint, with a context | `Your personal line always wins — project changes never overwrite it.` |
| Hint, without it | `Empty — card automatically shows active projects (Kitchen shelves · Reading corner).`; a new sphere: `Optional. Leave empty to show active projects automatically when added.` |
| Toasts | `Sphere added`, `Sphere saved` |

- The card of icons is open for a new sphere and closed for an existing one; a tap on the icon opens and closes it.
- A new sphere gets the first color that no other sphere has. The name has up to 60 characters.
- `Save` cannot be used while the name is empty; `Cancel` drops the changes. A new sphere takes the last place in the list.
- `Remove sphere` works as in the [menu](#menu-of-a-sphere).
- The sheet grows with the icon card up to 30 from the top of the screen, then its content scrolls under the header.

### First run

The Spheres screen while there are no spheres: choosing the first ones. Nothing is chosen in advance.

**Structure, top to bottom:** title of [Spheres](#spheres), without period and hairline · panel at its usual place, y 98, without a handle: heading, explanation, areas, own area, a line about the choice · footer · bottom bar. The landscape and the chart behind it are those of Spheres (owner, 24 Dec).

| Element | Geometry |
| --- | --- |
| Heading | y 124, 25/30, F w300 · A Literata |
| Explanation | 14/20, secondary text, 6 below |
| Area | chip 42 tall, 18 below, r F 14 · A 10, padding 12 / 14; icon 17 in the color of the sphere, gap 8, text 15; 8 between chips, they wrap |
| Chosen area | fill of a chosen segment, ring 1 px of the progress color, text `#ffffff` |
| Own area | 16 below: field 44 tall, text 16, and a secondary button `Add` 64 × 44, gap 8 |
| Line about the choice | 13/19, secondary text, 12 below |
| Footer | 78 tall above the bottom bar under a rule; `Skip for now` 14 on the left, primary button 44 tall on the right |

| Place | Text |
| --- | --- |
| Heading | `Where to start` |
| Explanation | `Pick only the areas that fit your life right now, or type your own. Nothing is preselected.` |
| Areas | `Health`, `Home`, `Family & friends`, `Partner`, `Career`, `Finance`, `Creativity & rest`, `Personal growth` |
| Own area | `Add your own (e.g. Pets, Garden)` |
| Line about the choice | `Tap any areas above or add your own.`; `1 sphere selected — you can add more or rename anytime.`, `3 spheres selected — …` |
| Button | `Choose at least one`, cannot be used; `Start with 3` |

- An own area joins the chips as chosen; the same name is not added twice.
- `Start with 3` creates the spheres in the order of the chips and the list appears.
- The areas use the pictograms of the spheres: pulse, house, two figures, two rings, briefcase, coins, spark, sprout.
- Content that does not fit scrolls between the edge of the panel and the footer.

**After `Skip for now`, or when the last sphere is removed:** in the middle of the panel the icon 72, `No spheres yet` 22/28, `You can start using Today and Inbox right away, and add spheres whenever you like.` 14/20 and a primary button `Choose spheres` 44 tall, which returns to the choice (owner, 24 Dec).

**Pictograms of the spheres.** Ten drawings on a field of 24, line 1.75 with round ends, no fill: Health, a pulse; Growth, a sprout; Home, a house; Work, a briefcase; Family, a tall and a small figure; Friends, two linked rings; Creativity, a spark of four rays; Rest, a crescent; Finance, coins; Travel, a paper plane. The list of Spheres is drawn with them in both themes. A sphere that has the usual icon of the same meaning gets the new drawing (owner, 24 Dec).

### Project screen

One project: what it is for, where it stands, what comes next. Contents, order and labels come from the layout, the look from the theme mockup, which draws the cover, the tabs, the cards and the controls.

**Structure, top to bottom:** Back, focus star and `···` · cover with the title and the status · row of the stages · tabs with one action beside them · the content of the tab · bottom bar with `Projects` active.

The `Project` tab holds, in this order: vision, results, pinned note, next step, tasks, habits, `+ Add task`. The other two tabs are [Project history](#project-history) and [Project links](#project-links).

**Head**

| Element | Geometry |
| --- | --- |
| Header | 62 tall, the panel starts at y 62; `‹ Projects` 14 at x 14; star 18 and `···` in 44 × 44 areas at x 288 and x 332 |
| Panel padding | 16 / 20 / 40 |
| Cover | the photo, 351 × 132 at y 78, r F 18 · A 10, the lower 70 % darkened; project icon 30 at 14 / 14 adapting to the cropped corner without a circle (owner, 1 Jan 2027); inset 14, title 24/26 on the left, `12 d left · 31 Dec` 12 on the right, attention color (owner, 24 Dec) |
| Status | on the cover, 10 from its top and right edge: a chip 32 tall on dark glass, icon 15, text 13, arrow 12, touch area 44; see [Project status](#project-status) (owner, 1 Jan 2027) |
| Without a photo | a [plate](#plate-of-a-project-without-a-photo) of the same size with the icon, same title and date (owner, 24 Dec) |
| Title | F Manrope w300 · A Literata w400; white; one line, then an ellipsis (owner, 24 and 30 Dec) |

**Stages.** One row 14 below the cover, see [Stages](#stages).

**Tabs**

| Element | Frosted Light | Celestial Atlas |
| --- | --- | --- |
| Control | 12 below the stages, 38 tall, padding 3, r 14, thumb r 12; text 13, chosen w500 `#ffffff` | 40 tall, r 10, thumb r 8, chosen `#21354c` with `#f5ede0` text and subtle 1 px `rgba(232,198,141,.32)` rim (owner, 30 Dec) |
| Labels | `Project`, `History`, `Links 2`; without links `Links` | same |
| Action beside it | 12 to the right, 14, accent color, 44 tall touch area: `+ Note`, on `Links` `+ Link` | same |

**Content of the Project tab**

| Element | Geometry |
| --- | --- |
| Section label | 11/16 w500 ls 1.6 caps, accent color; 16 above, 6 below |
| Card | r F 18 · A 10; padding 12 × 14; list cards 0 × 14 |
| Vision | plain text 15/21.5, no card; A: Literata italic with 2 px left brass bar `#e8c68d` and 12 px left padding (owner, 30 Dec) |
| Main link | directly under the vision when set: link icon 16 in secondary text, host 14 in main text, `↗` in secondary text; absent when unset (owner, 1 Jan 2027) |
| Results | under the vision and in its look; only in an ended project, or where they are already written (owner, 1 Jan 2027: the place; proposed: the look) |
| Pinned note | 14/20; photo below it 110 tall, 10 between; `Edit` on the left and `Open in history ›` on the right, 13, accent color, 10 above |
| Next step, task | 44 tall, checkbox 21 with a line 1.4, gap 11, text 15; 1 px rule between tasks |
| Habit | the same row with the check of the habit on the left and its seven days on the right |
| Button | 14 below the last card, full width, 44 tall, 14.5 w500: `+ Add task`, primary |

**States**

| State | Look |
| --- | --- |
| No vision | `+ Add vision` 15 in caption color |
| No results in an ended project | `+ Add results` in the same look; the empty field says `What came of it, what you learned` (wording proposed) |
| No next step | card with `Choose the next step` in caption color |
| No pinned note, no tasks, no habits | the section is absent |
| No deadline | nothing on the right of the title |
| Overdue | `Was due 3 Dec` in secondary text |
| In focus | star filled with the accent color; otherwise outline |
| Task done | as on [Today](#today); it moves to `History` (owner, 24 Dec) |

**Taps**

| Tap | Result |
| --- | --- |
| Back | the previous screen, at the same place |
| Star | in or out of focus, with `Undo` |
| `···` | [Project settings](#project-settings), `Add to focus` or `Remove from focus`, `Remove from 2026` for a project that has other years too (label: owner, 24 Dec) |
| Cover | opens the photo; a plate opens the project settings (owner, 24 Dec) |
| Status | the menu of [Project status](#project-status) |
| Row of the stages | opens and closes the list in place, see [Stages](#stages) |
| Tab | switches in place, each tab keeps its scroll position |
| Vision, results, `+ Add vision`, `+ Add results` | edits the text in place |
| `Edit`, `Open in history ›` | the [project note](#project-note); the note in `History` |
| Row | the task sheet or the habit page |

**Motion.** Opens like every secondary screen. The thumb of the tabs follows [Motion](#motion); the content changes at once. Materials: column of secondary screens in [Materials](#materials).

### Project history

The second tab of the [project screen](#project-screen): notes, stages and finished work of the project by day, newest first. The history keeps everything; the `Project` tab shows only one pinned note.

**Structure, top to bottom:** line `Latest ↑` and `Notes only` · days. A day holds its date, then the note with its photos and actions, the stage finished that day, and one line about the work.

**Reading.** The tab starts as the rest of the project screen, with the head and the stages above it. While the list scrolls, the head and the stages leave with it; the tabs and the line stay under the header of the screen, and the title of the project appears in that header. Scrolling back to the top returns the head (owner, 24 Dec; joins the two layouts).

| Element | Geometry |
| --- | --- |
| Line above the list | 44 tall, directly under the tabs; text 14, accent color; the active `Show all` w500 `#ffffff` |
| Title in the header | 15 w500, in the middle between Back and the star, one line with an ellipsis |
| Tabs and line that stay | tabs y 72, line y 110; the text starts at y 154 |
| Day | 18 above and below, 6 above the first; 1 px rule between days |
| Date | 19/24, accent color, type of a sheet title; 8 below it |
| Note | 16/23, main text; consecutive notes of the same day separated by a 1 px Spheres-style rule below their actions (owner, 2 Jan 2027) |
| One photo | whole, in its own proportions, in the middle; at most the width of the text and 32 % of the screen tall; r F 14 · A 10; 12 above |
| Several photos | two columns of squares 171.5, gap 8, same radius |
| Actions | row 44 tall under the note, 13, accent color: `Edit` on the left, `Pin to project` or `Unpin` on the right |
| Finished stage | rhomb 7 and text 15/22 in the progress color, 10 above |
| Line of work | 40 tall; arrow 12, text 14 in secondary text |
| Task in the open line | 30 tall, 20 from the left, 14/20; its time on the right in secondary text |

**Labels**

| Place | Text |
| --- | --- |
| Line | `Latest ↑`; `Notes only`, when it is on `Show all` |
| Date | `19 Dec 2026`, always with the year |
| Finished stage | `Body finished` |
| Line of work | `2 done · 15 min logged`; without finished tasks `35 min logged`; without time `2 done` |
| Empty | `Nothing here yet` 16/21; `Notes, finished tasks and stages of this project are kept here by day.` 14/20; button `+ Note` (owner, 24 Dec) |

**Taps**

| Action | Result |
| --- | --- |
| `Latest ↑` | the list returns to the newest day |
| `Notes only` | only days with a note, without stages and work; each of the two views keeps its own place |
| `Edit` | the [project note](#project-note) |
| `Pin to project` | the note takes the place of the pinned one; there is only one. Toast `Pinned to project` with `Undo` (owner, 24 Dec) |
| Photo | opens over the whole screen |
| Line of work | opens and closes in place; closed at first |
| `Open in history ›` of a finished stage; its name in an ended project | this tab at the day of the stage, with `Notes only` switched off |
| Task in the open line of work | the task sheet (owner, 24 Dec) |

- A total of the whole project is not shown here; the time stands with its days (owner, 24 Dec).
- Habits do not appear in the history.

**Motion.** The head leaves with the scroll, without its own animation; the title in the header fades in over 140 ms (owner, 24 Dec). The line of work opens in 180 ms (owner, 24 Dec). With Reduce Motion both happen at once.

### Project links

The third tab of the [project screen](#project-screen): web addresses that belong to the project.

| Element | Geometry |
| --- | --- |
| Row | 67 tall, 1 px rule between rows; link icon 17 in secondary text, gap 12 |
| Name, website | 16/21.5; 13/19 in secondary text, 2 below |
| `Edit` | 14, secondary text, touch area 44 × 42 at the right edge |
| Action beside the tabs | `+ Link` |

| Place | Text |
| --- | --- |
| Tab | `Links 3`; without links `Links` |
| Website | `example.com ↗`, only the host |
| Sheet | title `Link`, a new one `New link` (owner, 24 Dec); fields `Web address` and `Name`; placeholder `Optional — defaults to website`; for a saved link `Make main link` in main text above `Remove link` in the attention color, separated by 1 px rules (owner, 1 Jan 2027) |
| Error | `Enter an http:// or https:// address.` |
| Toasts | `Link added`, `Link updated`, `Set as main link` with `Undo`, `Link removed` with `Undo` |
| Empty | `No links yet` 16/21; `Save a pattern, video or reference for this project.` 14/20; button `+ Link` |

- A tap on a row opens the website; `Edit` opens the sheet. The sheet has `Cancel` and `Save`, as every form.
- The address is needed, the name is not: without it the host is used.
- The empty text stands in the middle, 72 below the tabs, with its button 44 tall 18 below.

### Project note

A sheet for one note of a project, opened by `+ Note` and by `Edit`. Different from a [note of a day](#note-editor): it has a date without a time, photos, and it can be pinned.

**Structure, top to bottom:** handle · `Cancel`, date, `Save` · text · photos · `+ Photo` and `Pin to project` in one row · `Delete note` for a saved note.

| Element | Geometry |
| --- | --- |
| Header | as in the [task sheet](#task-sheet); the date 15 with an arrow 14 in the middle, 44 tall |
| Text | field 350 wide, at least 136 tall, 16/23, padding 10 × 13; grows by lines |
| Photos | 64 × 64, r 10, gap 8, 10 below the field; a round `×` 22 on the upper right corner |
| Tools | row 44 tall, 10 below: `+ Photo` a secondary button, `Pin to project` 14 with a mark 22 at the right edge |
| Hint | 13/19, caption color, under the tools |
| `Delete note` | 14, attention color, row 44 tall under a rule |

| Place | Text |
| --- | --- |
| Date | `19 Dec 2026`; a new note takes today |
| Placeholder | `What happened? Paste a link here, too.` |
| Hint | `Replaces the pinned note from 2 Dec 2026. It stays in History.`; only when another note is pinned |
| Toasts | `Saved to History`, `Saved and pinned`, `Note deleted` with `Undo` (the last one: owner, 24 Dec) |

- `Save` cannot be used while the text is empty. `Cancel` drops the changes.
- A tap on the date opens the calendar in place, as in the task sheet (owner, 24 Dec).
- A note holds up to six photos. A tap on a small photo opens it over the whole screen; `×` takes it out of the note.
- A web address in the text can be tapped in the history and in the pinned note.

### Stages

The stages of a project in one row between the cover and the tabs (owner, 1 Jan 2027). The row opens the list in place; only the form of one stage is a sheet. A stage is a checkpoint with a name; tasks are not tied to it. This is the only place where stages are edited.

**Row**

| Element | Geometry |
| --- | --- |
| Card | the card of the theme over the full width, padding 10 × 14 × 12; the whole row is one touch area and only opens or closes the list, it has no circle |
| Count | `Stages · 2 of 5`, 12/16, secondary text |
| Name | the current stage, 15 w500, one line, then an ellipsis |
| Arrow | 16 at the right edge, turned up while the list is open |
| Bar | 8 below the name, 3 tall, one segment per stage: finished in the progress color, current at 45 % of it, ahead `rgba(220,236,252,.28)` |
| No stages | `+ Add stages` 14 in the accent color in the place of the row, 44 tall |

**List**

| Element | Geometry |
| --- | --- |
| Row | at least 48 tall, 1 px rule; mark 22, gap 12; name 15, as many lines as it needs; at the right the date or `Current` 12 in secondary text and an arrow 14 |
| Mark | finished: filled with the progress color, dark tick 12; current: ring of the progress color; open: ring 1 px; touch area up to the name, as tall as the row |
| `+ New stage` | row 48 tall under a rule, 14, accent color; a tap puts the field for new names in its place |
| Field for new names | as in [New project](#new-project): field `Add a stage` 44 tall, gap 8, button `Add` 44 tall; 10 above and below (proposed). Without stages it stands alone in the card of the row |
| `Complete project` | the same row under `+ New stage`, only when all stages are finished |

**One stage**

| Element | Geometry |
| --- | --- |
| Header | `Cancel`, title, `Save`, as in the [task sheet](#task-sheet) |
| `Name` | field 44 tall |
| Actions | two secondary buttons 44 tall, gap 10, 10 below the field; the current stage has one button, a finished stage its date 14 on the left and one button |
| Place | row 44 tall: text 14, on the right two buttons 44 × 44, gap 6, arrows 18; the one that cannot be used at 34 % |
| `Open in history ›` | 14, row 44 tall, only for a finished stage |
| `Delete stage` | 14, attention color, row 44 tall |

**Labels**

| Place | Text |
| --- | --- |
| Name in the row | all finished: `All finished`; an ended project with open stages: `Not all finished` (proposed) |
| Date | `1 Jan`, in another year `28 Dec 2026` |
| Title of one stage | `Stage 2` |
| Toast after a pasted list | `3 stages added` with `Undo` (proposed) |
| Actions | `Make current`; `Mark finished`; for a finished stage `Reopen stage` |
| Place | `Position 2 of 8` |
| Question | `Delete stage?`, the name of the stage 15/21, buttons `Cancel` and `Delete stage` |

- A tap on the mark finishes the stage today, a tap on a finished one opens it again; the rest of the row opens the form. Both are saved at once, with a toast `Body finished` or `Body reopened` and `Undo`, which also makes the stage current again if it was chosen (owner, 1 Jan 2027).
- The first open stage is current, unless another one is chosen with `Make current`; the choice holds until that stage is finished (owner, 1 Jan 2027).
- `Mark finished` and `Reopen stage` of a saved stage leave the form open. `Make current` is saved at once as well, with a toast `Body is current` (wording proposed) and `Undo`. The name, the place and the date wait for `Save` (owner, 1 Jan 2027).
- **New stages** are typed in a row: `+ New stage` or `+ Add stages` opens the field with the keyboard, Enter or `Add` saves the name at once as the last stage, and the field is empty for the next one, the keyboard still open. A pasted list makes a stage of every line, without its bullets, numbers and checkboxes. Leaving the field saves the name in it and closes it; Escape drops the name (owner, 1 Jan 2027; proposed: leaving and Escape).
- The list stays open while the tabs change and after a stage is closed.
- `Mark finished` takes today; the date can be changed by a tap on it (owner, 24 Dec). A finished stage that is made current is opened again (owner, 24 Dec).
- The arrows move the stage by one place in the list.
- In an ended project the stages can only be looked at: no current stage, no `+ New stage`, the marks do not act, and the name of a finished stage opens its day in [Project history](#project-history).

### Project status

The word of the status stands on the cover of the [project screen](#project-screen) and opens a menu (owner, 1 Jan 2027). A tap on a status saves it and closes the menu.

| Element | Geometry |
| --- | --- |
| Word | icon, name and an arrow down; an ended project with its day, `Completed · 1 Jan` |
| Option | icon 19, name 15, description 13 below it; tick at the right of the current one |

| Status | Icon | Description |
| --- | --- | --- |
| `In progress` | point in a ring, secondary text | `On your 2026 list` |
| `Frozen` | snow star, secondary text | `Paused, easy to resume` |
| `Completed` | tick in a ring, progress color | `Stays in your 2026 record` |
| `Closed` | half-filled ring, accent color | `Ended unfinished` |
| `Cancelled` | crossed ring, secondary text | `Dropped, notes are kept` |

- Toast with the name and the new status, `Balcony herb garden: Marked completed`, with `Undo`.
- The word for a project and its shelf is `Completed`, for a stage `finished`.

**Ended project.** The project screen of a completed, closed or cancelled project keeps its head, stages and tabs. The star, the deadline, the next step, the tasks still open and `+ Add task` are absent; vision, notes, links and history stay readable, and [results](#project-screen) can be written. Notes, photos and links can still be added (owner, 24 Dec). In a frozen project everything stays (owner, 24 Dec). The menu of the status brings both back (owner, 1 Jan 2027).

### New project

A sheet opened by `+ New project`. Only the name is needed; the rest can be added later.

**Structure, top to bottom:** handle · `Cancel`, title, `Create` · cover and name · `Cover` · `Vision` · `Link` · `Spheres` · `+ Add stages` · `Year` and `Status` · `Deadline & links`.

| Element | Geometry |
| --- | --- |
| Header | as in the [task sheet](#task-sheet), without `···` |
| Cover preview | 72 × 72, r F 16 · A 10, icon 26 centered over the [plate](#plate-of-a-project-without-a-photo) or the photo |
| Icon, name | button 44 × 44 with an icon 20 and field 44 tall, gap 8, 14 to the right of the cover; tapping the cover or icon button opens the icon card |
| `Cover` | five equal square tiles, gap 8, r F 14 · A 10: `Photo` (dashed when empty, thumbnail when set) and the four drawings of the theme; selected tile carries an outline (`rgba(242,249,255,.92)` F · `#e8c68d` A) (owner, 1 Jan 2027) |
| `Vision` | field at least 68 tall, 16/23 |
| `Link` | field 44 tall under `Vision` for the main link of the project, placeholder `https://…` (owner, 1 Jan 2027) |
| `Spheres` | chips 34 tall, gap 8 |
| `+ Add stages` | row 48 tall under a rule, 15, accent color |
| `Year`, `Status` | two segmented controls side by side, 39 % and 61 % of the width, gap 10 |
| `Deadline & links` | row 48 tall under a rule: 15 w500; on the right the value 13 and an arrow 14 |
| Label of a field | 13/17.5 w500, 14 above, 6 below |

**Opened parts**

| Part | Content |
| --- | --- |
| Icon | the card of the [habit form](#habit-form) under the head: twelve icons and `All icons ›` |
| Stages | numbered rows 44 tall with `×`; field `Add a stage` with a button `Add` 44 tall, which takes a pasted list as in [Stages](#stages). The new project opens with its first stage as current |
| Deadline and links | field of the date with `×`; rows of links 44 tall with `×`; field `https://…` with `Add` |

| Place | Text |
| --- | --- |
| Placeholders | `Project name`, `Why this project matters (optional)`, `Add a stage`, `https://…` |
| Year | this year and the next one |
| Status | `In progress`, `Frozen` |
| Value of the closed row | `Optional`; filled `Due 30 Sep · 1 link` |
| Toast | `Project created` |

- `Create` cannot be used while the name is empty. `Cancel` drops everything.
- After `Create` the new project opens. The year is that of the board the sheet was opened from.
- The date opens the calendar in place, as in the task sheet (owner, 24 Dec).
- The sheet grows with the opened parts up to 30 from the top of the screen, then its content scrolls under the header.

### Project settings

A sheet opened by `···` → `Project settings`: the same fields for an existing project. Stages are edited in [Stages](#stages), links in [Project links](#project-links), the status with its explanations in [Project status](#project-status).

| Element | Geometry |
| --- | --- |
| Cover preview | 92 × 92, r F 16 · A 10, icon 26 centered over the photo or drawing |
| Icon, name | button 44 × 44 with an icon 20 and field 192 × 44, gap 8, 14 to the right of the cover |
| `Cover` | five equal square tiles under the head (`Photo` and the four built-in drawings, replacing `Choose photo`); tapping a drawing switches off any photo and keeps the chosen number across themes (owner, 1 Jan 2027) |
| `Vision` | field at least 89 tall |
| `Link` | field 44 tall under `Vision` for the main link of the project, placeholder `https://…` (owner, 1 Jan 2027) |
| `Spheres` | as in a new project |
| `Year`, `Status` | two fields 170 × 44 with an arrow, gap 10; each opens its list in place (owner, 24 Dec) |
| `Also in 2025` | 12/16, caption color, under the year; only for a project of several years |
| `Deadline` | row 55 tall under a rule, 16; value 14 and a chevron; without a date `None` (owner, 24 Dec); opens the calendar in place, with `Remove deadline` 14 in secondary text under it while there is a date (owner, 25 Dec) |
| `Delete project` | 14, attention color, row 44 tall under a rule |

- Title `Project`; `Cancel` and `Save` as in every form. `Save` cannot be used while the name is empty.
- A new year moves the project from its last board only; earlier boards keep it.
- `Delete project` asks first, with the name of the project: `Delete project?`, `It leaves the list with its notes, links and stages. Its tasks stay, without a project.` (owner, 24 Dec), buttons `Cancel` and `Delete project`.

### Boards of the years

How the list of [Projects](#projects) changes from year to year. A new year starts empty, nothing moves into it by itself, and a project that continues keeps one history in all its years.

| Element | Geometry |
| --- | --- |
| Empty year | 26 below the start of the list: title 23/27.5 w300, 10, text 14/21, 18, then two buttons 44 tall, gap 8 |
| Row of a planned project | 61 tall; tile 40; name 15; caption 12.5/17 with `Continued from 2026` in the progress color; star 18 and `×` 15 in touch areas 44 tall at the right edge |
| Line of actions | 44 tall under a rule, 14, accent color, gap 18; the two actions go on two lines when they do not fit |

| Place | Text |
| --- | --- |
| Empty year | `2027 is open`; `Choose projects to continue from earlier years, or start a new one. Nothing from 2026 moves by itself.`; buttons `Continue from earlier years`, `+ New project for 2027` |
| Caption | `Continued from 2026 · Creativity`; `Home · New for 2027` (owner, 24 Dec) |
| Line of actions | `+ Continue from earlier years`, `+ New project` |
| Toasts | `Added 2 projects to 2027`; `Removed from 2027 (2026 untouched)`; both with `Undo` |

- The star puts a project in focus of that year; continuing never does it. A project in focus is a card in `In focus`, as this year.
- `×` takes the project off this year only and stands on boards ahead. Only a continued project has it: one that is new for that year has no other year to stay in and is removed with `Delete project` in its settings (owner, 25 Dec). On the board of this year the same action is in `···` of the project (owner, 24 Dec).
- `+ New project` stands under the active projects of this year and of the years ahead; `+ Continue from earlier years` beside it while there is a project to continue (for this year: owner, 24 Dec). A past year has neither.

**Sheet `Continue into 2027`**

| Element | Geometry |
| --- | --- |
| Title | 22; close button 32 |
| Explanation | 13/19, caption color |
| Heading of a group | 11/16 caps, 12 above |
| Project | 65 tall, 1 px rule; mark 22, gap 11; name 15/19.5; caption 13/16.5, 2 below |
| Button | 350 × 46, 24 from the bottom edge, stays while the list scrolls; the list fades 18 above it |

| Place | Text |
| --- | --- |
| Explanation | `Nothing is chosen for you. Pick projects for 2027, then set the focus on the 2027 board.` |
| Groups | `2026 focus`, `Other 2026 projects`, `Earlier years · 2025`; an empty group is absent |
| Caption | `Creativity · Sleeves · 2 of 4`, `Health · In progress`, `Creativity · Frozen` |
| Button | `Select projects to continue` cannot be used; then `Continue 2 projects into 2027` |

- Offered are projects in progress and frozen ones, never ended ones. A project that is already on the board stays in the list with `Already in 2027` and cannot be chosen.

### Shelves of a year

The rows of `Frozen`, `Completed` and `Archive` on [Projects](#projects); sizes are given there.

| Shelf | Caption of a row | Action |
| --- | --- | --- |
| `Frozen` | `Home · Paused 28 Nov` | `Resume` |
| `Completed` | `Home · Finished 3 Nov · 3 h 10 min` | `Restore` |
| `Archive` | `Creativity · Closed 19 Sep`, `Home · Cancelled 2 Aug` | `Restore` |

- The name of the `Completed` shelf is in main text, the other two in secondary text. The count stands at the right edge.
- `Resume` and `Restore` make the project active again; toast with `Undo`. A tap on the row opens the project.
- A shelf keeps the newest at the top (owner, 24 Dec). The time is the total of the project and is absent when nothing was logged.

### Bottom sheet and controls

Common parts of every screen. Fills are in [Colors](#colors), edges and shadows in [Materials](#edges-and-shadows-of-parts), press and movement in [Motion](#motion).

**Bottom sheet**

| Element | Frosted Light | Celestial Atlas |
| --- | --- | --- |
| Place | full width, bottom at the screen edge, above the bottom bar; as tall as its content; at the top at least the header of the screen stays visible (owner, 24 Dec) | same |
| Radius | 26 | 16 |
| Drag zone | 26 tall, handle 42 × 4, 11 from the top | same |
| Body padding | 2 / 20 / 24 | same |
| Title | 22 w300 | Literata 22 |
| Close button | 32 × 32 | same |

Closes with the close button, a tap on the backdrop, a pull down or a flick. Unsaved text is kept until the sheet is opened again (owner, 24 Dec).

**Controls**

| Element | Frosted Light | Celestial Atlas |
| --- | --- | --- |
| Field | label 12, 6 below it the input: 44 tall, r 14, padding 10 × 13, text 16 | input r 10 |
| Between fields | 14 | same |
| Segmented control | 38 tall, padding 3, r 14, thumb r 12; text 13, padding 7 × 6, chosen w500 `#ffffff` | 40 tall, r 10, thumb r 8, chosen w500 `#ffe1a7` |
| Chip | 31.5 tall pill, padding 7 × 12, text 13, dot 7, gap 6; between chips 8 | 33.5 tall |
| Stepper | 40 tall pill, padding 4 × 6, gap 10; buttons 30 × 30, sign 17; value 14 w500, at least 34 wide | same, 1 px frame |
| Primary, secondary button | 44 tall, r 14, 14.5 w500; two in a row share the width, gap 10 | r 10 |
| Toast | side margins 20, 12 above the bottom bar, padding 11 × 14, r 18, text 13.5; action w600 | r 10 |
| Switch | 46 × 26, knob 20, 3 from the edge | same |
| Settings row | 60 tall, title 14.5 w500, caption 12, 1 px rule between rows | same |

**Small menu.** Opened by `···`; inside a sheet the sheet under it is darkened by `rgba(5,14,25,.50)`, on a page nothing is darkened.

| Element | Frosted Light | Celestial Atlas |
| --- | --- | --- |
| Size | 254 wide, r 17 | r 10 |
| Row | at least 49 tall, padding 19; icon 19, gap 12, text 15; a second line 12/16 in caption color | same |
| Fill | `rgba(56,80,114,.97)`, top line `rgba(246,252,255,.16)` | `#1e3042`, frame `#f0d6a266` |
| Shadow | `0 14 34 rgba(4,12,24,.50)` | `0 14 34 rgba(4,12,24,.60)` |
| `Delete` | last, under a 1 px rule, icon and text in the attention color | same |
| Movement | 180 ms, from 96 % of its size at the button; fades in 140 ms (owner, 24 Dec) | same |

Closes with a choice or a tap outside.

**States**

| State | Look |
| --- | --- |
| Pressed | smaller for a moment, see [Motion](#motion) |
| Keyboard focus | line 1.5 px of the accent color, 2 outside |
| Placeholder | caption color |
| Cannot be used | 34 % (owner, 24 Dec) |
| Error under a field | text 12 in the attention color, 6 below the input; the frame of the input takes the same color (owner, 24 Dec) |
| Checkbox | ring; done: filled with the progress color and marked |
| Chip chosen | fill of a chosen segment, ring 1 px of the progress color, text `#ffffff` |
| Toast with an action | stays 3.2 s; `Undo` returns the change and closes it |

### Task sheet

Opened by a tap on the title of a task anywhere, by `Edit` in Inbox, and by `+ Add task` on a project. The common [bottom sheet](#bottom-sheet-and-controls) with its own header. Everything is edited in place; there is no separate reading view.

**Structure, top to bottom:** handle · `Cancel`, title, `···`, `Save` · task title and note · time spent · date and repeat rule · part of day · spheres · project. A 1 px rule separates the groups. When the sheet is taller than the screen, the header stays and the rest scrolls under it.

**Geometry.** Counted from the top of the sheet. The sheet grows upwards with its content, at most to 30 below the top of the screen.

| Element | Geometry |
| --- | --- |
| Header | 52 tall under the 26 px handle zone; `Cancel` 15 at x 20, 44 tall; title 19 centred; `···` 44 × 44 at x 251; `Save` 71 × 40, right edge at x 370, r as a primary button, text 15 w600 |
| Switch of the kind | the title of an existing task, habit, note or idea, with an icon of two arrows 16 (owner, 25 Dec), 8 after the text; 44 tall |
| Task title | recessed field in the look of the note, 14 below the header; padding 11 × 13, 21/26.5 w500, the placeholder w400; grows by lines; focus border in accent color; a tap anywhere in the frame puts the caret (owner, 1 Jan 2027) |
| Note | compact recessed field (shared field fill, border, shadow and control radius), margin 8 above and 14 below, padding 10 × 13, gap 8; leading note icon 15 aligned to the first line in muted ink; text 16/22.7 in primary ink, grows by lines from one line; focus border in accent color (owner, 30 Dec) |
| Time spent | row 54 tall: label 14, value 16 w500, chevron, then the timer button 40 tall with icon 15 and text 14 |
| Time spent, open | two fields under the row, 170 × 44, gap 10; number 17, unit 14 on the right; 12 below them |
| Timer running | value in the progress color, pause 44 × 44, `Stop` 81 × 40; line 13/17.5 below, the block is 81 tall |
| Group | heading 13/17.5 w500 in a line 22 tall, 6 above its control; 9 above the heading, 12 below the control: 89 tall |
| Date | segmented control 350 × 40, three equal parts (owner, 24 Dec) |
| Part of day | segmented control 350 × 40, five equal parts; the last one is the time: a clock icon 16, or the chosen time (owner, 25 Dec) |
| Repeat rule | row 40 tall under the date: icon 16, text 14, chevron at the right edge |
| Spheres, project | chips 34 tall, gap 8, wrapping (owner, 24 Dec); `All 7 ›` 13 w500 on the right of the heading |
| Calendar | opens under the date, 250 tall: month 15 w500 and two arrows 44 × 44; weekdays 12; day circle 32, week pitch 36, number 14 |

**Labels**

| Place | Text |
| --- | --- |
| Header | `Task` with the icon of the switch; a new one `New task` |
| Empty title, empty note | `What needs doing?`, `Add a note` |
| Time | `Time spent`, `18m`, `Start`; open: `Hours`, `Minutes` |
| Timer running | `Running`, `00:42`, `Stop`; below `18m before this session · Stop saves the timer` |
| Date heading | the date itself: `Today · 19 Dec`, `Tomorrow · 20 Dec`, `Fri · 25 Dec`, with the year when it is another one; `No date` |
| Date | `Today`, `Tomorrow`, `Date` with a calendar icon 15 |
| Repeat | `Every Saturday`; shown only when the task repeats |
| Part of day | `Morning`, `Day`, `Evening`, `Any time`, then the clock icon or `14:30`; with a time the heading is `Day · 14:30` (owner, 25 Dec) |
| Spheres | `Spheres`, `All 7 ›`, `Less ⌃` |
| Project | `Project`, `Project · None`, `Project · Next step`; `All 15 ›`, `Less ⌃` |

**Behavior**

- `Save` applies everything and closes, `Cancel` drops the changes. `Save` cannot be used while the title is empty. A pull down or a tap on the backdrop closes the sheet and keeps the changes as a draft until it is opened again (owner, 24 Dec).
- Time spent is closed on opening. A tap on it opens the two fields with the total of the day. There are no `±15` buttons.
- `Stop` records the running time at once, and `Cancel` does not take it back. The fields are edited only while the timer does not run.
- `Date` opens the calendar in place; the week begins on Monday. A chosen day closes the calendar, stays marked on `Date` and is written in the heading. When there is no date nothing is marked.
- **Time** (owner, 25 Dec). A tap on the last segment opens the time picker of the phone. The time chooses the part of the day; a tap on any other segment, or `Reset` in the picker, clears the time. A task without a date gets today; when the date is removed, the time goes too.
- **Spheres.** Several can be chosen. Collapsed, the row shows the chosen ones and then suggestions, up to three in all; more chosen ones are all shown. `All` opens the full list in place.
- **Project.** One can be chosen; another tap on it clears it. Up to three suggestions, the chosen one first.
- **Mutual filter.** Chosen spheres narrow the suggested projects to those of any of them, more matches first; a chosen project narrows the suggested spheres to its own. Unrelated suggestions never fill empty places. A chosen project adds its spheres; a cleared project leaves them.
- **New task** (owner, 24 Dec). The same sheet with an empty title and the keyboard open, without `···` and `Time spent`. From a project the project and its spheres are already chosen and there is no date.
- With the keyboard open the sheet stands on it and the edited line stays visible (owner, 24 Dec).

**Task, habit, note or idea** (owner, 25 and 26 Dec). The title of the sheet of an existing task, habit, day note or idea is a switch; a new entry has a plain title. A tap opens the [small menu](#bottom-sheet-and-controls) under the title with `Task`, `Habit`, `Note`, `Idea`, the present kind marked. Another kind opens its own form in the same place, filled in with what both kinds have; the first kind chosen again brings its form back with its changes.

| Place | Text |
| --- | --- |
| Toast after `Save` | `Task turned into a habit`, `Note turned into an idea`, in the same way for the other kinds, with `Undo`, then `Restored` |
| A habit out of a longer text | notice above the name: `The rest of the text will not be kept`, `A habit has only a name.` |
| While the timer runs | the other kinds cannot be used and say `Stop the timer first` |

- Nothing changes before `Save`; `Cancel` leaves the entry as it was. What passes on and what stays in the past: `docs/design-spec.md` 3.2.

**`···` menu.** The [small menu](#bottom-sheet-and-controls), right edge at x 370, 2 below the header buttons.

| Item | Result |
| --- | --- |
| `Make next step` | only for a task of a project; the heading becomes `Project · Next step`. On the next step it reads `Remove from next step` |
| `Repeat` | the repeat settings. Without a date it cannot be used and says `Choose a date first` |
| `Move to Inbox`, `Keep project and spheres` | clears the date; `Save` applies it. Absent when there is no date. A task of a project is not listed in Inbox (owner, 17 Dec), so there the item reads `Remove date`, `Stays in the project` (owner, 24 Dec) |
| `Delete` | the menu turns into the question `Delete “Compare the two cuffs”?` with `Cancel` and `Delete task`; then the sheet closes and a toast says `Task deleted`. While the timer runs it cannot be used and says `Stop the timer first` |

**Repeat settings.** Replace the content of the sheet: header `Cancel`, `Repeat`, `Apply`.

| Element | Geometry and text |
| --- | --- |
| Presets | rows 49 tall, 16: `No repeat`, `Every day`, `Every Saturday`, `Every month · day 19`, `Every year · 19 Dec`, `Custom ›`; they follow the date of the task. The chosen one is in the accent color with a check |
| Custom, interval | `‹ Presets` 44 tall; `Every`, number field 75 × 44, unit field: `days`, `weeks`, `months`, `years` |
| `Repeat on` | weeks only: seven buttons 47 × 40, gap 4, `Mo` to `Su`; at least one stays chosen. Months: `Day of month` with a number field. A interval fields stay recessed ink; a chosen weekday is `#21354c` with a quiet brass frame `rgba(232,198,141,.55)` and text `#e8c68d`; upcoming dates stay plain text (owner, 30 Dec) |
| `Ends` | segmented `Never`, `On date`, `After`; below it `Until` with a date field, or `After`, number field, `occurrences` |
| `Upcoming dates` | at the bottom, above a rule: the next three dates in the accent color, 15. Otherwise one line: `One-time task`, `Check the interval and end date.`, `No dates before the end.`; with the last two `Apply` cannot be used |

`Apply` returns to the sheet, where `Save` keeps the rule; `Cancel` returns without a change.

**A repeating task: one day or the series.** On `Save` with changed fields, and on `Move to Inbox`, the content of the sheet is replaced by a choice.

| Element | Geometry and text |
| --- | --- |
| Title | `Save changes` or `Move to Inbox`, as a sheet title |
| What changes | 15/21: `Plan a family walk`; a moved day in the accent color `Sat 19 Dec → Sun 20 Dec`; for Inbox `Plan a family walk · Sat 19 Dec` |
| Two choices | cards at least 80 tall, gap 9, padding 16: title 16.5, line 14 below it, chevron on the right; A ink cards with a thin frame and a simple chevron; a moved series date is golden text (owner, 29 Dec) |
| `Only this time` | `Next walk · Sat 26 Dec`: this day becomes a task of its own, the series goes on |
| `This and future` | `Next walk · Sun 27 Dec`; for Inbox `End the series. Keep one undated task.` |
| `Back to task` | 44 tall, centred, accent color: returns to the sheet with the changes |

- Past days never change.
- Changed time spent belongs to its day and is saved without the question (owner, 24 Dec).
- `Delete` on a repeating task asks the same way: `Only this time` skips the day, `This and future` ends the series (owner, 24 Dec).

**Colors and materials.** The sheet, buttons, fields, segmented control, chips and cards follow [Colors](#colors) and [Materials](#materials).

| Part | Frosted Light | Celestial Atlas |
| --- | --- | --- |
| Title of the sheet | Manrope w300 | Literata w400 |
| Task title and note | Manrope, main and secondary text | same |
| `All 7 ›`, repeat rule, `Apply` | accent | accent |
| `Save` | primary button | primary button |
| `Start`, `Stop`, two time fields | secondary button, field | same |
| Running time | `#9ceee2` | `#e8c68d` |
| Chosen day of the calendar | fill and line of light of a primary button without the glow, number `#ffffff` w600 | `#e8c68d`, number `#101d2e` w600 |
| Rules between groups | fade at both ends | full width |

**Motion**

| Movement | Value |
| --- | --- |
| Sheet, thumb, chips | see [Motion](#motion) |
| Time fields, calendar, full lists open | the sheet grows in 260 ms, `cubic-bezier(.22, 1, .36, 1)`; the new part fades in during 180 ms (owner, 24 Dec) |
| Repeat settings, choice of the series | the content crossfades in 180 ms while the height changes in 260 ms (owner, 24 Dec) |
| Reduce Motion | everything changes at once |

On phones up to 345 px wide nothing gets smaller: chips wrap, the note of a choice takes a second line, the content scrolls.

### Inbox

A sheet over the current screen, opened with `From Inbox ›` at the end of the list on Today and from Menu. It is for deciding, not for storing: every row can be sent to today, finished or opened.

**What is in the list.** Open tasks without a project (owner, 17 Dec) that have no date or no sphere. Opening and closing the sheet never changes the list. There is no sorting, no counter and no field for adding: tasks are added with `+`.

**Structure, top to bottom:** handle · title and close button · `Added 19 Dec` with the tasks captured today · `Earlier` with the rest · footer with the last action and `View Today →`. Newest first in both groups. A group without tasks is not shown.

| Element | Geometry |
| --- | --- |
| Sheet | from y 98 to the bottom edge, always the same height; only the list scrolls |
| Title, close button | 22 in a row 44 tall; 32 × 32 |
| Group heading | 44 tall, 14 w500, accent color; `Hide` on the right folds the group into `Show 3 ›`. `Earlier` does not fold; 9 above it |
| Row | 57 tall, 16/21, up to two lines; chevron 19 at the right edge; 1 px rule below |
| Open row | card 370 wide (10 past the text on both sides), 110 tall: the same title row, then three secondary buttons 113 × 44, gap 6, text 13 |
| Footer | 61 tall, rule on top; message 13 on the left, `View Today →` 15 on the right |

**Labels and taps**

| Tap | Result |
| --- | --- |
| Row | opens it and closes the one opened before; another tap closes it |
| `+ Today` | sets today. A task without a sphere stays in the list and shows `Today` instead of the chevron; the footer reads `1 added to Today`. A task that has a sphere leaves the list (owner, 24 Dec) |
| `✓ Done` | the task leaves the list; the footer reads `Completed` with `Undo`, which returns it to its place with its previous date |
| `Edit` | the task sheet; after `Save`, `Cancel` or deleting it returns here (owner, 24 Dec) |
| `View Today →` | closes the sheet and shows today |
| Close button, backdrop, pull down | close the sheet |

- A date other than today is shown the same way: `Tomorrow`, `25 Dec` (owner, 24 Dec).
- Empty: `No open tasks` 16 and below it `What you save with + lands here.` 13, in the middle of the list (second line: owner, 24 Dec).
- The message in the footer stays until the next action (owner, 24 Dec).

**Look.** Sheet, card and buttons as in [Materials](#materials): the open row is a card of the panel. Titles of tasks are main text, chevrons caption color, headings, `Today`, `Undo` and `View Today →` accent. In Celestial Atlas the open row is flat matte `#18293d` with a quiet slate frame `rgba(218,229,240,.10)`; `+ Today` is warm brass (`#e8c68d` on `rgba(232,198,141,.12)`, frame `rgba(232,198,141,.36)`); `Today` stays plain text (owner, 30 Dec).

**Motion.** A row opens and closes in 180 ms; a finished task leaves in 180 ms and the list closes up (owner, 24 Dec). With Reduce Motion both happen at once.

### Quick add

Opened with `+` of the bottom bar on every screen; closes back to the same screen at the same place. Opens in the small centered window of [Idea catcher](#idea-catcher) rather than a bottom sheet, with no grab handle (owner, 2 Jan 2027). One field for everything, and a tap on one of four places saves the text there (owner, 28 Dec).

**Structure:** title and close button · text field · `One per line` · hint · four places.

| Element | Geometry |
| --- | --- |
| Window | 342 wide, centered in the screen, as tall as its content and at most up to 30 from the top and the bottom of the screen, then the body scrolls; radius, fill and scrim of a sheet, edge and shadow of the small menu, no handle; 8 above the header, 12 below the last row (as the [window of an idea](#idea-catcher)) |
| Title, close button | 22 in a row 44 tall; 32 × 32 |
| Field | as wide as the window without its margins of 20, at least 76 tall, 6 below the title row; text 16/24, padding 14, r as a field; grows by lines |
| `One per line` | row 48 tall, 9 below the field: switch 46 × 26, then text 15.5, gap 12 |
| Hint | 14/19, secondary text; 8 above, 12 below |
| Places | one row over the whole width, 8 below the field, spread evenly, touch area 44 tall: icon 18, stroke 1.55, gap 6, name 14. The main place is a pill 36 tall, name w500, padding 12 on the left and 14 on the right; the others have no frame |
| Places with a later date, or at 345 and narrower | only the main one keeps its icon (proposed) |

**Labels and behavior**

| State | Switch | Hint | Places |
| --- | --- | --- | --- |
| Empty | hidden | none | cannot be used |
| One line | hidden | none | `Today` with a sun, `Inbox`, `Note`, `Idea` with a light bulb |
| Two or more lines with text | off | `The first line is the title. The rest goes under it.` | same |
| Same, switch on | on | `3 tasks or ideas. A note keeps the lines together.` (proposed) | same |

- The keyboard opens once the window has come in, and the window stands in the middle of the space left above it (16 from the keyboard at the least). Placeholder: `What’s on your mind?`
- The switch is off every time; when fewer than two lines remain it turns off and disappears.
- The order of the places never changes. The main one is `Today` on Today, `Idea` in the [Idea catcher](#idea-catcher) and `Inbox` on every other screen.
- `Today` makes a task of today in `Any time`. While Today shows a later day, the place carries its date, `Wed, 30 Dec`, and the task goes there; with a past day it stays `Today` (proposed), because an open task of a past day is carried over. `Inbox` makes a task without a date. Neither has a project or a sphere. `Note` adds a note to the current day with the current time, `Idea` an idea to the Idea catcher.
- After saving the window closes and a toast says `Task saved · Today`, `Task saved · Wed, 30 Dec`, `3 tasks saved · Inbox`, `Note saved · Today`, `Idea saved · Idea catcher` or `3 ideas saved · Idea catcher`.
- Closing without saving (by `×`, tapping outside, Escape or system Back) keeps the text until the next opening.
- A tap on `+` inside a project does the same. A task for the project is added with its own `+ Add task`.

**Look.** The main place has the fill of the primary button, the others are main text without a fill. The field is the common field; the switch as in [Controls](#bottom-sheet-and-controls). In Celestial Atlas the field keeps a quiet frame `rgba(218,229,240,.14)`; the hint has a 2 px left brass bar `rgba(232,198,141,.55)`; the secondary places are warm brass `#e8c68d` (owner, 30 Dec).

**Motion.** The window comes in 180 ms from 96 % of its size and fades out in 180 ms (as the [window of an idea](#idea-catcher)); with Reduce Motion at once.

### Floating timer

A panel over the list with the running timer, on every screen with the bottom bar.

| Element | Geometry |
| --- | --- |
| Panel | 52 tall, 10 from the screen edges, 6 above the bottom bar; r F 18 · A 10; padding 18 on the left, 6 on the right |
| Time | 15/18 w500, progress color; from an hour on `1:02:15` (owner, 24 Dec) |
| Title | 14/19, one line, ends with an ellipsis |
| Buttons | three, 44 × 46 each: pause, stop, check; icons 20, 19, 21 |
| Mark of several timers | arrow up 13 after the time (owner, 24 Dec) |

| Action | Result |
| --- | --- |
| Pause | stops the count; the button turns into a triangle, the time into secondary text. The panel stays |
| Stop | saves the time, the task stays open; toast `Time saved · Task still open` |
| Check | saves the time and finishes the task; toast `Task completed · Time saved` |
| Title, one timer | Today, at this task |
| Title, several timers | the sheet `Timers` |

- **Several timers.** Every task can have its own. The panel shows the one touched last, also when it is paused, and carries no number. After `Stop` or the check it goes to the running timer touched last, then to a paused one; without timers it disappears.
- **Sheet `Timers`:** title, close button, `Choose the timer to show on the panel.` 14, then rows 64 tall with a rule on top: title 16, below it `Running · 18:04` or `Paused · 4:12` 13. The timer on the panel has a check at the right edge (owner, 24 Dec). A tap chooses the timer and closes the sheet.
- A time habit uses the same panel without the check: its goal marks the day by itself (owner, 24 Dec).
- The list below gets 58 px more room at its end, so its last row can be reached (owner, 24 Dec). A toast stands 12 above the panel (owner, 24 Dec).
- Sheets, the calendar and the opened summary cover the panel (owner, 24 Dec).

| Part | Frosted Light | Celestial Atlas |
| --- | --- | --- |
| Fill | `rgba(46,68,98,.97)` (owner, 24 Dec) | flat matte `#1b2d42` inside a 1 px subtle brass frame `rgba(236,214,176,.24)` (owner, 30 Dec) |
| Frame, shadow, top line | as a toast (owner, 24 Dec) | `0 8 22 rgba(3,9,18,.48)`; plain icon buttons without discs (owner, 30 Dec) |
| Time, check | `#9ceee2` | `#e8c68d` |
| Pause, stop, title | main text | main text |

**Motion.** Appears and leaves as a toast: 260 ms and 200 ms (owner, 24 Dec). The time changes once a second without movement.

### Calendar

The whole-screen month calendar, opened from the date on Today. The theme mockups do not draw this screen, so its look was drawn anew and accepted (owner, 24 Dec). The days as photo cards and the preview of a day come from a later study (owner, 29 Dec 2026). A day has no plan dot (owner, 28 Dec 2026).

**Structure, top to bottom:** title, `Today` and `Close` · `Week | Month` · weekday initials · panel with the months one under another · preview of a day at the foot of the panel. The header, the switch, the initials and the preview stay in place, only the months scroll. There is no bottom bar.

| Element | Geometry |
| --- | --- |
| Title `Calendar` | x 20, 21/24, in a row 44 tall at y 6 |
| `Today`, `Close` | 14/20, touch area 44 tall, 16 between the words, the last one ends at x 370 |
| `Week`, `Month` | segmented control at y 54, x 20 to x 370 (proposed) |
| Weekday initials | y 100 (proposed), 12/17.5, Monday first, above the columns |
| Panel | top 128 (proposed; 82 before the switch: owner, 24 Dec), down to the edge of the screen; months start 20 below its top |
| Month | name 19/21 at x 20, 8 to the first week, 22 after the last one |
| New year | over January the number of the year, 32 in the display font and the main text color, at x 20, with a line 1 px from 12 after it to the edge of the panel; 36 above it and 40 to the name of the month (proposed) |
| Columns | seven equal, from x 8 to x 382; gap 4 between the columns and between the weeks |
| Day | square card 50 × 50 in every month, the whole of it is the touch area; radius F 10, A 6 (owner, 29 Dec 2026) |
| Number | 11.5/14 w500 at 5 × 4 from the corner; on a plate 17 × 16, radius 5, 3 from the corner, 10 w600 |

**States of a day**

| State | Look |
| --- | --- |
| Usual | quiet card: F `rgba(238,248,255,.048)` with an edge .75 `rgba(246,252,255,.068)`, A `rgba(18,32,48,.54)` with an edge .75 `rgba(230,203,153,.13)`; number in the third text color, A in the number font |
| Has a photo | the photo fills the card without a veil, with a thin rim: F .75 `rgba(255,255,255,.24)`, A 1 `rgba(230,203,153,.28)`; number white on a plate `rgba(11,20,34,.64)` |
| Today | ring outside the card in the progress color, F 1.8, A 1.7; plate in the same color, number dark w700 |
| Day of the preview | the card at 1.03 with a frame outside it: F 2 px `rgba(255,255,255,.94)`, A `#e8c68d` 1.5 px after a dark ring 2 px; plate F `rgba(246,251,255,.94)`, A `#e8c68d`, number dark w700 |

- Today that is also in the preview looks as the day of the preview.
- The name of the current month is in the main text color (F w500), the other names in the accent color (F w300).

**Preview of a day** (owner, 29 Dec 2026). The foot of the panel from edge to edge, without a card of its own, a little darker, under a hairline that fades at its ends (F) or an even one (A). Padding 16, at the bottom 20 or the safe area when it is larger. The sizes are those of the larger preview the owner drew on a screenshot; the exact numbers are (proposed).

| Element | Geometry and text |
| --- | --- |
| Photo | 160 × 160, on narrow phones 40 % of the width, radius F 12, A 7; 16 to the text. Without a photo the dashed slot `+ Photo` of the same size and in the colors of the slot in the day summary, so the preview never changes its height |
| Date | `20 Dec · Sun`, 19 in the display font |
| State | `Calm · 8 / 10`, 14, second text color; `No mood yet` |
| Note | the first note of the day, 14, main text, up to three lines, on phones up to 375 px wide two; none without a note |
| Facts | 12, third text color: a past day `3 tasks · 4 habits`, today `1 of 3 done · 2 habits`, later days `3 tasks` or `Nothing planned` |
| Buttons | at the foot, in the same place for every day: `Open day ›` 14 w600 in the accent color on the left, two round arrows 32 on the right, 44 high to the finger |

On phones up to 345 px wide the texts of 14 are 12.

**Taps and behavior**

| Action | Result |
| --- | --- |
| Day | the preview shows it; the calendar stays |
| The day of the preview again, `Open day` | the calendar closes, Today shows that day |
| Arrows | the previous and the next day with a photo; past the last one they start over. The months scroll when the card of that day is out of view |
| Photo in the preview | the [photo of the day](#photo-of-the-day) in the middle of the screen |
| `+ Photo` | the photo picker of the phone, for the [photo of that day](#photo-of-the-day) (owner, 31 Dec) |
| `Today` | selects today and scrolls to it; the calendar stays open |
| `Close`, a swipe to the left | closes, the day does not change; the swipe is (proposed) |

- Opens with the month of the selected day at the top.
- Opens in the view used last, in `Month` after a reload (proposed).
- The months run both ways from today, past the first record and past the next year (owner, 29 Dec 2026): whole years, two before and two after the present one, more when a record is older (proposed).

**Week** (all values proposed; the content is that of `docs/design-spec.md` 3.3). In the place of the initials stands the week with two arrows, under it seven cards one under another.

| Element | Geometry and text |
| --- | --- |
| Week | row 44 tall at y 94: `21 – 27 Dec`, `28 Dec – 3 Jan`, with the year when it is another one, 15 w500 in the middle; arrows 18 in 44 × 44 at the edges |
| Panel | top 140; cards 16 from its sides and its top, gap 8 |
| Card of a day | card of the theme, padding 10 × 12 and 16 on the right |
| Date | 40 wide: `Mon` 12, number 22/28 in the display font; today w600 in the progress color |
| Load | line of light 4 on a faint track, its length measured by the fullest day of the week; on the right, 84 wide, `3 tasks` or `1 of 3 done` 12. An empty day has only the words `Nothing planned` |
| Tasks | up to three titles 14/20, one line each, with the time before the title; then `+3 more` 12. Four are shown in full |
| Completed task | secondary text, struck through |
| Selected day | frame 1 px in the accent color |

- A tap on a card shows the day on Today and closes the calendar. `Today` selects today and returns to its week.
- The arrows run over the same months as the `Month` view. When the cards are taller than the screen, the selected day is in view.

**Look** (owner, 24 Dec). The background and the panel are those of secondary screens in [Materials](#materials): F sky with the window light and mist glass, A night paper without engraving. `Today` is in the accent color, `Close` and the initials in secondary text. The months fade at the edges of the panel: 14 at the top, 18 at the bottom.

**Motion.** Today moves to the right and the calendar comes in from the left, 320 ms, `cubic-bezier(.22, 1, .36, 1)`; closing runs back (owner, 24 Dec). Under a swipe both screens follow the finger, see [Motion](#motion). A pressed day shrinks to .95 in 140 ms, the photo of the preview to .96. With Reduce Motion the screens change at once.

**Phones.** Text and the preview keep their size, the cards stay square: 40 at 320, 46 at 360, 52 at 402. On a screen too short for the whole month the calendar opens lower, with the week of the day in view.

### Notes

All day notes in one list, opened from Menu. Reading and editing only: a new note comes from `+` or from Today.

**Structure, top to bottom:** Back and title in one line · panel with the days · bottom bar with `Menu` active (owner, 24 Dec). Newest first, both the days and the notes of a day.

| Element | Geometry |
| --- | --- |
| Back | circle 44 × 44, x 14, y 6, chevron 20 |
| Title `Notes` | x 70, 32/38, on the middle line of the button |
| Panel | top 68; the list starts 22 below it |
| Heading of a day | name 19/24, date 14/20 beside it on the same baseline, gap 9; 24 above, 2 below |
| Note | time 14 in a column 48 wide, gap 10; text 16/23 at x 78; 14 above and below |
| Between notes of a day | rule 1 px; none after the heading and between days |

**Labels**

| Day | Heading |
| --- | --- |
| Today, yesterday | `Today` `Sat, 19 Dec 2026`; `Yesterday` `Fri, 18 Dec 2026` |
| Earlier | `Wednesday` `16 Dec 2026` |
| No notes at all | `No notes yet` 16 and below it `Save one with +, or on Today.` 13 in the middle of the panel (owner, 24 Dec) |

- A note is shown in full with its line breaks. A tap opens the [note editor](#note-editor); after it the list stays at the same place.
- Names of days are in the accent color, dates and times in secondary text, notes in main text. Background, panel and fades are those of the [calendar](#calendar) (owner, 24 Dec). Headings stay clean without decorative `✦` glyphs (owner, 30 Dec).
- On narrow phones only the text column gets narrower.

### Idea catcher

Everything that is not a task yet: an idea is written down in a second and waits as long as it likes (owner, 26 Dec). Opened from Menu; a new idea comes from [`+`](#quick-add) and from `+ Idea`, which opens the same window (owner, 28 Dec, 2 Jan 2027). There are no tags, folders and counters, and nothing here reminds of itself on Today.

**Structure, top to bottom:** Back, title and Search in one line · panel: `Remember this?` with one old idea · the months with their ideas · `Grown`, folded · bottom bar with `Menu` active.

| Element | Geometry |
| --- | --- |
| Back, title, panel | as in [Notes](#notes) |
| Search button | circle 44 × 44 at the right edge x 332, y 6; icon 21; the look of Back |
| Heading of a month | name 19/24, year 14/20 beside it on the same baseline, gap 9; 24 above, 2 below |
| `+ Idea` | on the line of the first heading at the right edge, 14, accent color, touch area 44 tall; without ideas 16 below the text in the middle (proposed) |
| Idea | the whole text 16/21 with its own line breaks (owner, 1 Jan 2027): the first line in main text, the rest 2 below it in secondary text (proposed); an arrow 19 at the right edge, in the middle of the height; at least 57 tall, rule 1 px between the ideas of a month |
| `Remember this?` | heading as a month, with the day beside it; the idea is the open card of [Inbox](#inbox) with three buttons 44 tall, gap 6, text 13 |
| `Grown · 3` | 44 tall under a rule, 15, secondary text, chevron 16; its rows in secondary text, on the right 13 what the idea has become |

| Place | Text |
| --- | --- |
| Months | `December` `2026`, the newest first; in a month the last caught idea first |
| Old idea | `Remember this?` `8 Oct`, with the year when it is another one; `→ Task`, `→ Project`, `Keep` |
| What an idea has become | `Task ›`, `Project ›`, `Habit ›`, `Note ›` |
| No ideas | `No ideas yet` 16 and below it `Catch one with +. It can wait here as long as it likes.` 13 in the middle of the panel |

- **`Remember this?`** shows one idea a day out of those older than a month. After any answer the block is gone until tomorrow; `Keep` returns the idea to its month and lets it rest for another month. Without such ideas there is no block.
- **`→ Task`** makes a task in Inbox with one tap: the first line is the title, the rest the note. Toast `Task saved · Inbox` with `Undo`, then `Restored`.
- **`→ Project`** opens [New project](#new-project) with the first line as the name and the rest as the vision; a first line longer than a name is cut after a word, and the vision keeps the whole text (proposed). `Cancel` there leaves the idea as it was.
- An idea that has become something moves to `Grown`, and a tap on it opens what it has become. When that was deleted, the row opens the idea itself (proposed).

**Window of an idea.** The arrow, or a tap anywhere on the idea, opens a small window in the middle of the screen where the text is edited; it is not a sheet (owner, 1 Jan 2027). The same window opens from [Search](#search).

| Element | Geometry |
| --- | --- |
| Window | 342 wide, as tall as its content and at most up to 30 from the top and the bottom of the screen, then the body scrolls; radius, fill and scrim of a sheet, edge and shadow of the small menu, no handle; 8 above the header, 12 below the last row (proposed) |
| Header | as in the [task sheet](#task-sheet): `Cancel`, the [switch of the kind](#task-sheet) `Idea`, `Save`; rule below |
| `Caught 24 Dec` | 14, secondary text, 12 below the header; with the year when it is another one |
| Text | field as wide as the window without its margins of 20, at least 119 tall, 8 below; 16/23, padding 12 × 13; grows by lines |
| `→ Task`, `→ Project` | two equal buttons in a row, 44 tall, gap 8, 14 below the field; text 14.5 |
| `Delete idea` | as `Delete note` in the [note editor](#note-editor) |

- `→ Task` and `→ Project` take the text as it stands in the field. Nothing can be saved while the text is empty.
- Toasts: `Idea updated`, `Idea deleted` with `Undo`, then `Restored` (proposed). A tap outside closes the window and keeps the changes as a draft, as in the task sheet.
- The window opens without the keyboard. With the keyboard it stands in the middle of the space left above it, 16 from the keyboard at the least (proposed).
- Another kind chosen in the header opens its form in the same window (proposed).

**Look.** Names of months are in the accent color, years and days in secondary text, ideas in main text. Background, panel and fades are those of the [notes](#notes). In Celestial Atlas month headings and `Remember this?` stay clean without decorative `✦` glyphs; `Remember this?` sits on a flat matte `#18293d` card with a quiet slate frame (owner, 30 Dec).

**Motion.** `Grown` opens and closes in 180 ms; the window comes in 180 ms from 96 % of its size and fades out in 180 ms (proposed); with Reduce Motion at once.

### Shopping

Fast checklist for buying now and slow wants for later (owner, 2 Dec, 16 Dec, 29 Dec 2026). Opened from Menu on the shared secondary glass panel (`Notes` / `Idea catcher` framing). Items are not tasks: they carry no date, part of day, carry-over, or sphere.

**Structure, top to bottom (proposed):** Back, title `Shopping`, and Search in one line · panel: segmented control `Buy now | Wishlist` · tab content · bottom bar with `Menu` active.

- **`Buy now`:** inline quick-add field with `+` button; compact action bar (`Paste list`, `+ Item with details`); unchecked items grouped by free-form store section (`General` when mixed with named sections, no heading when all ungrouped), each row with the circular checkbox of [Today](#today); checked items move under dimmed `Bought · N` at the bottom with `Clear bought` and `Undo` (owner, 29 Dec).
- **`Paste list` sheet:** Markdown textarea where `#`/`##`/`###`, `**Heading**`, and `Heading:` lines become store sections and bullet, numbered, or checkbox lines become `Buy now` items in one step, with a live item and section count preview.
- **`Wishlist`:** horizontal category filter chips (`All`, `Home`, `Stationery`, `Clothes`, `Craft`, `Books`, `Courses`, `Joy`), `+ Wish`, items grouped by category showing optional small thumbnail (tapping opens the photo full-screen), link host, and note, clickable link icon, and one-tap `→ Buy now` with `Undo`. In Celestial Atlas a category heading carries a quiet 1 px slate hairline `rgba(218,229,240,.12)`; `Bought` is a muted list in `#8395a8`; `→ Buy now` is a text button without a fill (owner, 30 Dec).
- **Item sheet:** `Cancel`, title (`New item` / `New wish` / `Edit item`), `Save`; fields for name, list switch (`Buy now | Wishlist`), free-form section with chips of existing sections (for `Buy now`) or category chips (for `Wishlist`), optional small photo (`Choose photo`, `Replace`, `Remove`), link (with `Open <host> ↗`), and note; edit mode includes `→ Buy now` (on `Wishlist`) and `Delete item` with `Undo`.

### Subscriptions

Compact recurring service and trial monitor (owner, 29 Dec 2026). Opened from Menu on the shared secondary glass panel (`Notes` / `Shopping` framing).

**Structure, top to bottom (proposed):** Back, title `Subscriptions`, and Search in one line · panel: top `Monthly average` summary card showing normalized active spend separately per currency without exchange rates (e.g. `€20 · $20`) and counts (`N active · M trial · K paused`) · `Upcoming` heading with `+ Subscription` beside it · rows sorted by nearest renewal date · folded `Paused · N` section at the bottom · bottom bar with `Menu` active.

- **Row:** service name with distinct `Trial` pill badge for active trials; countdown (`Renews today`, `Ends in 2 days`, or date), exact date when relative, and payment method / note snippet underneath; price and cycle (`/ mo`, `/ yr`, `/ wk`) aligned right in tabular numerals. In Celestial Atlas the monthly summary sits on a flat matte `#18293d` card with a subtle top brass highlight; `Trial` is an outline `rgba(232,198,141,.42)` with text `#e8c68d`; an upcoming renewal is `#e8c68d` with a subtle underline (owner, 30 Dec).
- **Edit sheet:** `Cancel`, `New subscription` / `Edit subscription`, `Save`; fields for service name, price, currency (with quick chips `EUR`, `USD`, `GBP`, `RUB`), billing cycle (`Monthly | Yearly | Weekly`), next renewal date, status (`Active | Trial | Paused`), Today reminder lead days (default `3`, quick chips `Off`, `1d`, `3d`, `7d`, `14d` plus numeric input `0–30`), optional payment method, manage link (with `Open <host> ↗`), and note. Edit mode includes `Mark renewed` (advances renewal by one cycle and promotes `Trial` to `Active`, with `Undo`) and `Delete subscription` with `Undo`.
- **On Today:** when any active or trial subscription with `remindDays > 0` falls within its reminder window (or is overdue on today), a quiet `Renewals` block appears above the day's tasks (`All` filter, non-Timeline); tapping a row opens the subscription sheet over Today.

### Search

One field over tasks, habits, projects, ideas, shopping items, subscriptions and notes, opened from Menu, [Idea catcher](#idea-catcher), [Shopping](#shopping), and [Subscriptions](#subscriptions) (all values proposed; the content is that of `docs/design-spec.md` 2).

**Structure, top to bottom:** Back and the field in one line · panel with the results by section · bottom bar with `Menu` active.

| Element | Geometry |
| --- | --- |
| Back | as in [Notes](#notes) |
| Field | from x 70 to x 370, 44 tall, text 16, frame of a field that takes the caret by itself; `✕` 16 in 44 × 44 at its right edge while there is text; A quiet recessed field with brass focus ring (owner, 30 Dec) |
| Panel | top 68; the results start 22 below it |
| Section | name 19/24 in the accent color, 24 between sections |
| Result | name 16/23; under it the part of the text with the match and the caption, 13/20 in secondary text; at most two lines each; 12 above and below, rule 1 px between results. The match is a `<mark>`: F fill of the progress color, A fill `#e6bb6840`, text `#fff1d2`, r 3, lip `inset 0 −1 #efc78399` (owner, 29 Dec) |
| `Show all 12` | 14, accent color, 44 tall; after five results, six are shown in full |

| Place | Text |
| --- | --- |
| Sections | `Tasks`, `Habits`, `Projects`, `Ideas` (owner, 26 Dec), `Shopping` (owner, 29 Dec), `Subscriptions` (owner, 29 Dec), `Project notes`, `Day notes` |
| Caption | task: `Done`, the date with the time, the repeat or `No date`, the project; note: the date with the time or the project; idea: `Caught 21 Dec`, or `Grown`; shopping: `Buy now` or `Wishlist`, section or category, `Bought`; subscription: price and cycle, `Trial` or `Paused`, renewal date, payment method; habit `Archived`; the status of a project that is not in progress |
| Before typing | `Tasks, habits, projects, ideas, shopping, subscriptions and notes` 13 in the middle of the panel |
| No results | `Nothing found` 16 and below it `Try another word or fewer words.` 13 |

- The keyboard opens with the screen. A new opening from Menu is empty; `Back` from a result returns to the same place.
- Background, panel and fades are those of the [notes](#notes). In Celestial Atlas section headings stay clean without decorative `✦` glyphs (owner, 30 Dec).

### Note editor

A sheet for one note of a day: time and text, nothing else. Opened by a tap on a note and by `+ Note`. A photo is never part of a note: the photo of the day has its own place.

**Structure, top to bottom:** handle · `Cancel`, day and time, `Save` · text · `Delete note` for a saved note. A saved note has the switch `Note` in the header and its time on a line below (owner, 25 Dec).

| Element | Geometry |
| --- | --- |
| Header | as in the [task sheet](#task-sheet): `Cancel` 15 on the left, `Save` 40 tall on the right, rule below (owner, 24 Dec); in the middle the time of a new note 15 with an arrow 14, 44 tall, or the [switch of the kind](#task-sheet) of a saved one (owner, 25 Dec) |
| Time of a saved note | under the header at x 20: 14 with an arrow 14, 44 tall (owner, 25 Dec) |
| Row `Note time` | 58 tall, opens under the header, for a saved note under its time: label 14, field 76 × 44 on the right, text 16 |
| Text | field 350 wide, at least 119 tall, 14 below the header; 16/23, padding 12 × 13; grows by lines |
| `Delete note` | 14, attention color, row 44 tall under a rule, 14 below the field |

| Place | Text |
| --- | --- |
| Time of a new note | `Today · 16:40`; for another day `Fri 18 Dec · 16:40` (owner, 24 Dec) |
| Time of a saved note | `16:15` |
| Placeholder | `What happened or came to mind?` |
| Toasts | `Note saved`, `Note updated`, `Note deleted` with `Undo`, then `Restored` |

- A new note takes the current time, also on another day (owner, 24 Dec). A tap on the time opens `Note time`; choosing a time closes the row.
- `Save` cannot be used while the text is empty. `Cancel` drops the changes and returns to the screen the editor was opened from.
- `Delete note` deletes at once and closes the sheet; `Undo` brings the note back with its time.
- The keyboard opens with a new note and the sheet stands on it; a saved note opens without the keyboard (owner, 24 Dec).

**Look.** Sheet, field and buttons as in [Bottom sheet and controls](#bottom-sheet-and-controls). **Motion.** The sheet as everywhere; the time row opens in 180 ms (owner, 24 Dec), with Reduce Motion at once.

### Photo of the day

The one photo of a day, opened from the day summary and from the preview of the [Calendar](#calendar). A day with a photo shows it in the middle of the screen (owner, 29 Dec 2026), a day without one has a slot that takes it in place, without a window (owner, 31 Dec 2026). Only here the photo is added, replaced or removed.

**The photo in the middle of the screen**

| Element | Geometry |
| --- | --- |
| Ground | the screen under it darkened by `--photo-scrim`, as under every large photo |
| Photo | whole, in its own proportions, 16 from the edges and the safe areas at most; r F 14 · A 10 |
| `Replace photo`, `Remove` | two secondary buttons under the photo, 16 below it, together at most 350 wide, 44 tall, gap 8, text 14; the first with a camera icon 18, the second in the attention color |

- **Motion** (timing proposed). The photo grows out of the small one that was tapped into its place in 420 ms, `cubic-bezier(.22, 1, .36, 1)`, and opens from the square to its own proportions; the ground darkens in 320 ms and the buttons come last. Closing runs back into the small photo in 320 ms, also from halfway. A removed photo fades where it is. With Reduce Motion it is there at once.
- A tap anywhere except the buttons closes it.
- `Replace photo` opens the photo picker of the phone; the new photo takes the place of the old one, toast `Photo saved`.
- `Remove` closes the photo; toast `Photo removed` with `Undo`, which brings the same photo back.
- On phones up to 345 px wide the texts of the two buttons stay in one line. The photo has no caption and nothing is read from it.

**The slot of a day without a photo** (owner, 31 Dec 2026)

- A tap on `+ Photo` opens the photo picker of the phone at once. There is no sheet, frame or button of the application before it.
- While the picture is prepared, the word in the slot is `Saving…`. Then the photo stands in the slot without a text, blurred by 7 and with 70 % of its color. When it is saved, it becomes sharp in 600 ms, in the same place and size; toast `Photo saved`. With Reduce Motion it is sharp at once.
- After a failed save the slot is empty again, with the usual message.
- In the preview of the [Calendar](#calendar) the slot does the same.

### All habits

The list of every habit, opened from Menu: to find one, to set the order for Today, to edit, archive and restore. Habits are marked on Today and on the [habit page](#habit-page), not here. The layout is approved; the theme mockups do not draw this screen, so its look was drawn anew and accepted (owner, 24 Dec).

**Structure, top to bottom:** Back and `+` · title and the switch `Part of day / Spheres` in one line · panel with the groups, a hint and `Archive` · bottom bar with `Menu` active (owner, 24 Dec).

| Element | Geometry |
| --- | --- |
| Back, `+` | circles 44 × 44, y 6, x 14 and x 332; sign 20 |
| Title | x 20, 27/31, in a line 44 tall at y 62 |
| Switch | common segmented control 40 tall, right edge at x 370; parts as wide as their text, padding 10 |
| Panel | top 116; the list starts 20 below it |
| Heading of a group | as a heading on [Today](#today): 11/16 caps, 18 above, 4 below; in `Spheres` with the dot of the sphere |
| Row | at least 62 tall, 1 px rule between the rows of a group |
| Icon | tile 38 × 38, r F 15 · A 7, glyph 20, stroke 1.9 |
| Name, plan | x 70; 15/20 and 12/16, 3 between them; a long text takes more lines and the row grows |
| Week | seven dots 6, gap 3, right edge at x 334; states as on Today, ring of today 1 px |
| `···` | touch area 44 × 44, three dots 20 wide, right edge at x 370; takes the place of the chevron (owner, 24 Dec) |
| Hint | 12/16, caption color, 14 below the last row |
| `Archive` | row 44 tall under a rule, 22 below the hint; text 15, chevron 16 at the right |

**Labels**

| Place | Text |
| --- | --- |
| Plan | days, then the goal: `Every day`, `Mon, Wed, Fri`, `Weekdays · 15 min`, `Every day · 6 glasses`, `Every day · At most 2 cups` |
| Habit of several spheres | under each of them, with the others in the plan: `Every day · Also in Family`; with three or more `Also in Family, Home` (owner, 24 Dec) |
| Hint | `Order here is the order in Today. Hold a habit to move it.`; in `Spheres` `Order in Today is set in Part of day.` |
| Archive | `Archive · 2`; in a row `Ended 5 Dec`, `Ended 14 Oct · At most 2 cups` |
| Habits without a sphere | a group `No sphere` at the end (owner, 24 Dec) |

**Taps and behavior**

| Action | Result |
| --- | --- |
| Row | the habit page |
| `···` | small menu: `Edit habit` opens the [habit form](#habit-form) over the list (owner, 23 Dec), `Archive` with `Keeps history`, `Delete` with a confirmation, as on the habit page |
| Hold a row in `Part of day` | the row rises on a panel of a toast and follows the finger, 2 % larger; its place stays open under a dashed frame. It can also be moved to another part of the day, which changes the part of the habit (owner, 24 Dec) |
| Switch | regroups the list; the choice is kept on the device |
| `Archive` | opens and closes the list of ended habits; closed on every opening |
| `Restore` | the habit returns to its part of the day with all its marks (at the end of the part; owner, 24 Dec); toast `Habit restored` (owner, 24 Dec) |
| `+` | a new habit |

- Groups follow the order of Today: `Morning`, `Day`, `Evening`, `Any time`; spheres follow the order of the Spheres screen. An empty group is hidden.
- Rows of the archive have the icon and the text at 60 %; `Restore` is a secondary button 36 tall, padding 12, in full strength. There are no dots and no `···`.

**Empty state.** In the middle of the panel, 96 below its top and without the switch: icon tile 72, r F 22 · A 14, glyph 34 · `No habits yet` 22/28, 18 below · `Small things you want to come back to. They appear in Today with a week of dots.` 15/20 · primary button `New habit` 44 tall, 20 below · three chips 40 tall: `Morning walk`, `Water`, `Read 20 min`. A chip opens the form already filled in with the name, the icon and the tracking.

**Look** (owner, 24 and 30 Dec). Background, panel and fades are those of the [calendar](#calendar). The tile is filled with the habit color: F 24 % on the glass, A 14 % on `#18293d`, flat matte, with a quiet slate frame. The habit color is lightened as on the habit page. Names are Manrope w400 in both themes.

**Motion.** A row rises in 120 ms, the others make room in 180 ms (owner, 24 Dec); the archive opens in 180 ms (owner, 24 Dec). With Reduce Motion rows change places at once.

**Phones.** On phones up to 345 px wide the padding of the switch is 8; names and plans wrap.

### Habit form

A sheet for a new habit and for an existing one, opened by `+` and by `Edit habit`. Five questions: name and icon, how to mark, on which days, when, for which sphere. There is no type for giving something up: the wanted behavior becomes the name.

**Structure, top to bottom:** handle · `Cancel`, title, `Save` · icon and name · `Track` with the goal · `Days` · `Part of day` · `Spheres` · `Project` · `In Today`.

**Geometry.** Counted from the top of the sheet.

| Element | Geometry |
| --- | --- |
| Header | as in the [task sheet](#task-sheet), without `···` (owner, 24 Dec) |
| Icon button | 52 × 52, x 20, y 92, r F 15 · A 7, glyph 24 |
| Name | field 288 × 52, 10 to the right of the icon, text 17, padding 14 |
| Label of a group | 13/17.5 w500, 18 above, 8 below |
| `Track`, `Part of day` | segmented controls 350 × 40, three and four equal parts |
| Goal | 10 below `Track`, 44 tall: `At least / At most` 139 wide, number 74 wide in the middle of its field, then the unit field or `min a day` 15; gap 8 |
| Explanation | 13/17.5, caption color, 8 below its control |
| Days | seven circles 42, spread over the width; letters 14, chosen w600; A chosen day matte `#e8c68d` with ink `#101d2e` (owner, 30 Dec) |
| Goal number | ink field of the theme; A keeps the ink fill, without a gold focus frame (owner, 29 Dec) |
| Spheres | chips 34 tall, gap 8; `All 7 ›` on the right of the label, as in the task sheet (owner, 24 Dec) |
| `Project` | row 48 tall under a rule, 14 below the chips; text 15, value on the right |
| `In Today` | card of the theme, padding 2 × 12, with the row of the habit as on Today |

**Icon and color.** The icon button opens a card under the name, 10 below it, padding 10; another tap closes it.

| Element | Geometry |
| --- | --- |
| Icons | twelve, six in a row, 44 tall, gap 4, glyph 24; the chosen one in the habit color on the same color at 22 % |
| `All icons ›` | row 40 tall, 14, accent color; opens the full set by groups in place (owner, 24 Dec) |
| Colors | the ten colors of the palette in one row: circle 24, touch area 33 × 44; the chosen one with a ring 2, 2.5 outside (owner, 24 Dec; the layout has six); A ring in the sphere or habit color (owner, 29 Dec) |

**Labels**

| Place | Text |
| --- | --- |
| Title | `New habit`; an existing one `Habit` with the [switch of the kind](#task-sheet) (owner, 25 Dec) |
| Name | placeholder `Habit name` |
| `Track` | `Yes / no`, `Count`, `Time` |
| Under `Yes / no` | `Mark it when it is done. For something to avoid, name what you want instead: “Phone-free breakfast”.` |
| Goal | `At least`, `At most`; placeholder of the unit `glasses, km, pages`; for time `min a day` |
| Under `Days` | `Every day`, `Weekdays`, `3 days a week` |
| `Project` | `None ›` or the name of the project |

**Behavior**

- A new habit starts with the leaf icon, `Yes / no`, every day and `Any time`. Switching to `Count` suggests 3, to `Time` 20 minutes. From a sphere or a project that sphere or project is already chosen.
- The goal is for one day; the number and the unit are free. `At most` is for a limit. The step of `−` and `+` on Today is always 1, another amount is entered by a tap on the value.
- One day always stays chosen. Several spheres can be chosen, one project or none; a tap on `Project` opens the list in place (owner, 24 Dec).
- `In Today` follows every change at once and cannot be tapped. A new habit has empty dots (owner, 24 Dec).
- `Save` cannot be used while the name or, for `Count` and `Time`, the number is empty (the number: owner, 24 Dec). `Cancel` drops the changes.
- A changed goal and changed days count from today on; past days keep what they had (owner, 24 Dec).
- Every habit counts toward the balance of its spheres; the form has no switch for it. Archiving and deleting are in `···` of the list and of the habit page.

**Look.** Sheet, fields, controls, chips and cards as in [Bottom sheet and controls](#bottom-sheet-and-controls). Chosen days are filled with the habit color, letter `#182638`; the others look as a chip. **Motion.** The goal row and the icon card open as the time fields of the task sheet; a new color crossfades in 180 ms (owner, 24 Dec). With Reduce Motion everything changes at once.

**Phones.** The whole form fits on 390 × 844 while the icon card is closed; otherwise it scrolls under the header. On phones up to 345 px wide the day circles are 38 and the unit moves to its own line.

### Habit page

On a phone, open the page from `All habits`, Today or a sphere. On large screens the same details appear [beside the list](#habits-beside-the-list). Shows how the habit is kept over the year and the month. No streaks, no percentages, no red.

**Structure, top to bottom:** Back and `···` · icon, name, caption · year map (for looking only) · month calendar with arrows · one line about the current week.

**Geometry.** Drawn with side margins of 16; the margin is 20 as on every screen, and the numbers below include it.

| Element | Geometry |
| --- | --- |
| Back, `···` | 44 × 44 circles, y 6, at x 14 and x 332; chevron 20, three dots 20 wide |
| Icon | tile 46 × 46, x 20, y 79, glyph 24, stroke 1.9; radius F 15 · A 7 (owner, 24 Dec) |
| Name | x 78, y 76; 27/30, F Manrope w300 ls −0.4 · A Literata w400 ls −0.02em; two lines at most, then an ellipsis (owner, 24 and 30 Dec) |
| Caption | x 78, y 111, 13/17.5; dot 7, then text 6 after it |
| Panel | top 142, 14 below the caption; grows with a second line of the name or the caption (owner, 24 Dec). Content starts 24 below its top |
| Year, "N of M days" | y 166, 13/17.5; year w600 on the left, count w400 on the right |
| Year map | y 192, 350 × 45; one column per week, seven rows from Monday; 53 columns, gap 1.5, cell 5.1, r 1.5 |
| Month initials | y 241, 11/15, at the column of the first day of the month |
| Month, "N of M days" | block 44 tall at y 279; name 13 w600, count 13 w400, 2 between them |
| Month arrows | 44 × 44 each, at x 294 and x 338; chevron 20 |
| Weekday initials | y 327, 11/15, Monday first |
| Days | circle 30 in a cell 46.6 × 40, column pitch 50.6, week pitch 46; first week at y 347; number 12, w500, on a reached goal w600 |
| Today | ring 2 px, 2 px outside the circle |
| Week line | 13/17.5, 10 below the last week |
| Bottom bar | as on the main screens, `Menu` active (owner, 24 Dec) |

On other widths the year cells and the day columns stretch; circles, text and gaps keep their size. Year cell: 3.8 at 320, 4.6 at 360, 5.4 at 402. The panel scrolls when the content is taller.

**Labels**

| Place | Text |
| --- | --- |
| Caption | sphere, days, then the goal or the part of day: `Health · Every day · 6 glasses`, `Health · Mon, Wed, Fri · 20 min`, `Health · Every day · At most 2 cups`. Several spheres are joined with a comma (owner, 24 Dec) |
| Counts | `201 of 352 days`, `8 of 18 days` |
| Week line | `This week 3 of 5 days so far`; only under the current month |
| Day sheet | title `Tue 15 December`; below it `Changing a past day` or `Today` |
| First day of a new habit | `Starts today` instead of the month count; no year count, no week line (owner, 24 Dec) |
| Month before the plan began or without planned days | `No planned days` (owner, 24 Dec) |

**What counts**

- M is the number of planned days from the start of the habit up to today; days of the future are not included. Today joins N and M only when its goal is reached.
- A yes/no day without a mark is neutral: it looks the same as `Not done`.
- `At most`: a day within the limit is kept, a day above it looks like a day that is not done. A past day without a record counts as kept (owner, 24 Dec). Today stays open until the day ends (owner, 24 Dec).

**States of a day**

| State | Month | Year map |
| --- | --- | --- |
| Goal reached | full circle of the habit color, dark number | full color |
| Part of the goal | neutral circle filled from below to the share of the goal at 50 % of the color | mix of the color and the neutral cell, always the same strength, 35 % of the color |
| Nothing done | neutral circle | neutral cell |
| Today | as above plus the ring | cell with a 1 px outline |
| Future | empty circle with a 1 px line | faint outline in the future circle color, no fill |
| Not planned, or before the start | number without a circle, caption color, no tap (owner, 24 Dec) | neutral cell at 38 % (owner, 24 Dec) |
| `At most`, today | filled from below by the used part of the limit (owner, 24 Dec) | neutral cell |

**Colors.** Everything not listed follows [Colors](#colors) and the project screen in [Materials](#materials): header text, captions, panel, bottom bar, sheet, buttons.

| Part | Frosted Light | Celestial Atlas |
| --- | --- | --- |
| Header background | sky and window light of the project screen | night paper of the project screen, no engraving |
| Habit color on this page | the stored color with 30 % white (owner, 24 Dec) | the stored color with 36 % `#f5ede0` (owner, 30 Dec) |
| Year, month name | `#e2f2ff` | `#e8c68d` |
| Counts, caption, week line, arrows | `#dceaf7` | `#b6c4d2` |
| Weekday and month initials | `#d3e2f1` | `#8395a8` |
| Neutral circle and cell | `rgba(232,246,255,.18)`, light line on top (owner, 24 Dec) | `#1b2d42`, flat matte (owner, 30 Dec) |
| Future circle | 1 px `rgba(232,246,255,.30)` (owner, 24 Dec) | 1 px `rgba(218,229,240,.22)` (owner, 30 Dec) |
| Ring of today | `#f7fbff` | `#e8c68d` (owner, 30 Dec) |
| Number on a full circle | `#223854` (owner, 24 Dec) | `#111e2f` (owner, 30 Dec) |
| Round buttons | `rgba(238,248,255,.12)`, no frame | `rgba(18,34,52,.84)`, frame `rgba(218,229,240,.14)` |
| Icon tile | habit color at 24 % (owner, 24 Dec) | habit color at 14 % over `#18293d`, frame `rgba(218,229,240,.10)`, flat matte (owner, 30 Dec) |
| Arrow that cannot be used | 28 % | 28 % |

The softened color keeps the number readable: at least 4.9 : 1 on each of the ten habit colors. The stored colors alone go down to 3.1 : 1.

**Materials.** Shared values are in [Materials](#materials), column of secondary screens.

| Part | Frosted Light | Celestial Atlas |
| --- | --- | --- |
| Behind the header | sky, warm pool and beam; no landscape, no Cloud Shadow | night paper; no engraving, no grain |
| Panel | glass body, grain, sheen, pearl edge, two shadows to the left | paper, brass edge, shadow |
| Day circles | flat, top line `rgba(246,252,255,.22)` | flat matte `#1b2d42`, no deboss (owner, 30 Dec) |
| Year cells | flat, no edge | same, flat (owner, 29 Dec) |
| Level inside a day | fill from below at 50 % of the habit color | the same fill with a crisp 1.5 px rim of the habit color (owner, 29 Dec) |
| Icon tile | flat, no frame | flat matte `#18293d`, quiet frame `rgba(218,229,240,.10)` (owner, 30 Dec) |

**Taps**

| Tap | Result |
| --- | --- |
| Past day or today | opens the day sheet |
| Future day, day outside the plan, year map | nothing |
| `‹` `›` | the previous or next month. The year map and its count follow the year of the month (owner, 24 Dec). `›` stops at the current month, `‹` at the month the habit began (owner, 24 Dec) |
| `···` | menu: `Edit habit` (opens the habit form), `Archive` with `keeps history`, `Delete` (the [small menu](#bottom-sheet-and-controls); order and look: owner, 24 Dec) |
| Back | the previous screen, at the same place |

**Day sheet.** The common bottom sheet with a title.

| Element | Geometry |
| --- | --- |
| Sheet | F 241, A 242 tall for a count or a time; 158.5 for yes/no (owner, 24 Dec); handle, title 22/26 at 29 below its top, caption 13/17.5 |
| Stepper (count, time) | two circles 48 × 48 with signs 20, 18 to the value; value and goal `4 / 6`, F Manrope 30 w300, A Literata 30; block centred, 14 below the caption; A flat recessed pill `#0d1927` (owner, 30 Dec) |
| Unit | 12, 2 below the stepper: `glasses`; for a limit `at most 2 cups` (owner, 24 Dec) |
| `Done`, `Not done` (yes/no) | two buttons in a row, 171 × 44, gap 8, text 15; w600 when chosen. `Done` takes the habit color; `Not done` takes the neutral fill of a chosen segment: F `rgba(242,250,255,.22)`, A `#21354c` with frame `rgba(218,229,240,.14)` (owner, 30 Dec) |
| `Done` that closes the sheet (count, time only) | primary button, full width, 44 tall, 16 below |

- Every tap is saved at once and the page behind changes with it.
- Yes/no: a tap on `Done` or `Not done` also closes the sheet (owner, 24 Dec). Count and time: `Done` closes it. The backdrop and a pull down close every sheet without a change.
- One tap on `−` or `+` changes a count by 1 and a time by 5 minutes (owner, 24 Dec); a value never goes below 0 and may exceed the goal. When the goal is reached the value takes the habit color.
- A tap on the value opens the number keyboard for an exact amount (owner, 24 Dec).

**Motion.** The layout has no motion of its own; the common rules of [Motion](#motion) apply to the sheet, presses and buttons. The rest is accepted by the owner with the page.

| Movement | Value |
| --- | --- |
| Another month | the new month appears in 220 ms, `cubic-bezier(.22, 1, .36, 1)`, with a 12 px shift from the side of the arrow; header, year map and weekday row stand still unless the year changes (owner, 24 Dec) |
| Level in a day | 260 ms, same curve; reaching the goal changes the color in 180 ms (owner, 24 Dec) |
| Page itself | opens like every secondary screen; the year map and the calendar do not animate on opening (owner, 24 Dec) |
| Reduce Motion | everything changes at once |

### Menu

The fourth tab: a door to the parts that have no tab of their own. Everything that works is a tile, everything planned is one quiet list below.

**Structure, top to bottom:** title and the Settings button · tiles, two in a row · `Coming soon` with the number of planned parts · their groups with names only · bottom bar with `Menu` active. The parts lie on the sky; there is no panel and no pull-down summary.

| Element | Frosted Light | Celestial Atlas |
| --- | --- | --- |
| Title | y 14, 36/38 w300 (owner, 24 Dec) | Literata 37 (owner, 30 Dec) |
| Settings button | circle 44 × 44, x 332, y 11; gear 21 (owner, 24 Dec); fill `rgba(238,248,255,.12)`, no frame | same place; `rgba(18,34,52,.84)`, frame `rgba(218,229,240,.14)` |
| Search button (proposed) | circle 44 × 44, 8 to the left of the Settings button, look of that button; icon 21 | same |
| Tiles | first row y 88, second y 194; 170 × 96, gap 10, r 18 | r 10 |
| In a tile, centred | icon 26, stroke 1.6, progress color; 9 below it the name 16/20 w500 | name Literata 16/20 |
| `Coming soon · 6` | 50 tall, 24 below the tiles, a rule above and below; 16, secondary text; no chevron, not a button | same |
| Heading of a group | 17/22 w500, indented 4; 22 above, 10 below | Literata 18/22, accent color |
| Block of a group | padding 16, r 16; names 14/17 in secondary text, two in a row, 16 between the lines | r 8 |
| Fill of a block (owner, 24 Dec) | `rgba(46,68,98,.40)` | `rgba(15,28,44,.84)`, frame `rgba(218,229,240,.10)` |

**Order and labels**

| Group | Items |
| --- | --- |
| Tiles | `Habits`, `Inbox`, `Idea catcher` with a light bulb, `Notes` (owner, 26 Dec), `Shopping` with a shopping cart (owner, 29 Dec), `Subscriptions` with a receipt (owner, 29 Dec) |
| `Mind & Time` | `Events & Trips` |
| `Care & Calm` | `Medicine`, `Pets`, `Breathing` |

**Taps.** `Habits` opens [all habits](#all-habits), `Inbox` its [sheet](#inbox) over Menu, `Idea catcher` the [ideas](#idea-catcher), `Notes` the [notes](#notes), `Shopping` [shopping](#shopping), `Subscriptions` [subscriptions](#subscriptions), the search button the [search](#search), the gear the [settings](#settings). Planned names do nothing and do not react to a touch. A planned part becomes a tile when it is built.

**States**

| State | Look |
| --- | --- |
| Items hidden in [Menu items](#menu-items) | the tiles close up, an odd last tile keeps its width; the number after `Coming soon` counts only what is shown; an empty group and an empty `Coming soon` disappear |
| Everything hidden | one card 350 wide, r F 18 · A 10, 24 below the title: `All items are hidden` 16/21, `Open Settings to show them again.` 14/20, secondary button `Open Settings` 44 tall (owner, 24 Dec) |

**Look** (owner, 24 Dec). Frosted Light: tiles are clear glass (owner, 27 Dec). The living landscape is seen through them, sharp enough to recognise the flower behind `Notes`; the rim and the light inside make the tile, not a dark body. Behind a tile: blur 2, saturation 1.3, brightness .8. Body in the direction of the [light](#light): `rgba(255,250,240,.06)`, `rgba(24,48,80,.10)` at 40 %, `rgba(24,48,80,.16)`. Rim 1.25 px all round, same direction: `rgba(255,252,244,.92)`, `rgba(236,247,255,.30)` at 38 %, `.21` at 66 %, `.55` at the far end. Inside: glow `0 0 16 rgba(236,247,255,.16)`, light under the top edge `0 10 14 −10 rgba(255,252,244,.40)`. Shadow `0 10 22 −8 rgba(37,50,82,.38)`. The lake of [Spheres](#spheres) moved up so that the horizon is at y 80, between the title and the tiles, with its slow movement; its two stems start at x 352 and 346, so that a flower stands behind the last tile. Celestial Atlas: night paper with the astrolabe arcs and gold dust of Spheres, without a figure. Tiles carry fine grain over `rgba(24,41,61,.94)` to `rgba(20,35,53,.96)`, quiet slate frame `rgba(218,229,240,.10)`, and soft top highlight `inset 0 1 0 rgba(248,240,226,.05)` (owner, 30 Dec).

**Motion.** A pressed tile shrinks to .96 in 140 ms. With Reduce Motion only its fill changes (owner, 24 Dec). **Phones.** Tiles and columns stretch; up to 345 px wide the title is 32 and the names in tiles 15.

### Settings

A sheet over Today or Menu, opened with the gear. A choice works at once, there is nothing to save.

**Structure, top to bottom:** handle · title and `Done` · `Personalisation`: theme, moving light, summary behind glass, fold finished tasks (large screens), menu items, task notes · `Data & access`: data, agents · `Sign out`.

| Element | Geometry |
| --- | --- |
| Sheet | from y 104 to the bottom edge, 740 tall in all its pages; only the content scrolls |
| Header | 52 tall: title in the middle as in the [task sheet](#task-sheet), `Done` 15 w600 in the accent color on the right, rule below; in a page also `‹ Back` 15 on the left |
| Heading of a group | F 17/22 w500 · A Literata 18/22 in the accent color; 24 above (18 under the header), 10 below; indented 4 |
| Block | card 350 wide, r F 18 · A 10, side padding 14; A flat matte `#18293d`, quiet frame `rgba(218,229,240,.10)`, soft top highlight `inset 0 1 0 rgba(248,240,226,.05)` (owner, 30 Dec) |
| Row | 54 tall, text 16/20; value 13 in secondary text and a chevron 15 at the right; a rule between rows; A chevron `#8395a8` (owner, 30 Dec) |
| `Theme` | 98 tall: the name, 10 below it a common segmented control 40 tall over the full width (owner, 24 Dec); A selected theme: `#21354c` with subtle brass rim `rgba(232,198,141,.38)`, text `#f5ede0` (owner, 30 Dec) |
| `Moving light` | 60 tall: name 16/20, caption 13/16, switch at the right (owner, 24 Dec) |
| `Summary behind glass` | 60 tall: name 16/20, caption 13/16, switch at the right; on by default (owner, 30 Dec) |
| `Fold finished tasks` | 60 tall (large screen only): name 16/20, caption 13/16, switch at the right; off by default so finished tasks stand open (owner, 1 Jan 2027) |
| `Sign out` | text 15 in the accent color in the middle, 44 tall, 22 below the last block (owner, 24 Dec) |

**Labels**

| Row | Value or caption | Opens |
| --- | --- | --- |
| `Theme` | `Frosted Light`, `Celestial Atlas` | changes the theme at once, the sheet stays open |
| `Moving light` | `Clouds and light drift slowly` | on by default; see below |
| `Summary behind glass` | `Already stands behind the panel` | on by default; the summary stays behind the closed panel |
| `Fold finished tasks` | `Keep completed tasks closed` | large screen only; off by default, keeps `✓ N done` folded when on (owner, 1 Jan 2027) |
| `Menu items` | `10 of 10` | [Menu items](#menu-items) |
| `Task notes` | `Note button` or `Two lines` | [Task notes](#task-notes) |
| `Data` | `Export & import` | the screen [Data and backups](#data-and-backups) |
| `Agents` | `Manage access` | the screen [Agents](#agents) (owner only) |
| `Friends` | `Invite by link` | the screen [Friends](#friends) (owner only, owner 29 Dec) |

- Invited friends see `Signed in as <email>` above `Sign out` and do not see `Agents` or `Friends` (owner, 29 Dec).

- `Moving light` is one switch for all slow ambient movement of the theme (owner, 24 Dec): Cloud Shadow and the landscape in Frosted Light, light on the foil in Celestial Atlas. Window light, pearl edge and grain are parts of the themes and have no switches. There is no switch for quieter transitions: Reduce Motion of the phone does that, and with it `Moving light` is off and cannot be used (owner, 24 Dec).
- `‹ Back` returns to the list at the same place; `Done`, the backdrop and a pull down close the whole sheet.
- `Data` and `Agents` are screens (owner, 24 Dec). Their Back returns to the open settings (owner, 24 Dec).
- `Sign out` ends the session at once and shows [Sign in](#sign-in-and-out). It asks nothing, because nothing is lost (owner, 24 Dec).
- `Task effort` is added here when it is built.

**Motion.** A page slides in from the right in 260 ms, `cubic-bezier(.22, 1, .36, 1)`, and back the same way (owner, 24 Dec). A change of theme crossfades in 240 ms (owner, 24 Dec). With Reduce Motion both change at once.

### Menu items

A page of the settings: which parts are shown in Menu.

| Element | Geometry |
| --- | --- |
| Text | 14/20, secondary, 14 below the header: `Choose what appears in Menu. Hiding an item keeps its data.` |
| Groups | `Available now`, then the groups of [Menu](#menu) in the same order; block as in [Settings](#settings) |
| Row | 48 tall, name 16, common switch at the right |
| `Show all` | secondary button 350 × 44, 14 below the last block |

- A switch works at once. The number in Settings shows how many are on: `8 of 10`.
- `Show all` turns every switch on; when all are on it cannot be used (owner, 24 Dec).
- Hiding never deletes anything, and a hidden part keeps working: its reminders and its rows on Today stay (owner, 24 Dec).

### Task notes

A page of the settings: how the note of a task is shown on Today.

| Element | Geometry |
| --- | --- |
| `In Today` | two rows 54 tall, text 16; the chosen one has a check 16 in the progress color |
| `Preview` | a card with one task drawn as on [Today](#today), with its note shown in the chosen way |

| Choice | On Today |
| --- | --- |
| `Note button` (default) | `Note` in the caption; a tap opens the note under the title |
| `Two lines` | the first two lines of the note, 14/20, under the caption, cut with an ellipsis; a tap on them unfolds the whole note (owner, 24 Dec) |

The example is `Pick up the prints` with the note `Ask for matte paper and check the blue against the original. The shop closes at six.` (owner, 24 Dec). A choice changes the preview at once.

### Agents

Which AI agents may work with the records, opened from Settings.

**Structure, top to bottom:** Back and title in one line · panel with `Connected agents` and `Connect an agent` · bottom bar with `Menu` active. Without agents the two groups change places.

| Element | Geometry |
| --- | --- |
| Back, title, panel | as in [Notes](#notes): circle x 14, y 6; title x 70, 32/38; panel top 68 (owner, 24 Dec) |
| Heading of a group | as in [Settings](#settings), 22 below the panel top and 24 below a card; number of agents 12 at the right |
| Card | dark card 350 wide, r F 18 · A 10, padding 15; A brass rim as in [Settings](#settings) (owner, 29 Dec) |
| Row of an agent | 66 tall; name 15/19, F w500 · A Literata; beside it the access pill 21 tall, 11 w500; 4 below `Last used today, 18:15` 12.5/16; chevron at the right |
| Pill | `Read & write` in the progress color with a frame of it; `Read only` in secondary text |
| Text of the guide | 13/19, secondary |
| Address | field 50 tall, r of a field, monospace 13, one line with an ellipsis; `Copy` 32 tall, 13 |
| Steps | 13/17, 7 between them, 12 below a rule; numbers in the accent color |

**Labels**

| Place | Text |
| --- | --- |
| Guide | `Connect Claude, Codex or ChatGPT to Ursa Life over MCP. Agents can never erase data or see photos.` |
| Steps | `Paste this address in your agent’s MCP settings.` · `Sign in to Ursa Life when the browser opens.` · `Choose Read only or Read & write.` |
| After `Copy` | the button reads `Copied` for 2 s (owner, 24 Dec) |
| No agents | `No agents connected yet. Copy the MCP address to link one.` 14/20 |
| Server not set up | the card holds only `Agent sign-in is not configured on the server yet.` |
| Never used | `Not used yet` (owner, 24 Dec) |

**Sheet of an agent**, opened by a tap on its row: title 22 with the close button · `Read & write · Last used today, 18:15` 14/20 · what it may do, in a field-colored block r 12 · A 8, padding 10 × 13, text 15/20 · note 12/16 · two buttons 350 × 44, gap 8.

| Access | Lines |
| --- | --- |
| `Read & write` | ✓ `View tasks, habits, projects, spheres and shopping lists` (owner, 31 Dec) · ✓ `Add, complete, move and archive tasks; mark habits` · ✓ `Add shopping, subscriptions and ideas` (owner, 31 Dec) · – `Cannot erase data permanently or view photos` |
| `Read only` | ✓ `View tasks, habits, projects, spheres and shopping lists` (owner, 31 Dec) · – `Cannot change anything or view photos` (owner, 24 Dec) |

- Note: `To change access level, disconnect and connect again.`
- `Disconnect agent` is a dangerous button, `Done` a secondary one. The first tap changes them to `Confirm disconnect — revoke now` and `Cancel`; the second one takes the access away at once, closes the sheet and says `Claude Desktop disconnected` (toast: owner, 24 Dec). There is no `Undo`: the agent has to be connected again.

### Friends

Owner-only screen opened from Settings → `Friends` (owner, 29 Dec). Follows [Agents](#agents) geometry on the shared secondary glass panel.

- **Structure, top to bottom:** Back (returns to open Settings) and `Friends` title · `Invite by link` card (`Create invite link` button, plus configuration hint if outbound email is not set up) · `Pending invites` list with inline `Revoke` (shown when pending links exist) · `Invited friends` list with `Active` / `Revoked` status pills.
- **Create invite sheet:** optional `Name or note (optional)` field → `Create link` → displays one-time `/invite/<token>` URL field with `Copy` / `Copied`.
- **Friend sheet:** email, status, joined and last sign-in dates, permissions summary, `Revoke access` (with confirmation; signs out immediately while preserving data) or `Restore access`, and `Delete account & data` (with confirmation; permanently erases all records, settings, sessions, and account — requires a new invite link to return).

### Data and backups

Opened from Settings: a copy of all records in a file, and erasing.

**Structure, top to bottom:** Back and title `Data & backups` in one line · panel with the card `Backup & restore` and the framed card `Danger zone` · bottom bar with `Menu` active.

| Element | Geometry |
| --- | --- |
| Back, title, panel, headings | as in [Agents](#agents); heading of `Danger zone` in the attention color |
| Card | dark card 350 wide, r F 18 · A 10, padding 15; A brass rim as in [Settings](#settings) (owner, 29 Dec) |
| First line | 12.5/18: `Cloud synced` w500 in the progress color with a dot 7, at the right `Last backup: 14 Dec, 20:10`; on narrow phones the second part goes to the next line |
| Number | `412` F 26/30 w300 · A Literata 28/30, `records` 15 beside it; 8 below the first line |
| Text | 13/19, secondary |
| Buttons | 44 tall over the width of the card, gap 8, 14 below the text; the first is the primary button |
| `Danger zone` | no fill, frame 1 px of the attention color; text 13/19, one dangerous button; A terracotta frame `rgba(230,155,122,.44)` (owner, 30 Dec) |

| Place | Text |
| --- | --- |
| Text of the first card | `Tasks, habits, projects, spheres, milestones, day notes, ideas, shopping and subscriptions in one portable JSON file.` |
| Buttons | `Download backup`, `Upload from file…` |
| `Danger zone` | `Clears all records in the app. Server backups and settings stay intact so you can still restore.`, `Erase all records…` |
| Without a connection | `Not synced` in the attention color instead of `Cloud synced`; upload and erase cannot be used (owner, 24 Dec) |
| Never downloaded | `No backup yet` (owner, 24 Dec) |
| Toasts | `Saved ursa-life-2026-12-19.json`, `Uploaded 17 of 17 changes`, `Erased. Server backups are intact.` |

`Last backup` is the last downloaded file, not the copy on the server (owner, 24 Dec).

**Upload.** The file is read first and nothing changes until the second tap.

| Element | Geometry and text |
| --- | --- |
| Title | `Upload from file?` 22 with the close button |
| Text | 14/20: `ursa-life-2026-12-18.json · 426 records inspected. Nothing already in Ursa Life will be erased.` |
| Three tiles | 111 × 64, gap 8, r F 12 · A 8, field color; number F 24 w300 · A Literata 25, caption 12: `+14` `New` in the progress color, `3` `Updated`, `409` `Unchanged` |
| Buttons | primary `Upload 17 changes`, secondary `Cancel`; 44 tall, gap 8 |

- Nothing new in the file: `Everything in this file is already in Ursa Life.` and one button `Done` (owner, 24 Dec).
- A wrong file: `This is not a file from Ursa.` and `Choose another file` (owner, 24 Dec).

**Erase.** One sheet with a typed word.

| Element | Geometry and text |
| --- | --- |
| Title | `Erase 412 records?` 22 with the close button |
| Text | 14/20: `This cannot be undone inside the app. Server backups and settings stay intact.` |
| Field | label 13 `Type ERASE to confirm`, input 44 tall, text 16, placeholder `ERASE`; capital or small letters are the same |
| Buttons | 44 tall, gap 8: secondary `Download backup first`, dangerous `Erase all 412 records`, secondary `Cancel` |

- `Erase all 412 records` cannot be used until the word is typed. After erasing the sheet closes, the number becomes `0` and `Erase all records…` cannot be used.
- `Download backup first` saves the file and leaves the sheet open.

### Sign in and out

The door of the application: one password, no names and no registration. There was no mockup; the screen was drawn anew and accepted (owner, 24 Dec).

| Element | Frosted Light | Celestial Atlas |
| --- | --- | --- |
| Picture | stars of the Bear over the lake, horizon at y 338; the constellation 216 × 129 at y 58 | the Bear with its stars, 216 × 129 at y 58, flat brass `#e8c68d` (owner, 31 Dec); paper as in [Menu](#menu) |
| `Ursa Life` | y 194, 38/42 w300, in the middle | Literata 38/42 |
| Card | x 20, y 372, 350 wide, padding 20, r 26, fill of a bottom sheet | r 16, subtle brass rim |
| Field | 44 tall, text 16, placeholder `Password` | same |
| `Sign in` | primary button 44 tall, 12 below the field | same |

| State | Text under the field |
| --- | --- |
| Wrong password | `Incorrect password.` |
| Too many attempts | `Too many attempts. Wait 15 minutes.` |
| No password on the server | `Sign-in is not configured: no password on the server.`; the field and the button cannot be used |
| Anything else | `Something went wrong. Try again.` |

- An error is 12/16 in the attention color, 6 below the field; the frame of the field takes the same color, and the card grows by 20.
- The theme is the last one used on this device. The keyboard opens by itself only on a computer, on the phone after a tap (owner, 24 Dec). Password managers fill the field.
- After signing in the screen that was asked for opens, otherwise Today.
- Signing out returns here without a message. Connected agents stay connected (and friend sign-out never affects owner agent sessions).
- The card stays above the keyboard: on a low screen the picture and the title move up with it (owner, 24 Dec).
- **Friend email sign-in and invite onboarding (owner, 29 Dec):** a quiet `Sign in with email` link beneath `Sign in` switches the card to email + 6-digit verification code sign-in for already-invited active friends (no open registration; uninvited emails show the same neutral confirmation without sending mail). Opening a personal `/invite/<token>` link uses the same sky and card for email → `Send code` → 6-digit code → `Verify & enter` into a private space.

### Access of an agent

Shown in the browser when an agent asks to connect, after signing in. There was no mockup for the look; the texts of the two levels follow [Agents](#agents). The screen was drawn anew and accepted (owner, 24 Dec).

**Structure:** the sky with the lake or the Bear · a sheet from y 182 to the bottom edge · no bottom bar.

| Element | Geometry |
| --- | --- |
| Title | 25/31, F w300 · A Literata: `Claude wants to connect to Ursa Life`; the name is the one the agent gives |
| Text | 14/20: `After you answer, you will return to claude.ai.` |
| Two choices | cards 350 wide, 88 tall, gap 10, padding 14, r F 18 · A 10; ring 21 at the left, name 16/22, text 13/18. The chosen one has a frame 1 px and a filled ring in the progress color |
| Note | 14/20, 14 below the choices |
| Buttons | primary `Connect`, secondary `Cancel`; 44 tall, gap 8 |

| Place | Text |
| --- | --- |
| `Read only`, chosen at first | `View tasks, habits, projects, spheres and shopping lists. No changes.` (owner, 31 Dec) |
| `Read & write` | `Also add and change tasks, mark habits, and add shopping, subscriptions and ideas.` (owner, 31 Dec) |
| Note | `Agents can never erase data or see photos. You can disconnect them at any time in Settings.` |
| Request too old | `This request has expired`, `Start connecting again in the agent app.`, secondary button `Open Ursa` |

`Connect` and `Cancel` both return to the agent. While the answer is on its way the buttons cannot be used.

### Loading, offline and failed save

Common states of every screen. There was no mockup for them; they were drawn anew and accepted (owner, 24 Dec). They never cover the header and the bottom bar, and they never show codes.

| State | When | Look |
| --- | --- | --- |
| Loading | the list is not there after 300 ms (owner, 24 Dec) | grey rows in the places of the real ones: heading 74 × 9, ring 19, lines 13 and 9 tall, r 7, row 58; five rows in two groups. Color F `rgba(238,248,255,.16)` · A `#21354c`; they breathe between full and 55 % in 1.8 s |
| No connection, records are shown | the last request failed | a notice as the first row of the list: dark card, r F 18 · A 10, F 62 · A 64 tall, icon of a crossed cloud 20 in the attention color, `No connection` 14/18, `Changes will not be saved` 12.5/17, `Try again` 14 w500 in the accent color, 40 tall; 16 below it; A terracotta frame `rgba(230,155,122,.44)` (owner, 30 Dec) |
| No connection, nothing to show | the first request failed | in the middle of the panel: the same icon 30, `Could not load the day` 16/21, `Check the connection. Your records are safe.` 14/20, secondary button `Try again` 44 tall |
| Not saved, in a sheet | `Save` failed | the sheet stays open with everything typed. Under the header a strip 40 tall, r F 12 · A 8, colors of a dangerous button: warning sign 18 and `Not saved. Tap Save to try again.` 13.5/18; A terracotta left stripe 3 px `#e69b7a` on `rgba(230,155,122,.08)` (owner, 30 Dec) |
| Not saved, on a screen | a mark, a move or a switch failed | the change goes back and a toast says `Not saved: Buy two shelf brackets` with `Try again` |
| Changed on another device | the record on the server is newer | the newer one is shown and a toast says `Changed on another device. The newer version is shown.` (owner, 24 Dec) |
| Signed out by the server | the session is over | [Sign in](#sign-in-and-out); after it the same screen opens |

- `Could not load` names what is missing: `the day`, `projects`, `spheres`, `habits`, `notes`, `agents`.
- While there is no connection, records can be read and nothing can be changed: `+`, checkboxes and `Save` are at 34 %. The notice leaves by itself when the connection is back.
- A long name in a toast is cut with an ellipsis; the action always stays visible. The toast with `Try again` stays 6 s (owner, 24 Dec).
- **Pull to refresh.** On Today, Projects and Spheres a pull opens the summary and the records are refreshed at the same time. On every other screen with a list a pull of 64 px at the top of the list turns a ring 20 in the accent color, on the panel edge; it leaves when the records arrive (owner, 24 Dec). Records are also refreshed when the application is opened again.
- **Reduce Motion:** the grey rows do not breathe; the notice, the strip and the ring appear at once. Otherwise they fade in 180 ms.
