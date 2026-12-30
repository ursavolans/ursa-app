# Keep the pull-down summaries behind the panel

## Why

The owner asked on 30 December 2026 that the dashboards already stand behind the curtains, and not appear from transparency when the panel opens.

## What Changes

- The summaries of Today, Projects and Spheres stay visible behind the closed panel.
- Opening the panel reveals the summary; it does not fade in from opacity 0.
- `Summary behind glass` in Settings stays, and its default is on.

## Out of scope

The movement of the panel, the veil, Compact Stars, and Celestial Atlas paper stay as they are.

## Impact

- docs/design-spec.md §3.5 and §6.4
- docs/design-reference.md Decisions, Motion and Settings
- No database, backup or MCP change.
