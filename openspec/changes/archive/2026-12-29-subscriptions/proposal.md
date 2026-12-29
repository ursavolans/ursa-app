# Proposal

## Why

Recurring digital services and free trials are easy to forget until an unwanted charge appears. Tracking them in a compact Menu module surfaces renewals gently on Today without cluttering daily tasks. Issue: #477.

## What Changes

- Menu promotes `Subscriptions` from `Coming soon` to a live tile opening `/subscriptions` on the shared secondary glass panel; the now-empty `Money & Stuff` planned group disappears from `Coming soon` (owner, 2026-12-29).
- `/subscriptions` shows a top monthly average summary computed separately per currency without exchange rates (owner, 2026-12-29), a list of active and trial services sorted by nearest renewal date with clear `Trial` badges, and a folded `Paused` section at the bottom.
- Subscription create/edit sheet captures name, price, currency, billing cycle (`Monthly`, `Yearly`, `Weekly`), next renewal date, status (`Active`, `Trial`, `Paused`), configurable Today reminder lead days (default `3`, `0` = off; owner, 2026-12-29), payment method note, optional manage link, and note; edit mode includes one-tap `Mark renewed` (advancing `nextRenewal` by one cycle with `Undo`) and `Delete subscription` with `Undo`.
- Gentle pre-renewal reminders surface on Today when a renewal or trial end falls within its configured reminder window (default 3 days) or is overdue on today, opening the subscription sheet on tap.
- Global Search and JSON backups (`Download backup` / `Upload from file`) include subscriptions.

**Out of scope:** Automatic bank/email ingestion, currency conversion APIs, and MCP tools for subscriptions (schema is MCP-ready; tools follow separately).

## Capabilities

### New Capabilities

- `subscriptions`: recurring service and trial monitor with per-currency monthly averages, nearest-renewal sorting, and one-tap renewal advancement.

### Modified Capabilities

- `menu`: `Subscriptions` moves from `Coming soon` to a live tile opening `/subscriptions`.
- `today`: gentle pre-renewal reminders for active and trial subscriptions surface on Today within their reminder window.
- `search`: subscriptions are searched and open in their sheet over results.
- `backups`: the backup file carries subscriptions and restores them safely on upload.

## Impact

- **Documents:** `docs/product-spec.md` (3.1, 3.2, 4), `docs/design-spec.md` (6.2), `docs/design-reference.md` (Subscriptions, Menu, Search, Today, Data and backups), `docs/tech-spec.md` (3.2, 5), and the code map in `AGENTS.md`.
- **Database schema:** new table `subscriptions` (`platform/drizzle/0020_*.sql`).
- **Backup file:** new `subscriptions` list in JSON export/import and erase; older backup files stay valid.
- **Agent access over MCP:** schema is MCP-friendly; MCP tools are deferred to a follow-up.
