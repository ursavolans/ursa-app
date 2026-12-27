# Design

## Context

Until now a script moved the panel by a transform in every frame, and the summary, the light, the strip of days and the bent edge of the glass followed by custom properties. The feeling of a native list comes from the browser and cannot be written again in a script: its throw, its bounce and its even frames.

## Goals / Non-Goals

**Goals:** the movement of the list in Menu for the three panels; the approved look at rest and on the way, unchanged.

**Non-Goals:** the sheets keep their spring. No library.

## Decisions

- **The panel lies in a scroll area with two mandatory snap points** (`pull-track`). Scrolled to its end the panel stands closed, at its start the summary is open. The screen needs no script to open closed: without the measured way the area has nothing to scroll.
- **What stands still lies in the same scroll area and sticks to the screen** (`pull-clip` > `pull-still`): the header, the light, the veil and the summary. Outside of it they would have to follow the bounce by a script and be late. `pull-clip` begins far above the area, so there is room to stand still while the browser moves everything down.
- **The header is inside as well.** Outside, it lay over a panel that rises past its place, text over text.
- **What fades or moves on the way follows a scroll timeline**, named on the scroll area and visible to the layers of the sky through `timeline-scope`. The keyframes hold only the open end; the closed end is the rule of the element.
- **The script stays for browsers without scroll timelines and for Reduce Motion**, which takes all CSS animations away: it writes the progress, and the rules of the elements hold the formula.
- **The list of an open panel has its overflow hidden**, so that the finger moves the panel first. It changes only between two gestures.
- **The part of the panel under the bottom bar is its lower border**, so that the gradients and engraved lines, which are painted by its height, keep their approved place.

## Risks / Trade-offs

- [The handle cannot be dragged with a mouse] → a click and the wheel open it; the application is used on a phone.
- [Playwright has no native touch in WebKit] → the screen tests hold the panel by its scroll place and check who gets a pull; the feeling is tried by the owner on a phone before the merge.
- [The shadow of the panel now falls on the activity hairline of Spheres] → at most 0.4 % of the pixels differ slightly from the version before.
