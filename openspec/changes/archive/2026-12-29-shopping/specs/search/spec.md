## ADDED Requirements

### Requirement: Shopping items are searched too
The search SHALL find shopping items by their title, section, category, and note in a `Shopping` section and SHALL open a found item in its edit sheet over the results. Bought items SHALL stand after open and wishlist items. Source: `docs/design-spec.md` 2.

#### Scenario: A shopping item
- **GIVEN** a shopping item `Espresso beans` with note `medium roast`
- **WHEN** `roast espresso` is searched for and the result is tapped
- **THEN** the shopping item sheet opens over the results
