# Open the constellation expanded, with no sphere selected

## Why

The owner decided on 30 December 2026 that the Spheres constellation opens expanded, with no sphere selected. It compresses only when a sphere is tapped, and a tap in the centre returns to stars without sphere icons. Both themes.

## What Changes

- The summary opens on the expanded map of stars, with no selected sphere and no details.
- A tap on a star or an expanded label selects that sphere, compresses the map and shows its details.
- A tap in the centre, or on empty map space, clears the selection, expands the map and shows stars without sphere icons.
- Closing the summary restores this default.

## Out of scope

The sphere screen, the list, period navigation, notes, feelings and the look of the stars stay as they are.

## Impact

- docs/design-spec.md §5.1 Compact Stars
- docs/design-reference.md Compact Stars
- No database, backup or MCP change.
