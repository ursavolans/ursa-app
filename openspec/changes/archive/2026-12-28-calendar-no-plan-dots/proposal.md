# Proposal

## Why

The month calendar draws a plan dot under a day that has plans. The owner asked on 28 Dec 2026 to remove these dots: they do not carry a needed function. Issue: #756.

## What Changes

- A day in the month calendar has no plan dot (`docs/design-spec.md` 3.3, `docs/design-reference.md` Calendar).
- The day strip on Today keeps its plan dots.

**Out of scope:** the plan dots of the day strip, the week cards of the Calendar, photos of the day.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `calendar`: a day of the month has no plan dot.

## Impact

- **Documents:** `docs/design-spec.md` 3.3, `docs/design-reference.md` Calendar, code map.
- **Database schema, backup file, agent access over MCP:** not touched.
