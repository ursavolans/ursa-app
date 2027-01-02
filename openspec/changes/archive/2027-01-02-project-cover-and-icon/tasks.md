# Tasks

Fixtures are fictitious. Screen tests run in WebKit with touch at 390 px and rendered-pixel checks in Chromium and WebKit.

## 1. Data, plate logic and backup

- [x] 1.1 Add nullable `plate` column to `projects` in `src/db/schema.ts`, generate Drizzle migration, update `src/data/collections.ts`
- [x] 1.2 Export and import `plate` in `src/server/snapshot.ts` and `src/server/snapshot-apply.ts`; verify in `src/server/snapshot.test.ts`
- [x] 1.3 Extend `src/lib/project-plate.ts` with `plateOf(id, plate)` and `pickUnusedPlate(year, projects, id)`; verify in `src/lib/project-plate.test.ts`

## 2. Corner tone and UI

- [x] 2.1 Add cropped-corner brightness and contrast measurement (`cornerTone` in `src/lib/cover.ts`, `useCornerTone` in `src/components/projects/use-cover-tone.ts`); verify logic in `src/lib/cover.test.ts`
- [x] 2.2 Render project icon over photo covers in `ProjectCard`, `ProjectCover` and `CoverSquare` with adaptive ink and halo tokens; update `LargeShell` to pass `project.plate`
- [x] 2.3 Wrap project card titles to two lines and match heights within each grid row in `src/styles/projects-list.css`
- [x] 2.4 Add `Cover` picker row (`Photo` + 4 built-in drawings) to `NewProjectForm` and `ProjectSettingsForm` with unused-plate default

## 3. Acceptance

- [x] 3.1 Add E2E and rendered-pixel tests on white, busy black-and-white, dark, and mixed photos in both themes (`e2e/projects.webkit.test.ts`, `e2e/project-screen.webkit.test.ts`)
- [x] 3.2 Update `docs/design-reference.md`, `docs/design-spec.md`, `docs/tech-spec.md`
- [x] 3.3 Visual acceptance at 390 px in both themes (Chromium and WebKit) against the approved mockups
