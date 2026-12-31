# One row for the goals of a year

## Why

Every goal is a row of the year board, so ten goals fill the first screen of a phone and push the projects below it. On 31 December 2026 the owner asked for another place for goals "without harm to how projects look" and chose from three mocked variants: "Let's take the first variant, and show goals at random (those not reached yet)" (translated). The same day, after a tab in the bottom bar was considered: "Let's move the goals under the projects that are in focus" (translated). Issue #816.

## What Changes

- The section `Goals` of a year board becomes one row of a constant height under `In focus` that names the open goals in a random order.
- The goals of a year get a screen of their own, opened by that row, with the open and the closed ones and `+ New goal`.

## Out of scope

A tab `Goals` in the bottom bar, reordering goals, wraps of a month and a year, `→ Goal` from the Idea catcher.

## Impact

- docs/design-spec.md 4.1; docs/design-reference.md Projects, Screen of the goals; AGENTS.md code map
- Database, backup file and MCP: no change
