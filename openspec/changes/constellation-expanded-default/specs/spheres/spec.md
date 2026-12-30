# spheres Specification

## MODIFIED Requirements

### Requirement: Compact summary
Under docs/design-spec.md §5.1 Compact Stars, the summary SHALL open on the expanded constellation within a single open panel position and leave the list usable in both themes.

#### Scenario: Open and close
- **WHEN** the owner taps or pulls the closed handle
- **THEN** the expanded map of stars appears above visible list rows, with no sphere selected, and tapping the handle closes the summary

#### Scenario: Expand and return
- **WHEN** the owner taps a star, then taps the centre of the map
- **THEN** the first tap shows compact details for that sphere and the second tap expands the map of stars without a sphere icon

### Requirement: Star selection
Under docs/design-spec.md §5.1 Compact Stars, the map SHALL open with no sphere selected and SHALL show one icon only after a sphere is chosen.

#### Scenario: Overlapping targets
- **WHEN** a tap falls within several star targets in either view
- **THEN** the nearest centre wins, that sphere becomes the only selected icon and the map compresses to its details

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
- **THEN** no sphere is selected, the outline is absent and the expanded stars remain visible
