# spheres Specification

## Purpose

Spheres lets the owner compare activity across life areas and record a reflection for a selected period.

## Requirements

### Requirement: Compact summary
Under docs/design-spec.md §5.1 Compact Stars in Frosted Light, the summary SHALL open beside the selected details within a single open panel position and leave the list usable.

#### Scenario: Open and close
- **WHEN** the owner taps or pulls the closed handle
- **THEN** the compact map and details appear above visible list rows and tapping the handle closes the summary

#### Scenario: Expand and return
- **WHEN** the owner taps map space away from stars or uses the map control
- **THEN** compact details and the expanded map with names and counts alternate without moving the panel or changing selection or period

### Requirement: Star selection
Under docs/design-spec.md §5.1 Compact Stars in Frosted Light, the map SHALL initially select the most active sphere in list order and show one persistent icon at the selected point.

#### Scenario: Overlapping targets
- **WHEN** a tap falls within several star targets in either view
- **THEN** the nearest centre wins, the previous icon becomes a star and the selected icon stays in the same view until selection changes

#### Scenario: Expanded label
- **WHEN** the owner activates an expanded name or count
- **THEN** compact details open for that sphere

### Requirement: Activity scale
Under docs/design-spec.md §5.1, the summary SHALL count each active day once per sphere against elapsed days in a current period and all days in a completed period, keeping directions fixed.

#### Scenario: Current week
- **WHEN** it is Tuesday after the 04:00 Finland day boundary and several events qualify on Monday and one on Tuesday
- **THEN** the sphere shows two of two and reaches the same boundary as a completed seven-of-seven week

#### Scenario: Quiet period
- **WHEN** a completed period with no activity is initially displayed
- **THEN** the first sphere is selected, the outline is absent and the zero count, selector and reflection actions remain available

### Requirement: Period navigation
Under docs/design-spec.md §5.1 Compact Stars in Frosted Light, changing period SHALL preserve view and selection while updating points, counts, dates, notes and feelings.

#### Scenario: Read dates
- **WHEN** the owner drags over week marks or opens View dates for a month
- **THEN** week marks remain passive and the month shows a read-only seven-column calendar of active dates

#### Scenario: Change period in expanded view
- **WHEN** the owner moves to another period and returns to compact details
- **THEN** the same sphere stays selected throughout and only the new period's data appears

### Requirement: Period reflections
Under docs/design-spec.md §5.1 Compact Stars in Frosted Light, the owner SHALL edit a note and an optional feeling independently per sphere and period without altering activity.

#### Scenario: Save and cancel
- **WHEN** the owner saves a note and later cancels an edit in Notes
- **THEN** the saved note remains available in the same details

#### Scenario: Rate and clear
- **WHEN** the owner picks a score including zero and later picks that score again
- **THEN** the first tap saves and closes the scale and the second clears the rating, leaving the note intact

### Requirement: Ripple source
Under docs/design-reference.md Compact Stars and the 28 December 2026 owner decision, Frosted Light SHALL show at most one tap ripple, replacing the previous ripple on a new tap.

#### Scenario: Local wave
- **WHEN** the owner taps off centre within a star target, including the selected icon
- **THEN** one soft ripple follows that star centre

#### Scenario: Constellation wave
- **WHEN** the owner taps inside or on the pearl outline outside star targets
- **THEN** a single broad ripple stays concentric with the activity boundary throughout the view change

#### Scenario: Other actions
- **WHEN** the owner opens the summary, taps outside the shape away from stars, uses the map control, activates a label, changes period or rates a sphere
- **THEN** no ripple starts

### Requirement: Accessible operation
Under docs/design-spec.md §5.1 and docs/design-reference.md Compact Stars, Frosted Light SHALL expose star names, activity and selection and provide an explicit map toggle with its current state.

#### Scenario: Reduced motion and keyboard
- **WHEN** the owner operates the summary by keyboard with reduced motion enabled
- **THEN** only visible controls receive focus and the final data, icon and view appear immediately with both resting rings and no animated effects
