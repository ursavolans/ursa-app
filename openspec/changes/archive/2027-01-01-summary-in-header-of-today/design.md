# Design

## Context

The large screen is a frame around the routes of the phone: `components/shell/large-shell.tsx`, `styles/large-screen.css` with one media block, and `useLargeScreen()` for what styles cannot do. The summary of the day was rendered a second time in the shell, which had to follow the day chosen on Today.

## Goals / Non-Goals

**Goals:** one element of the summary per window; the panel of a large screen ends like the panel of the phone; the phone equal to `main`.

**Non-Goals:** new data or preferences; a glass that is dragged or that dissolves, both declined by the owner.

## Decisions

- **The route renders the summary.** `routes/_app/index.tsx` puts one `DaySummary` either behind the panel (phone) or into the header (large screen). The shell no longer needs the shown day, so its listener in `lib/show-today.ts` is removed.
- **The foot of the glass is the one of the phone.** The overrides that gave the panel a lower edge are removed; `pulldown.css` already runs the glass behind the bar. `--bar` grows by the height of the shelf, so the scroll area, the timer and the way back to Now end above it.
- **The shelf has no glass of its own.** It lies over the foot of the surface behind a hairline. Two sheets of glass one over another were rejected: the seam would be seen.
- **The surface begins at the same height on every route.** In portrait the header of Today has a second line, so every route leaves room for it; a surface that moves between the tabs was rejected.
- **The details of the time are a popover** of the library already used for menus, with its glass, Escape and the tap outside. Like the other menus it leaves the page in use.
- **Drag of a task:** the parts of a day stand closer, so the margin of 20 around a part reached into its neighbour. The part under the row now comes first, the margins count only between the parts.

## Risks / Trade-offs

- [A long total beside a long mood at 1024] → the word `tracked` leaves the line first, the mood ends with an ellipsis; checked with `12 h 45 min`.
- [An empty band above the surface of Projects and Spheres in portrait] → accepted for one height on every route.
- [WebKit without a screen does not show the blur of the glass] → compared in Chromium, accepted on an iPad.
