# Design

- **One form, shared window frame.** `QuickAddSheet` renders `SheetHead` (`title="Quick add"`) and `SheetBody` inside `WindowFrame` instead of `Sheet`, matching `IdeaWindow` (#866) without a grab handle.
- **Same glass and themes.** Keeping `data-slot="sheet"` with `data-window` preserves Frosted Light glass, Celestial Atlas ink-navy framing (`parts.css`), keyboard repositioning (`use-keyboard.ts`), reduced-transparency fallbacks, and smooth height growth (`useSheetGrow`).
- **Four destinations inside the window width.** When Today shows a later day (`day !== now`), `[data-slot="quick-places"][data-date]` sets `--qa-icon: none` so all four destinations stay on one line with zero horizontal overflow in both themes.
- **Focus timing.** `WindowFrame` prevents Radix auto-focus on mount so entrance motion stays clean; `QuickAddForm` focuses the textarea with the caret at the end after `animate-menu-in` settles (200 ms).
