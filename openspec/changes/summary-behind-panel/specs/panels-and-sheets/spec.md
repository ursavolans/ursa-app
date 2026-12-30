# panels-and-sheets Specification

## ADDED Requirements

### Requirement: The summary stands behind the closed panel
Under docs/design-spec.md §3.5, the summaries of Today, Projects and Spheres SHALL stay behind the closed panel at full opacity. Opening the panel SHALL reveal the summary without fading it in from transparency. Source: `docs/design-spec.md` 3.5.

#### Scenario: Closed panel
- **WHEN** Today, Projects or Spheres opens with the summary closed
- **THEN** the summary is already behind the panel, and it is not transparent

#### Scenario: Opening the panel
- **WHEN** the handle is tapped
- **THEN** the panel moves and the summary stays fully opaque
