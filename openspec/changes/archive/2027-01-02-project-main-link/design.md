# Design

## Context

Projects store reference links in `projects.links` (`ProjectLink[]` jsonb) and render them in the `Links` tab (phone) or under `Links` in the right column (large screen). `ProjectSettingsForm` and `NewProjectForm` edit project metadata, and `VisionSection` renders `Vision` on both layouts.

## Goals / Non-Goals

**Goals:** give a project one main link in its forms and directly under Vision on both phone and large screens; allow promoting any saved link in `Links` without losing the previous main link; preserve existing projects without inventing a main link for them.

**Non-Goals:** storing a custom title for the main link (the approved mockup shows only the host/site with `↗`); removing the `Links` tab.

## Decisions

- **Schema:** add `link: text().notNull().default("")` to `ursa.projects`, matching `vision`, `results`, and `obsidianNote`. Validated with `linkParse` in forms (empty string clears it; invalid address shows inline error).
- **Display under Vision:** `VisionSection` renders the main link row right below `ProjectText` when `project.link` is non-empty, using `linkSite(project.link)` and `↗` with the `link` icon. If an ended project has no vision text but has a main link, the main link is still rendered.
- **Promoting a saved link:** `LinkSheet` accepts `mainLink` and `onMakeMain`. On a saved link (`index !== null`), a `Make main link` button sits above `Remove link` between subtle dividers. Promoting validates the current address (falling back to the saved one), removes the promoted entry from `links`, pushes the previous `mainLink` (if any, with `linkDefaultTitle`) onto `links`, and saves `{ link, links }` in one write with a toast (`Set as main link`) and `Undo`.
- **Backup and MCP:** `snapshot.ts` exports `link`, `snapshot-apply.ts` imports `str(record.link) ?? ""` (defaulting older files to `""`), and `projectView` in `agent-view.ts` returns `link: p.link || undefined`.

## Risks / Trade-offs

- [Promoting a link whose address was edited in the form] -> validate the current form address before promoting so the user's edit is not silently discarded.
- [A project with a main link and no vision text] -> keep `VisionSection` rendered when `project.link` is present so the main link never disappears on ended projects.
