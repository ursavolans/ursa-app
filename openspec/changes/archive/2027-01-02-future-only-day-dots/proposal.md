# Future-only plan dots in the Today day strip

## Why

The Today day strip showed plan dots under past days that had completed (or open) tasks. On 2 January 2027 the owner decided to remove dots on past days and keep them only on future days that have tasks, because in the past they lose their informative function. Issue #896.

## What Changes

- The day strip on Today shows a plan dot only on future days (`date > today`, where a new day starts at 04:00 in Finland) that have at least one open, non-deleted, non-repeating task outside inactive projects (`docs/design-spec.md` 3.3, `docs/design-reference.md` Today).
- Past days and today never show a plan dot in the day strip.

## Out of scope

- The month view of the Calendar (already shows no plan dots, #756).
- The visual styling, size, and tokens of the plan dot itself.
- Repeating task exclusion rules (owner decision of 2026-12-02), habits, notes, and photos of the day.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `today`: day strip plan dots appear only on future days with open tasks.

## Impact

- **Documents:** `docs/design-spec.md` 3.3, `docs/design-reference.md` Today (and Decisions table), `AGENTS.md` code map.
- **Database schema, backup file (download and upload), agent access over MCP:** not touched.
