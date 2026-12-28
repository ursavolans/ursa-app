# Compact Stars in Frosted Light

## Why

#754 implements Compact Stars in docs/design-reference.md (Spheres) and docs/design-spec.md §5.1. The owner wants to inspect activity while keeping the list within reach and to enlarge the constellation without moving the panel again.

## What Changes

- Replace the Frosted Light hairline and full-height summary with a compact map beside period details. Expand the map within the same bounds.
- Preserve the selected sphere as a pictogram. Route taps to one soft ripple anchored to the star or the activity circle.
- Show real activity, dates, period notes and optional ratings. Support reduced motion and keyboard operation.
- Exclude list content and row styling, the sphere page, Celestial Atlas, other dashboards and activity scoring.

## Capabilities

### New Capabilities

- `spheres` covers period activity, constellation interactions and reflection controls in the Spheres summary.

### Modified Capabilities

None.

## Impact

Update docs/design-reference.md (Spheres, Compact Stars, motion and owner decisions) and docs/design-spec.md (§5.1, Compact Stars in Frosted Light). Keep §3.5 panel behavior. Update docs/design-system.md token guidance if shared conventions change. Touch the Spheres route, summary, panel measurement, chart geometry, styles and tests. No database schema, backup download or upload, MCP access or API changes.
