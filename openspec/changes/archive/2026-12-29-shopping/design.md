# Design

## Context

`Shopping` is the first module under `Money & Stuff` in Menu. It follows the secondary-screen glass panel layout established by `Notes` and `Idea catcher` (`[data-sec-page="shopping"]`, `<SecondarySky />`, `<SecondaryScroll>`, `<ListGate>`), using Ursa's existing `<Segmented>`, `[data-slot="ring"]` checkboxes, `<Chip>`, `<SheetFrame>`/`<FormHead>`, and token-only CSS.

## Goals / Non-Goals

**Goals:**
- Capture a single grocery item in one tap or paste a whole AI-generated Markdown list with store sections in one step.
- Keep checked items visible and dimmed at the bottom of `Buy now` until cleared, with `Undo` protection.
- Keep `Wishlist` calm and browsable by category, with one-tap `→ Buy now` that preserves all metadata and supports `Undo`.

**Non-Goals:**
- No dates, parts of day, spheres, or carry-over on shopping items.
- No currency conversion math on Wishlist prices (free-form short text like `€35` keeps capture effortless).
- No separate HTML prototype stage (owner, 2026-12-29).

## Decisions

- **Single table (`shopping_items`)** with `list` (`"buy" | "wishlist"`), `title`, `section` (free-form string for `Buy now`), `category` (`home | stationery | clothes | craft | books | courses | joy` for `Wishlist`), `checked`, `checked_at`, `price`, `url`, `note`, and `order`. One table makes `→ Buy now` and its `Undo` a single atomic patch without losing price, link, note, or category.
- **Free-form sections in `Buy now`:** ungrouped items (`section === ""`) appear first (without a heading when no named sections exist; under `General` when named sections are also present). Named sections preserve insertion/paste order via minimum item `order` / `createdAt`, so pasted lists stay in their author's order.
- **Markdown paste parser (`lib/shopping.ts`):** recognizes Markdown headings (`#`, `##`, `###`), bold standalone section lines (`**Produce**`), and colon-terminated headings (`Dairy:`) followed by list items; strips `- `, `* `, `+ `, numbered markers (`1. `), and Markdown checkboxes (`- [ ] `, `- [x] `); ignores blank lines and horizontal rules (`---`).
- **Bought section:** checked items in `Buy now` move to a dimmed `Bought · N` section at the bottom. `Clear bought` soft-deletes all currently checked `Buy now` items and offers `Undo` (restoring them cleanly).
- **Wishlist categories:** fixed set of 7 categories (`Home`, `Stationery`, `Clothes`, `Craft`, `Books`, `Courses`, `Joy`) matching `docs/product-spec.md` §3.1 and `#72`, with a horizontal filter chip bar (`All` plus categories) and `→ Buy now` directly on each row and inside the edit sheet.

## Risks / Trade-offs

- [Pasted text mixes prose and items] → show live item and section count preview in `Paste list` before adding so the user sees exactly what will be imported.
- [Menu grows from 4 to 5 tiles] → `Notes` remains in the fourth slot (row 2, column 2) over the Frosted Light flower; update `menu.webkit.test.ts` tile count assertions to 5 and verify glass transmission across all tiles.
