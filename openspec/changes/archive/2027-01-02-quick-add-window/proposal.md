# Quick add in a small window

## Why

Quick add opens as a bottom sheet over the glass panel of the screen behind it, creating a sheet-on-sheet appearance. On 2 January 2027 the owner decided to open Quick add in the same small centered window (`WindowFrame`) established for editing an idea (#866), eliminating the sheet-on-sheet appearance (#893).

## What Changes

- Quick add opens in `WindowFrame` (`[data-slot="sheet"][data-window]`) with `SheetHead` and `SheetBody`, without a grab handle.
- When the first destination carries a later date (such as `Wed, 30 Dec`), secondary destination icons hide so all four destinations fit in one row inside the window width without clipping.
- Opening Quick add still focuses the text field with the caret at the end once the window settles, and closing by `×`, tapping outside, Escape or system Back keeps unsaved text.

## Out of scope

Other bottom sheets (task sheet, habit sheet, day note sheet, Inbox, Settings), Quick add save rules (`lib/quick-add.ts`), and the database schema, backup files or MCP agent access.

## Impact

- docs/design-reference.md (Decisions after the approval, Quick add, Idea catcher); docs/design-spec.md (§2.2); docs/design-system.md (File map, Components)
- Does not touch the database schema, the backup file (download and upload), or agent access over MCP.
