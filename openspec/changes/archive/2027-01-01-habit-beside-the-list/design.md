# Design

## Context

The page of a habit (`components/habits/habit-page.tsx`) holds its head, the calendar and two sheets in one component tied to its route. On a large screen (`useLargeScreen()`, `styles/large-screen.css`) Today shows the tab `Habits` with the phone rows in two columns of parts of the day, and All habits is the phone list on the surface.

## Goals / Non-Goals

**Goals:** one view of a habit for the phone page and for both sides of the large screen; no empty half of the surface; the phone equal to `main` apart from the year map.

**Non-Goals:** new data or preferences; a layout for Timeline.

## Decisions

- **One view of a habit.** `components/habits/habit-view.tsx` holds the head (tile, name, caption, `···`), the calendar, the day sheet and the habit form. The phone page puts its head under Back as before; the side of a large screen shows the same head at the top of its column.
- **The choice lives in the screen, not in the address.** Today keeps the chosen habit with the other state of its history entry (`use-kept`), All habits too, so Back returns to the same habit. Changing the address on every tap would fill the history of Back.
- **The first habit is chosen by default,** in the order of the list on the left; when the chosen habit leaves the list (another day, archived, deleted), the first one takes its place.
- **The route of a habit renders All habits on a large screen** with that habit chosen, so search, a sphere, a project, an idea and Timeline need no change. The styles of the page of a habit on the surface are removed.
- **The two columns share the surface 1 : 1 behind a hairline,** as the tasks and the habits of `All`. The chosen habit stays at the top of its column while a long list scrolls (sticky).
- **The chosen row is lit softly** with the light that marks the current part of the day, so no new color is needed.
- **Future days of the year map get the outline of a future day of the month,** at the size of a cell.

## Risks / Trade-offs

- [The server draws the phone page before it knows the width of the window] → as for the project page, the large view replaces it right after hydration.
- [A low window] → the chosen habit scrolls with its column when it is taller than the surface.
