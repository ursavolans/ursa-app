# Design

## Context

`plateOf(id)` in `src/lib/project-plate.ts` maps a project id to `1..4` via FNV-1a. `ProjectCard`, `ProjectCover`, `CoverSquare`, and `LargeShell` all call `plateOf(project.id)`, and hide the icon whenever a photo cover is rendered. `useCoverTone` samples the whole image border rather than the cropped corner where the icon sits.

## Goals / Non-Goals

**Goals:** render the project icon over photos cleanly without a circle or scrim; adapt icon ink and halo density to the actual cropped top-left corner; allow choosing a photo or any of the 4 built-in drawings in both project forms; preserve existing projects' plates.

**Non-Goals:** changing the SVG artwork of the 4 plates; redesigning the large-screen sidebar cards (handled in #877).

## Decisions

- **Schema:** add nullable `plate: smallint()` to `ursa.projects`, validated as integer `1..4` nullable/optional in Zod (`collections.ts`) and `intIn(record.plate, 1, PLATES)` in `snapshot-apply.ts`.
- **Plate resolution & default:** `plateOf(id, plate?)` returns `plate` when `1..4`, otherwise falls back to the FNV-1a hash of `id` so existing projects keep their drawing. `pickUnusedPlate(year, projects, id)` checks active/live projects in `year` (using `projectAssignedYears` / `plateOf`), finds unused plates in `1..4`, and picks one deterministically from `id` (or falls back to `plateOf(id)` if all 4 are taken).
- **Corner tone & busyness measurement:** add `cornerTone(src, aspect, position, cb)` in `src/lib/cover.ts` (and `useCornerTone` hook) that simulates `object-fit: cover` (`object-position` matching the card `50% 62%` or head `50% 60%`) to sample only the top-left icon region (~28% × 38% of the cropped area) onto a small canvas. Compute mean relative luminance `L` (`light = L > 0.56`) and standard deviation `S` (`busy = S > 0.18`).
  - `data-icon-tone="light"` (light photo corner): dark ink token (`--photo-icon-dark`) with a light halo (`--photo-icon-halo-light`, or denser `--photo-icon-halo-light-busy` when `busy`).
  - `data-icon-tone="dark"` (dark photo corner): theme plate ink (`--plate-ink`, white in Frosted Light, brass `#e8c68d` in Atlas) with a dark halo (`--photo-icon-halo-dark`, or denser `--photo-icon-halo-dark-busy` when `busy`).
- **`Cover` picker row:** a shared `CoverPicker` component in `project-form-parts.tsx` renders `Cover` label + 5 square tiles (`Photo` file-picker tile + 4 `[data-plate="1..4"]` buttons). Picking a plate sets `{ cover: null, plate: n }`; picking a photo sets `{ cover: dataUrl }` while keeping `plate` intact so removing/switching back remembers it.
- **2-line card titles & equal row heights:** `[data-slot="pfocus-title"]` inside `[data-slot="pfocus-card"]` uses `-webkit-line-clamp: 2` (`white-space: normal`); `[data-slot="pfocus-wrap"]` stretches to row height and `[data-slot="pfocus-card"]` uses `display: flex; flex-direction: column; height: 100%`.

## Risks / Trade-offs

- [Photo cover with `object-fit: cover` crop varies slightly across card vs head aspect ratios] -> pass the target crop aspect ratio and object-position to `cornerTone` so card and project cover each measure their own visible top-left corner accurately.
- [Very busy black-and-white corner] -> high luminance standard deviation triggers a multi-layered halo around the glyph so strokes stay legible without a circle or background box.
