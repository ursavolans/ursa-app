# Tasks

## 1. Schema & Auth Core

- [x] 1.1 Add `lib/invites.ts` (email normalization/validation, 6-digit code formatting/validation, invite status helpers, URL builder) with unit tests in `lib/invites.test.ts`
- [x] 1.2 Add `users`, `invites`, `email_codes` tables, `sessions.user_id`, `user_id DEFAULT 'owner'` across domain tables, and composite PKs on `settings`, `diary`, and `leftovers` in `db/schema.ts`; generate and apply migration via `bun run db:generate` and `bun run db:migrate`; omit `userId` in `data/collections.ts` and `data/use-data.ts`
- [x] 1.3 Add `server/auth-context.ts`, update `server/auth.ts` (`sessionOf`, `ownerSessionIsValid`, `createSession` with `userId`), add `server/mail.ts` (Resend API + SMTP via `nodemailer` + dev/E2E capture), and add `server/invites.ts` (create/list/revoke invites, friend status revocation, permanent `deleteFriendAccount`, rate-limited 6-digit code issue & verify)
- [x] 1.4 Wire `runWithSession`, public `/invite/*`, and owner-only guards in `start.ts`, `server/oauth.ts`, and `data/connection-fns.ts`

## 2. Per-User Data Isolation

- [x] 2.1 Scope `server/records.ts`, `server/task-spheres.ts`, `server/task-series.ts`, `server/turn-into.ts`, `server/day-photos.ts`, `server/shopping-photos.ts`, `server/project-notes.ts`, `server/skin.ts`, `data/today-data.ts`, `data/sphere-activity.ts`, `server/agent-data.ts`, and `server/agent-write.ts` strictly by `userId`
- [x] 2.2 Scope `server/snapshot.ts` and `server/snapshot-apply.ts` by `userId` and add cross-user isolation tests in `server/isolation.test.ts` and `server/snapshot.test.ts`

## 3. UI Screens

- [x] 3.1 Add `data/session-fns.ts` and `data/invite-fns.ts`, update `components/settings/settings-sheet.tsx` (owner sees `Friends` + `Agents`; friend sees email + `Data`, no `Agents`/`Friends`), and build owner-only `/friends` screen (`routes/_app/friends.tsx`, `components/settings/friends-screen.tsx`) with soft Revoke/Restore and permanent Delete account & data
- [x] 3.2 Build `/invite/$token` onboarding screen (`routes/invite.$token.tsx`) and add quiet `Sign in with email` flow to `/login` (`routes/login.tsx`), styled with existing design tokens in `styles/auth.css` and `styles/settings-pages.css`

## 4. Verification, Docs & Archive

- [x] 4.1 Add touch-mode WebKit E2E test `e2e/friends.webkit.test.ts` covering owner creating invite → friend claiming via email code → isolated data & own backups → returning email sign-in → owner revoking access → immediate session termination → permanent delete; verify existing `e2e/login.test.ts`, `e2e/settings.webkit.test.ts`, `e2e/data.test.ts`, and `e2e/mcp.webkit.test.ts` still pass
- [x] 4.2 Run `bun run check`, verify 390 px screenshots of `/friends`, `/invite/<token>`, and `/login` email mode in both themes outside the repository
- [x] 4.3 Update `docs/product-spec.md`, `docs/design-spec.md`, `docs/design-reference.md`, `docs/tech-spec.md`, `docs/guides/deploy.md`, and `AGENTS.md` code map in place
- [x] 4.4 Archive the OpenSpec change as the last commit of the pull request and verify `bun run check:specs:ci`
