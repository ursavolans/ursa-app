# Tasks

## 1. Data

- [x] 1.1 Add `lib/shopping.ts` (categories, Markdown list parser, Buy now section grouping, Bought splitting, Wishlist grouping) with unit tests in `lib/shopping.test.ts`
- [x] 1.2 Add `shopping_items` table to `db/schema.ts`, generate migration via `bun run db:generate`, register `shoppingItems` in `data/collections.ts`, and add validation tests
- [x] 1.3 Add `shoppingItems` to backup snapshot export, summary, erase, and import (`lib/snapshot.ts`, `server/snapshot.ts`, `server/snapshot-apply.ts`, `components/settings/data-screen.tsx`) and verify round trip in `server/snapshot.test.ts`

## 2. Screens & Navigation

- [x] 2.1 Promote `Shopping` to a live tile in Menu (`lib/menu-visibility.ts`, `components/icons/paths.ts`, `components/menu/menu-screen.tsx`, `components/shell/nav.tsx`, `routes/_app.tsx`) and register `/shopping` route (`routes/_app/shopping.tsx`)
- [x] 2.2 Build Shopping screen (`components/shopping/shopping-screen.tsx`, `shopping-buy-tab.tsx`, `shopping-wishlist-tab.tsx`, `shopping-item-sheet.tsx`, `shopping-paste-sheet.tsx`) and token-only styles (`styles/shopping.css`, `styles/secondary.css`, `styles/app.css`)
- [x] 2.3 Add `Shopping` section to Global Search (`lib/search.ts`, `data/use-search.ts`, `components/search/search-screen.tsx`) opening the shopping item sheet over results

## 3. Verification & Visual Acceptance

- [x] 3.1 Add touch-mode WebKit E2E test `e2e/shopping.webkit.test.ts` covering Buy now quick add, Markdown paste, Bought + Clear bought + Undo, Wishlist + `→ Buy now` + Undo, edit/delete + Undo, and Search; update `e2e/menu.webkit.test.ts` and `e2e/support/copy.ts`
- [x] 3.2 Run `bun run check` and screen tests (`shopping`, `menu`, `search`, `ideas`), inspect 390 px screenshots in both Frosted Light and Celestial Atlas outside the repository

## 4. Documents & Archive

- [x] 4.1 Update `docs/product-spec.md`, `docs/design-spec.md`, `docs/design-reference.md`, `docs/tech-spec.md`, and `AGENTS.md` code map in place
- [x] 4.2 Archive the OpenSpec change as the last commit of the pull request and verify `bun run check:specs:ci`
