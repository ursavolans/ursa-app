# Design

## Context

`platform/src/lib/day-plan.ts` computes the set of days with a plan dot for `DayStrip` via `usePlanDays(today)`. Previously, `planDays` included past days and today for done tasks (and any day with open tasks), while `DayStrip` only suppressed today.

## Goals / Non-Goals

**Goals:** limit plan dots strictly to future days (`date > today`, Finland day starting at 04:00) that have open, non-deleted, non-repeating tasks outside inactive projects.

**Non-Goals:** changing dot geometry, tokens, or CSS; changing Calendar month cells or Week overview.

## Decisions

- **Filter at the source (`planDays`):** skip any task whose `date <= today` and require `status === "open"`. Past days and today are excluded uniformly regardless of task status.
- **Guard in `DayStrip`:** pass `planned={day > today && planned.has(day)}` to `StripDay` so the component mirrors the future-only invariant.
- **No styling changes:** `[data-slot="days"] .day.planned b::after` and existing `--strip-dot*` tokens stay untouched in both Frosted Light and Celestial Atlas.

## Risks / Trade-offs

- [Past days with completed work look the same as empty past days in the strip] → intended by the owner's decision of 2 January 2027.
