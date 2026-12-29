## ADDED Requirements

### Requirement: Upcoming subscription renewals surface gently on Today
Today SHALL display a quiet reminder row for any active or trial subscription whose renewal date falls within its configured reminder lead days (default 3 days) from the shown day, or is overdue on today (with days starting at 04:00 in Finland). Tapping the row SHALL open the subscription sheet. Source: `docs/product-spec.md` 3.1, `docs/design-spec.md` 6.2.

#### Scenario: Renewal within reminder window
- **GIVEN** an active subscription `Cloud storage` renewing 2 days after today with a 3-day reminder window
- **WHEN** Today is opened
- **THEN** a quiet reminder row for `Cloud storage` appears and tapping it opens the subscription edit sheet

#### Scenario: Renewal outside reminder window or paused
- **GIVEN** an active subscription renewing 10 days after today with a 3-day reminder window and a paused subscription renewing tomorrow
- **WHEN** Today is opened
- **THEN** neither subscription appears on Today
