# Proposal

## Why

With real entries the large screen is hard to read: the summary of the day lies on the water under every screen, where it is out of place, and it takes a fifth of the height from the work. The owner moved it into the header of Today and removed the water (1 Jan 2027, variant D), then chose how the glass ends: one height on every screen, its foot behind the bottom bar. Issue: #859, follows #844.

## What Changes

- **Today:** the summary of the day stands in the header, about the shown day; its time opens the spheres and the tasks under the total. Full titles of tasks; the habits and the notes stand behind a hairline.
- **Shell:** the water at the bottom is removed. The list and the surface have one height on every route and go on behind the bottom bar. In portrait the shelf of projects stands on the glass of the surface.
- **List:** on a day without tasks Today says that nothing is planned instead of `All done`.
- **Projects:** the column `Stages` is absent while no shown project has stages.
- The phone does not change, except that a task dragged over a part of the day always lands in the part under it.

These replace the imprint of the day on the water (30 Dec 2026). Implements `docs/design-spec.md` 2.4 and `docs/design-reference.md`, Large screens.

**Out of scope:** Celestial Atlas, which keeps the phone column; own compositions for Now and Later, Timeline and Menu.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `large-screen`: the summary of the day, what stands still, the calendar without the water, the line of Today without tasks, the column of stages.

## Impact

- **Documents:** `docs/design-reference.md` (Decisions after the approval, Large screens), `docs/design-spec.md` (2.4), `docs/design-system.md` (files), `docs/tech-spec.md` (viewports) and the code map of `AGENTS.md`.
- **Code:** the shell of a large screen, the day summary, Today, Projects and their styles, behind the condition of a large screen; the drag of a task for both layouts.
- **Database schema, backup file, agent access over MCP:** not touched.
