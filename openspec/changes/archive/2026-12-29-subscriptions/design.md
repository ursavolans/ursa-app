# Design

## Context

`Subscriptions` completes the `Money & Stuff` group in Menu alongside `Shopping`. It reuses the shared secondary glass panel (`[data-sec-page="subscriptions"]`, `<SecondarySky />`, `<SecondaryScroll>`, `<ListGate>`), shared form sheet primitives, and surfaces quietly on Today only when a renewal or trial end is approaching.

## Goals / Non-Goals

**Goals:**
- Immediate clarity on recurring spend (monthly average per currency, no flaky exchange-rate assumptions) and what renews next.
- High-visibility `Trial` badges and gentle Today reminders (default 3 days ahead, configurable per service) so trials never silently convert.
- Fast one-tap `Mark renewed` to roll `nextRenewal` forward by one cycle without manual date editing.

**Non-Goals:**
- No automatic billing history ledger or payment processing.
- No currency exchange rates or external network fetches.
- No Today clutter when no subscription is due.

## Decisions

- **Dedicated `subscriptions` table** with standard `record` metadata, `name`, `amount`, `currency`, `cycle` (`monthly | yearly | weekly`), `next_renewal` (`YYYY-MM-DD`), `status` (`active | trial | paused`), `remind_days` (default `3`, `0..30`), `payment_method`, `url`, and `note`.
- **Per-currency monthly average (`lib/subscriptions.ts`):** only `active` subscriptions count toward normalized monthly spend (`monthly = amount`, `yearly = amount / 12`, `weekly = amount * 52 / 12`), grouped by uppercase currency code and displayed together without exchange-rate conversion. Trials and paused counts appear in the summary caption.
- **Calendar-accurate renewal advancement:** `advanceRenewalDate` adds 1 month / 1 year clamping day-of-month to the target month length (e.g. Jan 31 → Feb 28), or +7 days for weekly; marking a `trial` as renewed promotes it to `active` and advances the date, with `Undo`.
- **Gentle Today reminder (`components/subscriptions/due-subscriptions.tsx`):** rendered on Today when `activeFilter === "all"` and `mode !== "timeline"` only if at least one active/trial subscription with `remindDays > 0` is within `[0, remindDays]` days of the viewed day (or overdue on today itself). Tapping opens the subscription sheet directly over Today.

## Risks / Trade-offs

- [Multi-currency subscriptions] → showing separate per-currency totals (`€24.50 · $20 / mo`) stays honest and works completely offline.
- [Menu grows to 6 tiles] → three balanced 2-column rows; `Money & Stuff` disappears from `Coming soon` leaving 4 planned items across `Mind & Time` and `Care & Calm`.
