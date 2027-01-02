# Tasks

Fixtures are fictitious. Screen tests run in WebKit with touch at 1180 × 820 and 820 × 1180.

## 1. Project cards (Variant A)

- [x] 1.1 Update `LargeShell` and `large-screen.css` / `tokens.css` for Variant A cards (unveiled photo at left, adaptive icon via `useCornerTone(..., "sideCard")`, 2-line title, equal height sharing free sidebar space in landscape; portrait shelf keeps `212 × 60`)
- [x] 1.2 Update `e2e/large-screen-list.webkit.test.ts` to verify Variant A cards, adaptive icon over white photo without veil, and preserved portrait shelf size

## 2. Spheres

- [x] 2.1 Place `Light & balance` larger and above the two-column sphere list in `spheres.index.tsx`, `sphere-list.tsx`, and `large-screen.css` (days under full name, no context line)
- [x] 2.2 Update `e2e/large-screen-spheres.webkit.test.ts` for stars above two-column grid, dots under name, no context line, and unchanged phone layout

## 3. Open finished tasks and Settings toggle

- [x] 3.1 Add `foldDone` device preference in `src/lib/variants.ts`, `Fold finished tasks` switch in `SettingsSheet` (large screens), and default-open `DoneFold` in `TodayGroups` and `ProjectPage`; verify preference logic in `src/lib/variants.test.ts`
- [x] 3.2 Update `e2e/large-screen-today.webkit.test.ts` and `e2e/large-screen-project-page.webkit.test.ts` to test open-by-default finished tasks and toggling `Fold finished tasks` in Settings

## 4. Acceptance

- [x] 4.1 Update `docs/design-reference.md` and `docs/design-spec.md`
- [x] 4.2 Visual acceptance in WebKit and Chromium against `docs/design-reference.md` (Large screens: Variant A list cards, Spheres stars above two-column list, portrait shelf, and 390 px phone parity)
