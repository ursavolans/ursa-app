# subscriptions Specification

## Purpose

Compact monitor for recurring digital services and trials with per-currency monthly averages, renewal sorting, and gentle Today reminders.

## ADDED Requirements

### Requirement: Subscriptions displays per-currency monthly average and nearest renewals
The Subscriptions screen SHALL show normalized monthly average spend separately for each currency across active subscriptions and SHALL list active and trial subscriptions sorted by nearest renewal date first, with paused subscriptions folded below. Source: `docs/product-spec.md` 3.1, `docs/design-spec.md` 6.2.

#### Scenario: Multiple currencies and cycles
- **GIVEN** an active monthly subscription of `€10`, an active yearly subscription of `€120`, an active monthly subscription of `$20`, and a paused subscription of `€15`
- **WHEN** Subscriptions is opened
- **THEN** the monthly summary shows `€20` and `$20` separately, excluding the paused subscription, and rows are sorted by nearest renewal date

### Requirement: Active trials are highlighted clearly
Subscriptions with status `Trial` SHALL display a distinct `Trial` badge and renewal countdown so free trials stand out before converting. Source: `docs/design-spec.md` 6.2.

#### Scenario: Trial badge
- **GIVEN** a subscription with status `Trial` ending in 2 days
- **WHEN** Subscriptions is opened
- **THEN** the row displays a `Trial` badge and `Ends in 2 days`

### Requirement: Subscriptions can be created, edited, renewed, and deleted with Undo
Tapping `+ Subscription` or a subscription row SHALL open its sheet to edit name, price, currency, billing cycle, next renewal date, status, reminder lead days, payment method, link, and note. `Mark renewed` SHALL advance the next renewal date by one billing cycle with `Undo`, and `Delete subscription` SHALL remove it with `Undo`. Source: `docs/design-spec.md` 6.2.

#### Scenario: Marking a monthly subscription renewed
- **GIVEN** an active monthly subscription renewing on `2026-01-31`
- **WHEN** `Mark renewed` is tapped in its sheet
- **THEN** its next renewal date becomes `2026-02-28` and an `Undo` toast restores `2026-01-31` when tapped
