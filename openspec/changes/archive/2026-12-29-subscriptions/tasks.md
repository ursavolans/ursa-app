# Tasks

## 1. Data

- [x] 1.1 Add `lib/subscriptions.ts` (cycles, statuses, monthly normalization per currency, money formatting, renewal date advancement, Today reminder window) with unit tests in `lib/subscriptions.test.ts`
- [x] 1.2 Add `subscriptions` table to `db/schema.ts`, generate migration via `bun run db:generate`, register `subscriptions` in `data/collections.ts`, and add validation tests
- [x] 1.3 Add `subscriptions` to backup snapshot export, summary, erase, and import (`lib/snapshot.ts`, `server/snapshot.ts`, `server/snapshot-apply.ts`, `components/settings/data-screen.tsx`) and verify round trip in `server/snapshot.test.ts`

## 2. Screens & Today Integration

- [x] 2.1 Promote `Subscriptions` to a live tile in Menu (`lib/menu-visibility.ts`, `components/icons/paths.ts`, `components/menu/menu-screen.tsx`, `components/shell/nav.tsx`, `routes/_app.tsx`) and register `/subscriptions` route (`routes/_app/subscriptions.tsx`)
- [x] 2.2 Build Subscriptions screen (`components/subscriptions/subscriptions-screen.tsx`, `subscription-sheet.tsx`, `due-subscriptions.tsx`) and token-only styles (`styles/subscriptions.css`, `styles/secondary.css`, `styles/app.css`)
- [x] 2.3 Surface gentle pre-renewal reminders on Today (`routes/_app/index.tsx`) and add `Subscriptions` section to Global Search (`lib/search.ts`, `data/use-search.ts`, `components/search/search-screen.tsx`)

## 3. Verification & Visual Acceptance

- [x] 3.1 Add touch-mode WebKit E2E test `e2e/subscriptions.webkit.test.ts` covering Menu tile, per-currency monthly totals, Trial badge, Mark renewed + Undo, Today reminder + tap-to-edit, Pause, Delete + Undo, and Search; update `e2e/menu.webkit.test.ts` and `e2e/support/copy.ts`
- [x] 3.2 Run `bun run check` and screen tests (`subscriptions`, `menu`, `search`, `shopping`), inspect 390 px screenshots in both Frosted Light and Celestial Atlas outside the repository

## 4. Documents & Archive

- [x] 4.1 Update `docs/product-spec.md`, `docs/design-spec.md`, `docs/design-reference.md`, `docs/tech-spec.md`, and `AGENTS.md` code map in place
- [x] 4.2 Archive the OpenSpec change as the last commit of the pull request and verify `bun run check:specs:ci`
