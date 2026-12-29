# Design

## Context

The feed of the months keeps placeholders of the same height for months out of view. See proposal.md.

## Goals / Non-Goals

**Goals:** any month of the near years reachable by scrolling; the place of a year visible at a glance.

**Non-Goals:** an endless feed; a picker of the year.

## Decisions

- **A fixed range instead of an endless feed.** Adding months above while the finger scrolls moves the scroll position, and iOS then stops the momentum. Sixty placeholders are cheap: only the days near the screen are drawn.
- **Squares come from the proportion of the cell, not from a row height,** so a placeholder and a drawn month stay equally high on every phone width.
- **The number of the year belongs to the block of January.** The scroll position of a month then includes it, and names of months keep their year for the middle of a year.
- **Days are drawn two screens ahead both ways,** so that a quick flick does not run into empty months.
- **One view of the photo for both places.** The summary and the calendar open the same component, so replacing and removing work alike.
- **The movement is a transition between two places, not a keyframe animation.** It is measured from the small photo at the start and again on the way back, and turns around from halfway.

## Risks / Trade-offs

- [A square shows less of a portrait photo than the former card] → chosen by the owner; the preview shows the photo larger.
