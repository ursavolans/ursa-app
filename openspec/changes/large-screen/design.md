# Design

## Context

The screens are drawn for a phone. The approved mockup showed that their components stand on a wide surface by styles alone, so the change adds a frame around the routes and does not build a second application.

## Goals / Non-Goals

**Goals:** one application; the list, the water and the landscape never move between routes; a phone neither shows nor loads anything new.

**Non-Goals:** resizable or hidden columns; keyboard shortcuts; a second project beside the first.

## Decisions

- **One condition for styles and scripts**, `(min-width: 46.5em) and (min-height: 37.5em)`, Frosted Light only. A unit test keeps `lib/large-screen.ts` and `styles/large-screen.css` equal.
- **The server renders the phone.** It does not know the window. The styles already lay that page out on the surface, and the list and the water appear when the script runs.
- **The list and the water are a lazy part of the shell.** A phone does not download them. If they cannot be loaded, the screen itself goes on working.
- **One landscape in the shell.** The routes leave out theirs, so nothing is painted again when another project is chosen. The sun is that of Today on every route.
- **The track of the panel is the surface.** The summary of Projects and Spheres opens beside the list, and a panel that has gone down still ends at round corners. The header is fixed, because the track would cut it.
- **From one project to another the history entry is replaced.** `Back` leads out of the projects and not through all that were looked at.
- **Carry-over runs with the list.** The list counts the tasks of today also when another route was opened first.
- **The calendar is not modal here.** It stays the same component in the same portal, but lets touches through to the list, the water and the bottom bar, and opens without a slide. Today under it is hidden and inert, not moved.
- **The preview and the months share the surface by proportion.** Fixed cards of 60 would leave a wide window half empty.
- **No entrance of a whole route.** Only the content of the surface fades in: an opacity on the parent of the glass would switch its blur off for that time.

## Risks / Trade-offs

- [WebKit without a screen does not show the blur of the glass] → the look is compared in Chromium, the blur is accepted on an iPad.
- [Celestial Atlas has no large screen] → it keeps the phone column.
