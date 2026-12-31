# Agents read the shopping list and the wishlist

## Why

Since #825 an agent adds to the shopping lists without seeing them, so it cannot tell that an item is already there. The owner decided on 31 December 2026 to open the shopping list and the wishlist for reading and to keep subscriptions and ideas closed (#827).

## What Changes

- A tool `get_shopping_lists` for read-only and for write connections.
- The consent page and the sheet of an agent name it. Their wording is (proposed).

## Out of scope

- Reading subscriptions and ideas.
- Changing, checking off or removing entries over MCP.
- Photos: only their presence is named.

## Impact

- docs/tech-spec.md 6.2 and 6.3
- docs/design-reference.md, Agents and Access of an agent (texts only)
- Agent access over MCP changes: agents that are already connected, read-only ones included, get the tool without a new consent
- No change of the database schema or of the backup file
