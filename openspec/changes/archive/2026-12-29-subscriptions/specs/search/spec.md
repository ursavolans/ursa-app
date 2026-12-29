## ADDED Requirements

### Requirement: Subscriptions are searched too
The search SHALL find subscriptions by name, currency, payment method, and note in a `Subscriptions` section and SHALL open a found subscription in its sheet over the results. Paused subscriptions SHALL stand after active and trial ones. Source: `docs/design-spec.md` 2.

#### Scenario: A subscription
- **GIVEN** a subscription `Cloud backup` with payment method `Nordea Visa`
- **WHEN** `nordea backup` is searched for and the result is tapped
- **THEN** the subscription sheet opens over the results
