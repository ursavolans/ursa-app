# Design

## Context

The running clock includes every active stretch. A mark must survive a reload while the clock continues.

## Goals / Non-Goals

Preserve the clock, pause state, start day and focus. No background service or change to task overlap calculations.

## Decisions

Lock the timer by user, key and start time. Write its goal contribution and credited minutes together. Subtract the credited amount from subsequent live progress and from the rounded session at stop. Use the existing mark in sphere balance and day details, including manual time recorded in the same mark.

## Risks / Trade-offs

Concurrent devices can reach the same threshold. Only the transaction that credits it sends the notification. A sleeping client catches up on return. A stop before that transaction saves the full duration itself.
