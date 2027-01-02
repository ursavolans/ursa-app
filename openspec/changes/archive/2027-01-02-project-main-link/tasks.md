# Tasks

Fixtures are fictitious. Screen tests run in WebKit with touch at 390 px and 1180 × 820.

## 1. Data, backup and MCP

- [x] 1.1 Add `link` column to `projects` in `src/db/schema.ts`, generate Drizzle migration, update `src/data/collections.ts`
- [x] 1.2 Export and import `link` in `src/server/snapshot.ts` and `src/server/snapshot-apply.ts`; verify round-trip and older-file fallback in `src/server/snapshot.test.ts`
- [x] 1.3 Expose `link` in `projectView` (`src/lib/agent-view.ts`) and update `src/server/mcp.ts` description; verify in `src/lib/agent-view.test.ts`

## 2. UI and flows

- [x] 2.1 Add `Link` field under `Vision` in `NewProjectForm` and `ProjectSettingsForm` with validation
- [x] 2.2 Render main link under `Vision` in `VisionSection` (both phone and large screen) without repeating it in `Links`
- [x] 2.3 Add `Make main link` to `LinkSheet` for saved links, returning any former main link to `Links` with `Undo`; verify in `e2e/project-screen.webkit.test.ts` and `e2e/large-screen-project-page.webkit.test.ts`

## 3. Acceptance

- [x] 3.1 Update `docs/design-reference.md`, `docs/design-spec.md`, `docs/tech-spec.md`
- [x] 3.2 Visual acceptance at 390 px in both themes and 1180 × 820 against the approved mockups in Chromium and WebKit
