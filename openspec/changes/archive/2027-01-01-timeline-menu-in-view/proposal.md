# The menu of groupings stays in view in Timeline

## Why

In Timeline of today the button of the menu stood on the `Now` line and left the screen with it. On 1 January 2027 the owner asked "so where is the switch of modes?" and accepted the proposal to fix it under the tabs (translated). Issue #845.

## What Changes

- In Timeline the button stands at the top right of the list, under the tabs, at every place of the list and on every day.
- The rows of the thread dissolve before it. The `Now` line has no button.

## Out of scope

The other groupings, where the button stands beside the first heading and scrolls with it.

## Impact

- docs/design-spec.md 3.1; docs/design-reference.md, Today
- Database, backup file and MCP: no change
