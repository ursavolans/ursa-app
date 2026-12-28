# Design

## Context

The month calendar draws each day in `DayCircle`, with a plan dot under the circle when `usePlanDays` marks the day. The day strip on Today has its own day and its own dots. See proposal.md.

## Goals / Non-Goals

**Goals:** the month shows the circle of a day with no mark under it.

**Non-Goals:** the plan dots of the day strip stay; the week pitch of the month stays.

## Decisions

- **The month stops reading plan days.** `calendar.tsx` no longer calls `usePlanDays`. The strip still does, so `lib/day-plan.ts` stays.
- **The cell keeps its height.** Removing the unused space would change the approved week pitch. The circle stays centred in the same cell.

## Risks / Trade-offs

- [A day with plans looks the same as a day without] → accepted: the owner asked to drop the dots.
