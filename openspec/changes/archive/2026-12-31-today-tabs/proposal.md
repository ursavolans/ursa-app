# Tabs of Today and a menu of groupings

## Why

The division of the day into all, tasks, habits and notes was hidden behind the last icon of the grouping row, took two taps and was absent in Timeline. On 31 December 2026 the owner chose from mockups on the running interface: "I like A, but with the names of the modes in the drop-down list, not only icons", then "let's take A3" (translated). Issue #840.

## What Changes

- Four words under the panel handle, `All`, `Tasks`, `Habits`, `Notes`, choose what the list shows, in every grouping.
- The five groupings move to a menu with icons and names, opened beside the first heading of the list.
- The tab `Habits` ends with the way to All habits and a new habit, and a day without rows speaks about the chosen tab.

## Out of scope

The groupings themselves, their order and what they keep for the day; the block of renewals.

## Impact

- docs/design-spec.md 2.4, 3.1; docs/design-reference.md Large screens, Today; docs/design-system.md; AGENTS.md code map
- Database, backup file and MCP: no change
