# agent-access Specification

## Purpose

What an agent connected over MCP can read and change in the tasks of the owner, and under which rules.

## Requirements

### Requirement: Agents read the time of a task
A task returned to an agent SHALL carry its time when it has one. Source: `docs/tech-spec.md`, MCP.

#### Scenario: Reading a day
- **GIVEN** a task at 14:30
- **WHEN** an agent calls `get_day` for its date
- **THEN** the task has the time `14:30` and the part `Day`

### Requirement: Agents set and clear the time
`add_task` and `move_task` SHALL accept an optional time under the rules of the task sheet: the time chooses the part, a part without a time clears it. Source: `docs/tech-spec.md`, MCP.

#### Scenario: Setting
- **WHEN** an agent with write access adds a task with a date and the time 14:30
- **THEN** the task stands in `Day` at 14:30

#### Scenario: Clearing by a part
- **GIVEN** a task at 14:30
- **WHEN** an agent moves it to the part `evening`
- **THEN** it stands in `Evening` without a time

#### Scenario: Moving to another day
- **GIVEN** a task at 14:30
- **WHEN** an agent moves it to another date and names neither a part nor a time
- **THEN** it keeps the time 14:30

#### Scenario: Contradiction
- **WHEN** an agent passes a time together with a part that does not contain it, or a time for a task that has no date
- **THEN** the call is refused with an explanation and nothing changes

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
Agents SHALL NOT change or remove shopping items, subscriptions and ideas, and SHALL NOT read subscriptions and ideas; the answer to an adding call holds only what it added. A read-only connection does not have the adding tools. Source: `docs/tech-spec.md`, 6.3.

#### Scenario: Read-only connection
- **WHEN** an agent with read-only access asks for the list of tools
- **THEN** none of the adding tools is in it

### Requirement: Agents read the shopping lists
Every connected agent SHALL be able to read `Buy now` by section, the bought items and `Wishlist` by category, grouped and ordered as on the screen. Deleted items are left out and a photo is only named as present. Source: `docs/tech-spec.md`, 6.2.

#### Scenario: Reading both lists
- **GIVEN** pears in the section `Produce`, bought milk and a lamp in the wishlist under `Home`
- **WHEN** an agent reads the shopping lists
- **THEN** it gets the pears under `Produce`, the milk as bought and the lamp under `home`

#### Scenario: Read-only connection
- **WHEN** an agent with read-only access asks for the list of tools
- **THEN** the tool that reads the shopping lists is in it
