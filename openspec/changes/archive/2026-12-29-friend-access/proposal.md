# Proposal

## Why

Friends cannot try or use Ursa on the owner's server without sharing the owner's password and seeing all personal records. Issue: #526.

## What Changes

- Add multi-user data isolation (`users`, `invites`, `email_codes`, and `user_id` scoping across all domain tables, `sessions`, settings, and JSON backups) while keeping all existing owner data intact under `user_id = 'owner'` (owner, 2026-12-29).
- Owner-only **Friends** screen (`/friends`, opened from Settings → `Data & access`) creates single-use invite links (`/invite/<token>`, 14-day expiry, revocable), lists pending invites and invited friends, suspends or restores a friend's access immediately, and offers irreversible `Delete account & data` (erasing all records, settings, sessions, and the friend's account so a new invite link is needed to return; owner, 2026-12-29).
- Invite onboarding (`/invite/<token>`): friend enters their email, receives a 6-digit verification code via email (Resend HTTP API or generic SMTP), verifies the code to claim the invite, and signs straight into their own isolated Ursa space with a 1-year session.
- Returning friend sign-in on `/login`: owner keeps the existing password login unchanged; a quiet `Sign in with email` switch lets already-invited active friends sign in with a 6-digit email code (no open registration and no email enumeration).
- Friends get the full Ursa app plus their own isolated JSON backups (`/data`), while MCP agent access (`/agents`, `/mcp`, `/oauth/*`) and invite management (`/friends`) remain strictly owner-only (owner, 2026-12-29).

**Out of scope:** Shared household workspaces or shared lists across users, per-friend MCP agent access, and password sign-in for friends.

## Capabilities

### New Capabilities

- `friend-access`: isolated per-user spaces onboarded via owner-created invite links and 6-digit email verification codes, with owner revocation and strict data boundaries.

### Modified Capabilities

- `backups`: backup download, upload, summary, and erase are strictly scoped to the signed-in user's own records.

## Impact

- **Documents:** `docs/product-spec.md` (4, 5), `docs/design-spec.md` (6.4), `docs/design-reference.md` (Settings, Friends, Sign in and out), `docs/tech-spec.md` (3.2, 5, 6), `docs/guides/deploy.md` (3), and the code map in `AGENTS.md`.
- **Database schema:** new tables `users`, `invites`, `email_codes`; `user_id` added with `DEFAULT 'owner'` across domain tables and `sessions`; composite primary keys `(user_id, id)` on `settings` and `diary` and `(user_id, collection, id)` on `leftovers` (`platform/drizzle/0021_*.sql`).
- **Backup file:** JSON format stays unchanged (`schemaVersion: 2`); each user exports, imports, and erases only their own records without affecting other users.
- **Agent access over MCP:** remains owner-only (`user_id = 'owner'`).
