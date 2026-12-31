## ADDED Requirements

### Requirement: Agents read the shopping lists
Every connected agent SHALL be able to read `Buy now` by section, the bought items and `Wishlist` by category, grouped and ordered as on the screen. Deleted items are left out and a photo is only named as present. Source: `docs/tech-spec.md`, 6.2.

#### Scenario: Reading both lists
- **GIVEN** pears in the section `Produce`, bought milk and a lamp in the wishlist under `Home`
- **WHEN** an agent reads the shopping lists
- **THEN** it gets the pears under `Produce`, the milk as bought and the lamp under `home`

#### Scenario: Read-only connection
- **WHEN** an agent with read-only access asks for the list of tools
- **THEN** the tool that reads the shopping lists is in it

## MODIFIED Requirements

### Requirement: Agents only add these entries
Agents SHALL NOT change or remove shopping items, subscriptions and ideas, and SHALL NOT read subscriptions and ideas; the answer to an adding call holds only what it added. A read-only connection does not have the adding tools. Source: `docs/tech-spec.md`, 6.3.

#### Scenario: Read-only connection
- **WHEN** an agent with read-only access asks for the list of tools
- **THEN** none of the adding tools is in it
