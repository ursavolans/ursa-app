# Proposal

## Why

On an iPad and in a desktop browser the application is a phone-width column in the middle of the sky. The owner wants to plan the day and work on projects there without going from screen to screen (24 and 30 Dec 2026). Issue: #525.

## What Changes

- A window from 744 × 600 px gets the large layout of Frosted Light (`docs/design-spec.md` 2.4, `docs/design-reference.md`, Large screens): a constant list of Today and the projects, one working surface for every route, the imprint of the day on the water. Portrait lays the list as a shelf under the surface.
- Today: one menu of the five modes, a soft mark of the current part of the day, no summary handle.
- Project: vision beside the pinned note, `→ Today` and another day for a task, both with `Undo`.
- Calendar opens on the surface in place of Today, with the preview of a day beside the months and the week in two columns. The page of a habit shows the year over the full width and the month under it.
- The phone does not change.

**Out of scope:** Celestial Atlas, which keeps the phone column; own compositions for `History`, Now and Later, Timeline, Spheres and Menu, which show the content of the phone on the surface.

## Capabilities

### New Capabilities

- `large-screen`: what stands still, what the list tells, what a task of a project offers and how the calendar opens on an iPad and a desktop browser.

### Modified Capabilities

None. The requirements of the phone stay as they are.

## Impact

- **Documents:** `docs/design-reference.md` (Large screens), `docs/design-spec.md` (2.4), `docs/design-system.md` (files, sky artwork), `docs/tech-spec.md` (viewports), code map.
- **Database schema, backup file, agent access over MCP:** not touched.
