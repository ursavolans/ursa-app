# Design

- **One form, another frame.** `IdeaForm` is unchanged. `EntrySheet` draws an opened idea in the new `WindowFrame` instead of `SheetFrame`, so the draft, the switch of the kind and the saving stay the same.
- **Another kind stays in the window.** An idea that is being turned into a task keeps its frame, so nothing jumps from the middle to the bottom of the screen.
- **The glass of a sheet.** The window keeps `data-slot="sheet"` with `data-window`, and with it the material, the fallbacks without blur and everything that rests while a sheet is open.
