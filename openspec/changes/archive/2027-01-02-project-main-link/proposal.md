# Proposal

## Why

A project has links of two kinds: the link of the project itself (such as a club site, course page, or shared document) and reference materials collected along the way. Since 24 December both live in the `Links` tab and the main link has no place of its own, so the owner could not find where to add a project's link in its settings. Issue: #872.

## What Changes

- `Project settings` and `New project` add a `Link` field directly under `Vision`.
- The project screen shows the main link under `Vision` (link icon, host, `↗`) on both the phone and large screens; a tap opens it, and without one the line is absent.
- The `Links` tab keeps the other links and neither repeats nor counts the main link.
- The edit sheet of a saved link offers `Make main link`, promoting it to the main link and returning any former main link to the `Links` list.
- The main link is stored on `projects`, included in backup export/import, and readable via `get_project`.

Implements `docs/design-spec.md` 4.2 and 2.4, and `docs/design-reference.md` (Project screen, Project links, New project, Project settings, Project on the surface).

**Out of scope:** automatic migration of existing `Links` entries into the main link; new MCP write tools for projects.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `projects`: main link field in project forms, display under Vision, and promoting a saved link to main link.
- `backups`: backup download and upload carry the main link of a project.

## Impact

- **Documents:** `docs/design-reference.md` (Decisions after the approval, Project screen, Project links, New project, Project settings, Project on the surface), `docs/design-spec.md` (4.2, 2.4), `docs/tech-spec.md` (3.2).
- **Code:** `projects.link` column + migration, Zod collection schema, snapshot export/import, `agent-view.ts`, `mcp.ts`, `NewProjectForm`, `ProjectSettingsForm`, `VisionSection`, `LinkSheet`, and project styles.
- **Database schema, backup file, agent access over MCP:** adds nullable-empty `link` column to `projects` (default `""`), exported/imported in snapshots and returned by `get_project`.
