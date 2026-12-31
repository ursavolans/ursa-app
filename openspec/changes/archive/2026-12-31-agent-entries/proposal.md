# Agents add shopping items, wishes, subscriptions and ideas

## Why

The product spec expects agents to help populate subscriptions and shopping lists (`docs/product-spec.md`, 2, AI-assisted data entry via MCP). Today an agent can add only tasks. The owner asked on 31 December 2026 for adding to the lists, the wishlist, the subscriptions and the Idea catcher over MCP (#825).

## What Changes

- Four tools for connections with write access: `add_shopping_items`, `add_wishlist_items`, `add_subscription`, `add_idea`.
- The consent page and the sheet of an agent name the new abilities. Their wording is (proposed).

## Out of scope

- Reading, changing, checking off or removing these entries over MCP. Whatever an agent reads reaches its provider, so reading needs its own decision.
- Photos of shopping items.

## Impact

- docs/tech-spec.md 6.2 and 6.3
- docs/design-reference.md, Agents and Access of an agent (texts only)
- Agent access over MCP changes: a connection that already has write access gets the new tools without a new consent
- No change of the database schema or of the backup file
