# Proposal

## Why

On an iPad the first large layout still shows the phone on a wide surface: a project hides its history and links behind tabs, Today uses a narrow part of its width, and Spheres hides its summary behind a handle although there is room for it. The owner chose another arrangement after an interactive mockup (31 Dec 2026) and asked for its transfer (1 Jan 2027). Issue: #844, follows #525.

## What Changes

- **List and shelf:** projects are cards with their picture; Today stays in place while they scroll; a near or passed deadline takes the place of the next step.
- **Today:** in Parts of the day `All` shows tasks beside habits and day notes; finished tasks fold into one line.
- **Projects:** projects in focus and in progress are rows with stages and the last active day.
- **Project:** one page without tabs. Next step, open tasks, finished tasks and history on the left; vision, pinned note, habits and links on the right. The next step is chosen from a menu.
- **Spheres:** the list with the days of the week stands beside `Light & balance`, which is always in view and has no handle.
- The phone does not change.

These replace, on a large screen only, the phone order and the tabs of a project, the vision beside the pinned note, the rows of the list without pictures and the handle of Spheres (30 Dec 2026). Implements `docs/design-spec.md` 2.4 and `docs/design-reference.md`, Large screens.

**Out of scope:** Celestial Atlas, which keeps the phone column; own compositions for Now and Later, Timeline and Menu; Calendar and the page of a habit, which stay as they are.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `large-screen`: what the list tells about a project, where the next step stands, and new requirements for Today, Projects, a project and Spheres.

## Impact

- **Documents:** `docs/design-reference.md` (Decisions after the approval, Large screens) and `docs/design-spec.md` (2.4) are updated in this branch; `docs/design-system.md` (files) and the code map of `AGENTS.md` follow the code.
- **Code:** the shell of a large screen, Today, Projects, the project screen, Spheres and their styles. Everything is behind the condition of a large screen.
- **Database schema, backup file, agent access over MCP:** not touched.
- **Order:** the branch stands on the tabs of Today (#840, #842) and is merged after them.
