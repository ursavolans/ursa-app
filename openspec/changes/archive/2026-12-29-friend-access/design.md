# Design

## Context

Ursa was originally single-user (one `URSA_PASSWORD` and unscoped tables in schema `ursa`). Adding isolated friend spaces without breaking the owner's live data, Dokploy deployment, or `pg_dump --schema=ursa` R2 backups requires row-level `user_id` ownership inside schema `ursa` combined with request-scoped session context.

## Goals / Non-Goals

**Goals:**
- Complete data isolation between the owner and every invited friend across every read, write, link, photo, search, and backup operation.
- Zero disruption to existing owner data (`DEFAULT 'owner'`), owner password sign-in, encrypted R2 backups, and owner MCP agents.
- Passwordless friend onboarding via one-time invite link + 6-digit email code (15-minute TTL, hashed storage, max 5 attempts, rate-limited).

**Non-Goals:**
- No open public signup; only emails verified through an owner's active invite link gain access.
- No cross-user sharing or shared lists in this change.
- No MCP/OAuth access for friends.

## Decisions

- **Request session via `AsyncLocalStorage` (`server/auth-context.ts`):** `authMiddleware` resolves `sessionOf(token)` → `{ userId, role, email, name }` and runs route handlers and server functions inside `runWithSession`. Server helpers call `currentUserId()` and `requireOwner()`.
- **Composite primary keys only where IDs are deterministic across users:** `settings` (`(user_id, id)`) and `diary` (`(user_id, id)`) plus `leftovers` (`(user_id, collection, id)`). All other domain tables keep their random `id` primary keys with `user_id NOT NULL DEFAULT 'owner'`; server writes check row ownership before update/delete and never expose or overwrite another user's row on an ID collision.
- **Strip `userId` at the server boundary (`records.ts`) and reject `userId` in Zod (`collections.ts`):** clients can neither read nor spoof `userId`, and existing client `Row<C>` / `Draft<C>` contracts stay clean.
- **Pluggable email delivery (`server/mail.ts`):** supports Resend HTTP API (`RESEND_API_KEY` + `MAIL_FROM`) and generic SMTP (`SMTP_URL` + `MAIL_FROM` via `nodemailer`), plus `URSA_MAIL_CAPTURE_FILE` for E2E verification and console logging in local dev.
- **Immediate revocation:** revoking a friend sets `users.status = 'revoked'` and deletes all rows from `sessions` for that `user_id` in one transaction so active cookies stop working on the next request.

## Risks / Trade-offs

- [A query forgets `user_id` filtering] → centralize reads/writes in `records.ts`, audit every `appDb()` caller, and cover cross-user read, write, photo, time-entry, and backup/erase isolation in automated server + WebKit E2E tests.
- [Email enumeration on `/login`] → `requestLoginCode` always responds with the same neutral confirmation regardless of whether an email exists.
- [Unconfigured mail in production] → `/friends` displays a calm setup notice naming `RESEND_API_KEY` or `SMTP_URL` and `MAIL_FROM`; code requests fail safely with an actionable message rather than throwing opaque 500 errors.
