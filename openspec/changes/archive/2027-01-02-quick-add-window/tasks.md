# Tasks

- [x] Render `QuickAddSheet` inside `WindowFrame` with `SheetHead` and `SheetBody` (no grab handle), preserving focus, caret placement, and draft retention
- [x] Scope `[data-slot="quick-places"][data-date]` in `sheets.css` so all four destinations fit inside the window when a later date is shown
- [x] Update E2E screen tests (`quick-add.webkit.test.ts`, `motion.webkit.test.ts`) for centered window geometry, touch outside dismiss, keyboard lift, destination fit, and large-screen layout
- [x] Update `docs/design-reference.md`, `docs/design-spec.md`, `docs/design-system.md`, and `AGENTS.md`
- [x] Run WebKit E2E (`quick-add.webkit.test.ts`, `motion.webkit.test.ts`, `back-place.webkit.test.ts`, `ideas.webkit.test.ts`) and verify 390 px visual acceptance in Frosted Light and Celestial Atlas (resting and mid-motion crops, scoped `data-*` CSS)
