# Proposal

## Why

For #880, a daily time goal describes when the habit counts as done. Stopping at that point loses the rest of the session.

## What Changes

Credit the goal without stopping, save the remainder at manual stop and include timed habit marks in the day summary. Task timing, limit rules and the appearance of controls are out of scope.

## Capabilities

### Modified Capabilities

- today — habit timing and day totals.

## Impact

Update docs/design-spec.md §3.2 and docs/tech-spec.md §§3.2 and 4. Add a credited amount to active timers. Existing marks remain the only habit history in backup download/upload and MCP. No format or access change.
