## ADDED Requirements

### Requirement: Agents add to the shopping lists
An agent with write access SHALL be able to add several items at once to the end of `Buy now`, with an optional section, link and note, and to `Wishlist`, with an optional category, link and note. A call adds all of its items or none. Source: `docs/tech-spec.md`, 6.2.

#### Scenario: A shopping list
- **WHEN** an agent adds two items with one section to the shopping list
- **THEN** both stand in `Buy now` under that section in the given order, after the items that were there

#### Scenario: A wish
- **WHEN** an agent adds a wish with the category `home`
- **THEN** it stands in `Wishlist` under `Home`

#### Scenario: A wrong link
- **WHEN** one item of a call has a link that the form would not accept
- **THEN** the call is refused with an explanation and no item is added

### Requirement: Agents add a subscription
An agent with write access SHALL be able to add a subscription under the limits of its form. Price, currency, cycle and next renewal are required; status and reminder have the defaults of the form. Source: `docs/tech-spec.md`, 6.2.

#### Scenario: Adding
- **WHEN** an agent adds a yearly subscription with a price, a currency and a next renewal
- **THEN** it is active, and its reminder comes 3 days before the renewal

#### Scenario: Something is missing
- **WHEN** an agent names no next renewal
- **THEN** the call is refused and nothing is added

### Requirement: Agents add an idea
An agent with write access SHALL be able to save an idea to the Idea catcher under the current day. Source: `docs/tech-spec.md`, 6.2.

#### Scenario: Adding at night
- **GIVEN** it is 03:00 on 15 March in Finland, and a new day starts at 04:00
- **WHEN** an agent adds an idea
- **THEN** the idea stands under 14 March

### Requirement: Agents only add these entries
Agents SHALL NOT read, change or remove shopping items, subscriptions and ideas; the answer to an adding call holds only what it added. A read-only connection does not have the adding tools. Source: `docs/tech-spec.md`, 6.3.

#### Scenario: Read-only connection
- **WHEN** an agent with read-only access asks for the list of tools
- **THEN** none of the adding tools is in it
