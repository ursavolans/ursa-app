# Quick entry where the owner is

## Why

#706. A task for the shown day takes five taps, because Quick add saves tasks to Inbox only (docs/design-spec.md §2.2). The Inbox icon stands in the top right corner of Today, out of reach of the thumb, and the Idea catcher shows no way to write an idea.

## What Changes

- Quick add names four places in one row: `Today`, `Inbox`, `Note`, `Idea`. A tap saves at once. The main place depends on the screen. When a later day is shown on Today, the first place is that day.
- Today gets the line `From Inbox ›` at the end of the list; the Inbox icon leaves the header.
- The Idea catcher gets `+ Idea` beside its first heading. It opens Quick add.
- Out of scope: the Inbox sheet itself, the Share sheet of the phone (#625), the task sheet and `+ Add task` of a project.

## Capabilities

### New Capabilities

- `quick-add` covers where the text of Quick add is saved and which place is the main one.

### Modified Capabilities

- `ideas`: an idea is saved with `Idea` of Quick add, and the list has its own way in.
- `today`: Inbox is opened from the end of the list.

## Impact

Update docs/design-reference.md (owner decisions, Today, Inbox, Quick add, Idea catcher), docs/design-spec.md (§2, §2.1, §2.2, §3.1, §6.3) and docs/product-spec.md (Quick add). No change of the database schema, the backup file or agent access over MCP.
