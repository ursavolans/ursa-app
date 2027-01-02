# Proposal

## Why

On the Projects board and the project screen, a photo cover hides the project's icon, long titles on cards are truncated after one line, and projects without a photo receive a fixed built-in drawing that cannot be changed. The owner approved showing the icon over photos without a circle (adapting color and halo to the photo corner), two-line card titles with equal row heights, and a `Cover` picker row in project forms. Issue: #874.

## What Changes

- **Icon over a photo:** shown on project cards and on the project screen cover in the same place and size as on a built-in drawing, with no circle and no photo darkening; color and halo adapt to the cropped corner of the photo under the icon (dark on light, theme plate ink on dark, denser halo on busy corners).
- **Card titles:** project card names wrap up to two lines with an ellipsis, and cards in a row share the same height.
- **`Cover` row in `Project settings` and `New project`:** replaces `Choose photo` with a row of `Photo` plus the four built-in drawings of the theme; the selected one carries an outline, and a chosen drawing keeps its number across theme switches.
- **New project default drawing:** picks a drawing number (`1..4`) not yet used by other projects of the same year (or any of the four if all are taken).
- **Persistence:** `projects.plate` stores the chosen drawing (`1..4` or `null`), keeping existing projects' current drawings when `null`, and is exported/imported in backups.

Implements `docs/design-spec.md` 4.2 and `docs/design-reference.md` (Projects, Plate of a project without a photo, Project screen, New project, Project settings).

**Out of scope:** adding more than four drawings per theme; large-screen sidebar card redesign (#877).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `projects`: icon over photo covers, two-line card titles, selectable built-in cover drawings, and unused-drawing default for new projects.
- `backups`: backup download and upload carry the chosen built-in cover drawing of a project.

## Impact

- **Documents:** `docs/design-reference.md` (Decisions after the approval, Projects, Plate of a project without a photo, Project screen, New project, Project settings), `docs/design-spec.md` (4.2), `docs/tech-spec.md` (3.2).
- **Code:** `projects.plate` column + migration, Zod collection schema, snapshot export/import, `src/lib/project-plate.ts`, `src/lib/cover.ts`, `use-cover-tone.ts`, `project-form-parts.tsx`, `new-project-form.tsx`, `project-settings-form.tsx`, `project-card.tsx`, `project-head.tsx`, `large-shell.tsx`, and project/token styles.
- **Database schema, backup file, agent access over MCP:** adds nullable `plate` smallint column to `projects`, exported/imported in snapshots; agent access reads `projects` records as for `icon`.
