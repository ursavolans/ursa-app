# Design

## Context

On large screens (`useLargeScreen()`), `LargeShell` renders 72 px full-bleed veiled project cards, `Spheres` renders a 2-column split (list on left, sticky stars on right), and `DoneFold` starts closed on today and on the project page.

## Goals / Non-Goals

**Goals:** match the owner-approved large-screen design in `docs/design-reference.md` (List and shelf, Spheres on the surface, Today on the surface, Project on the surface, Settings), reuse #874's cropped-corner photo-icon tone detection for sidebar cards, keep portrait shelf dimensions (`212 × 60`) and phone layouts unchanged, and make finished-task folding switchable per device in Settings.

**Non-Goals:** changing phone Spheres or phone Settings; adding a DB column for the folding toggle.

## Decisions

- **Sidebar cards (Variant A):** `ProjectPictureCard` renders a horizontal flex card (`[data-slot="ls-card"]`) on `--card-fill` glass with `[data-slot="ls-card-picture"]` (photo or built-in plate, no dark veil, adaptive icon via `useCornerTone(cover, "sideCard")`) on the left and `[data-slot="ls-card-body"]` (2-line title + 1-line subtitle) on the right. In landscape `[data-slot="ls-cards"]` grows (`flex: 1`) and cards share free height within `[88px, 118px]`. In portrait the shelf keeps `212 × 60` with a compact square picture and 1-line title.
- **Spheres layout:** `spheres.index.tsx` places `Light & balance` (`<aside data-slot="balance">`) above `<SphereList>`. `sphere-list.tsx` wraps sphere cards in `[data-slot="slist-grid"]` (`display: contents` on phone; 2-column top-down grid on large screens), omits `sphere-days` and `sphere-context` when `beside` is true, and renders `[data-slot="sphere-week"]` inside `[data-slot="sphere-mid"]` below the sphere name with `overflow: visible` so active dot glow is not clipped.
- **Open finished tasks + Settings toggle:** `foldDone` in `src/lib/variants.ts` defaults to `"open"`. `SettingsSheet` renders a `Fold finished tasks` switch in `Personalisation` on large screens. `TodayGroups` passes `startOpen={foldDone !== "folded" || day < today()}` and `key={`${day}:${foldDone}`}` to `DoneFold`; `ProjectPage` passes `startOpen={foldDone !== "folded"}` and `key={foldDone}`.

## Risks / Trade-offs

- [Very few projects in landscape sidebar] -> `max-height: 118px` prevents 1–2 cards from stretching across the whole sidebar height.
- [Portrait iPad width with 2-column spheres] -> `minmax(0, 1fr)` with ellipsis guards against overflow while showing full names on standard sphere titles.
