# Design

## Context

The large screen is a frame around the routes of the phone: `components/shell/large-shell.tsx` (list, water, landscape), `styles/large-screen.css` with one media block, `useLargeScreen()` for what styles cannot do. The first pass changed the content of the surface by styles alone. This pass changes its structure, so some components get a second arrangement. The mockup is a study on copies of the components: its styles are stacked layers with raw values, and its switches between old and new layouts have no place in the application.

## Goals / Non-Goals

**Goals:** one set of data and actions for both arrangements; new arrangements loaded only on a large screen; the phone equal to `main` pixel by pixel.

**Non-Goals:** new data, server functions or preferences; a second theme; remembering which lists were open after the application is closed.

## Decisions

- **Write anew from the reference, do not copy the study.** Every number becomes a token in the `--ls-*` block of `tokens.css`. The study serves as the visual reference of the pull request.
- **Split the project screen into parts and two arrangements.** `project-tab.tsx` holds sections in the order of the phone. They become separate components (next step, tasks, vision, pinned note, habits), and a new `project-page.tsx` arranges them with `ProjectHistoryTab` and `ProjectLinksTab` in two columns. A flag inside every section was rejected: the phone would carry the conditions of the large screen. A grid over the order of the phone was rejected too: reading order and focus order would differ from what is seen.
- **`project-screen.tsx` keeps the state of both.** Sheets, drag of a task to the next step, notes and pinning stay there. The project notes are read at once on a large screen, because the history is always on the page. The chosen tab is kept, so a narrower window returns to it.
- **A jump goes through one function.** On a phone it opens the tab, on a large screen it leaves `Notes only` when the entry is not a note, waits for the row and scrolls the surface. The mark is an animation of the background that Reduce Motion leaves out.
- **Finished tasks: one rule in `lib/`.** Two pure functions, one for a project and one for the parts of a day, return open rows, finished rows and their time. The phone keeps `projectTaskList` and its board. The rows opened for a new task are found by its id, not by its place in the list.
- **The menu of the next step is the shared menu**, not a native `select` as in the study: it has the glass, the keyboard and the names of the application. It saves `nextTaskId` in the way the drag does.
- **Line of a project: one function in `lib/large-screen.ts`** for the list, the shelf and Projects: deadline within seven days, next step, `Choose the next step`, `Add a task`. It takes the day as an argument and uses `lib/dates.ts`.
- **Cards of the list reuse the plate and the cover** of `project-card.tsx`. Covers are stored in one size, so the cards draw the same pictures as Projects; the veil is a gradient, without a blur, so scrolling stays cheap. Over a photo it is darker at the right end, because a photo can be white where a long name ends.
- **Today: the groups render into named areas.** On a large screen Parts of the day splits its board into tasks and habits and gives them two areas of one grid; the day notes take the third. Moving a task between parts by a long press keeps its targets.
- **Spheres: the summary leaves the pull-down.** On a large screen the panel has no handle, and `CompactStars` stands in the grid beside the list with the same period and selection. The dots of a week come from the active days that already feed the stars, so the numbers cannot differ.
- **Scoped names.** New `data-slot` names are searched for in the styles first; states are written only together with their slot.

## Risks / Trade-offs

- [The project screen is used on both layouts; the split can move the phone] → the split is a commit of its own without a visual change, checked against `main` pixel by pixel at 390 px in both themes.
- [Tabs of Today are changed in #840 and #842] → the branch stands on them; it is rebased after their merge.
- [Pictures under many cards cost memory on an iPad] → the pictures are those already loaded for Projects; the scrolling is checked on the device.
- [A long history on the same page] → the days are rendered as in the tab; if a long project is slow, older days wait until they are scrolled to.
- [WebKit without a screen does not show the blur of the glass] → the look is compared in Chromium, the blur is accepted on an iPad.
