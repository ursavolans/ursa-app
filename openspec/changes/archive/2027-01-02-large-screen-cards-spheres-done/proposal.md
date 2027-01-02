# Proposal

## Why

After the large-screen glass became taller (#859), the owner reviewed the layout on an iPad on 1 January 2027: the sidebar project cards looked cramped with darkened photos, Spheres needed a better arrangement for the wider working surface, and finished tasks on Today were easier to use when open by default with a setting to keep them folded. Issue: #877.

## What Changes

- **Project cards in the large-screen list (variant A):** larger cards that share the free height of the landscape list; photo or plate stands nearly square at the left with no veil and the adaptive project icon over it (#874); title (up to two lines) and caption stand beside it on the card glass. In portrait the shelf keeps its size (`212 × 60`).
- **Spheres on a large screen:** `Light & balance` stands larger and above the list; spheres sit below in two columns with the seven weekday dots directly under each full sphere name, and the personal context line is omitted from the large-screen list.
- **Finished tasks open by default + Settings toggle:** on a large screen, `✓ N done` starts open by default on Today and on the project page. Settings adds `Fold finished tasks` (`lifeapp.v.foldDone`, device preference) to keep them folded by default (past days on Today still start open).

Implements `docs/design-spec.md` 2.4 and 6.4, and `docs/design-reference.md` (Large screens, Settings).

**Out of scope:** Celestial Atlas on a large screen; `Habits` of Today (moved to #878); database persistence for the device-local folding toggle.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `large-screen`: variant A sidebar project cards, Spheres with stars above two-column list, and open-by-default finished tasks with Settings toggle.

## Impact

- **Documents:** `docs/design-reference.md` (Decisions, List and shelf, Surface, Today on the surface, Project on the surface, Spheres on the surface, Settings), `docs/design-spec.md` (2.4, 6.4).
- **Code:** `large-shell.tsx`, `spheres.index.tsx`, `sphere-list.tsx`, `variants.ts`, `settings-sheet.tsx`, `today-groups.tsx`, `project-page.tsx`, `cover.ts`, `tokens.css`, `projects-list.css`, `spheres-skin.css`, `large-screen.css`, and large-screen E2E tests.
- **Database schema, backup file, agent access over MCP:** not touched.
