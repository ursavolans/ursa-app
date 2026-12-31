# panels-and-sheets Specification

## Purpose

How the summary panels of Today, Projects and Spheres, the bottom sheets and the menu of a sphere move and answer the finger.

## Requirements

### Requirement: One movement
The bottom sheets and the menu of a sphere SHALL open and close with the same movement, which starts without a jump and, after a tap or a slow pull, stands still at its end. Source: `docs/design-reference.md`, Motion.

#### Scenario: Ways of different length
- **WHEN** a short and a tall sheet open after a tap
- **THEN** both start from rest and look finished after the same time

#### Scenario: Reduce Motion
- **GIVEN** Reduce Motion is on
- **WHEN** a sheet opens or closes
- **THEN** it changes at once and still follows the finger

### Requirement: The movement goes on with the speed of the finger
A sheet that is let go SHALL continue with the speed of the finger. A flick decides the direction, otherwise the place does. Source: `docs/design-reference.md`, Motion.

#### Scenario: A flick
- **WHEN** the handle of a sheet is pulled down fast and let go after a short way
- **THEN** the sheet goes on at the speed of the finger and closes

#### Scenario: A flick ends softly
- **WHEN** a sheet is flicked back to its place
- **THEN** it slows down evenly, passes its place by no more than a hair, comes back once, and neither a gap nor a seam shows

#### Scenario: A pull that stopped
- **WHEN** the handle of a sheet is pulled down fast for a short way, held still and let go
- **THEN** the sheet returns to its place

#### Scenario: A flick back
- **GIVEN** a sheet pulled down far enough to close
- **WHEN** it is flicked up
- **THEN** it stays open

### Requirement: A sheet answers the finger at any moment
A sheet SHALL follow the finger from the place where it is, also while it comes in, and its backdrop SHALL lighten with its way. Source: `docs/design-reference.md`, Motion.

#### Scenario: Caught while it comes in
- **WHEN** the handle is pulled before the sheet has arrived
- **THEN** the sheet stops under the finger and, let go, continues to its place from there

#### Scenario: Pulled up
- **WHEN** an open sheet is pulled up
- **THEN** it rises by a few pixels without being stretched, and no gap opens under it

#### Scenario: Backdrop
- **WHEN** a sheet is pulled down and held
- **THEN** the backdrop is lighter than under the open sheet

### Requirement: The summary panel moves as a native list
The summary panels of Today, Projects and Spheres SHALL move by the native scrolling of the device and come to rest at one of two places, closed or open. Source: `docs/design-reference.md`, Motion.

#### Scenario: Let go on the way
- **WHEN** the panel is let go between its places without a throw
- **THEN** it takes the nearer place

#### Scenario: A tap on the handle
- **WHEN** the handle is tapped
- **THEN** the panel goes to its other place
- **AND** it gets there also when something else stops its scroll on the way

#### Scenario: Reduce Motion
- **GIVEN** Reduce Motion is on
- **WHEN** the handle is tapped
- **THEN** the panel changes at once, and the summary and its shading are shown as without Reduce Motion

### Requirement: A pull goes to the list or to the panel
The list of a closed panel SHALL scroll inside it and hand a pull at its top over to the panel. While the summary is open, a pull on the list SHALL move the panel. Source: `docs/design-spec.md`, 3.5 Pull-down dashboards and sheets.

#### Scenario: Open summary
- **GIVEN** a list that was scrolled before the summary was opened
- **WHEN** the summary is open
- **THEN** the list does not scroll, and it stands at the same place after the panel has closed

#### Scenario: Long summary
- **GIVEN** a summary longer than its room
- **WHEN** it is open
- **THEN** it scrolls by itself, and the handle stays above the bottom bar

### Requirement: Only the panel gives way past an end
While a summary panel is past one of its places, everything behind it SHALL stand still and no gap SHALL open. Source: `docs/design-reference.md`, Motion.

#### Scenario: Past the open place
- **WHEN** the panel of an open summary is pulled further down
- **THEN** the header, the landscape and the summary stand still, and the shading goes on down to the panel

#### Scenario: Past the closed place
- **WHEN** a closed panel rises above its place
- **THEN** it goes over the header, and it still reaches under the bottom bar

### Requirement: The summary stands behind the closed panel
Under docs/design-spec.md §3.5, the summaries of Today, Projects and Spheres SHALL stay behind the closed panel at full opacity. Opening the panel SHALL reveal the summary without fading it in from transparency. Source: `docs/design-spec.md` 3.5.

#### Scenario: Closed panel
- **WHEN** Today, Projects or Spheres opens with the summary closed
- **THEN** the summary is already behind the panel, and it is not transparent

#### Scenario: Opening the panel
- **WHEN** the handle is tapped
- **THEN** the panel moves and the summary stays fully opaque
