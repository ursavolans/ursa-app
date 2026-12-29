# Proposal

## Why

Shopping lists and slow wants do not belong in Today tasks: they have no date, part of day, carry-over, or sphere. Issue: #72.

## What Changes

- Menu promotes `Shopping` from `Coming soon` to a live tile opening `/shopping` on the shared secondary glass panel (owner, 2026-12-16, 2026-12-29).
- `Buy now` tab provides a fast checklist grouped by free-form store/section headings, inline quick add, a `Paste list` sheet that parses Markdown headings and bullet/checkbox lines in one step, and a dimmed `Bought` section at the bottom with `Clear bought` and `Undo` (owner, 2026-12-29).
- `Wishlist` tab stores slow wants by category (`Home`, `Stationery`, `Clothes`, `Craft`, `Books`, `Courses`, `Joy`) with optional price, link, and note, category filtering, and a one-tap `→ Buy now` action with `Undo` (owner, 2026-12-16).
- An item sheet creates and edits items on either list, switches lists, and deletes with `Undo`.
- Global Search and JSON backups (`Download backup` / `Upload from file`) include shopping items.

**Out of scope:** Obsidian vault shopping sync (#8), MCP tools for shopping (follow-up), and recurring digital service payments (tracked separately in #477).

## Capabilities

### New Capabilities

- `shopping`: fast store-grouped `Buy now` checklist with Markdown paste and categorized `Wishlist` with one-tap promotion to `Buy now`.

### Modified Capabilities

- `menu`: `Shopping` moves from `Coming soon` to a live tile opening `/shopping`.
- `search`: shopping items are searched and open in their item sheet over results.
- `backups`: the backup file carries shopping items and restores them safely on upload.

## Impact

- **Documents:** `docs/product-spec.md` (3.1, 3.2, 4), `docs/design-spec.md` (6.2, 6.4), `docs/design-reference.md` (Shopping, Menu, Search, Data and backups), `docs/tech-spec.md` (3.2, 5), and the code map in `AGENTS.md`.
- **Database schema:** new table `shopping_items` (`platform/drizzle/0019_*.sql`).
- **Backup file:** new `shoppingItems` list in JSON export/import and erase; older backup files without it stay valid.
- **Agent access over MCP:** schema is MCP-friendly; MCP tools are not added in this change.
