## ADDED Requirements

### Requirement: The icon stands over a project photo
On project cards and on the cover of the project screen, the project's icon SHALL appear over a photo cover in the same position as on a built-in drawing, without a circle or darkened corner. Its ink and halo SHALL adapt to the brightness and contrast of the cropped corner under the icon. Source: `docs/design-reference.md`, Projects and Project screen.

#### Scenario: Light and dark photo corners
- **GIVEN** two projects with photo covers, one with a white top-left corner and one with a dark top-left corner
- **WHEN** the Projects board and each project screen are opened
- **THEN** both show their icon over the photo, using dark ink on the white corner and the theme's plate ink on the dark corner

#### Scenario: Busy photo corner
- **GIVEN** a project with a high-contrast black-and-white photo
- **WHEN** the Projects board is opened
- **THEN** the icon is shown with the denser halo state

### Requirement: Project card names wrap to two lines with even rows
On the Projects board, the title on a project card SHALL wrap up to two lines before truncating, and cards in the same grid row SHALL have the same height. Source: `docs/design-reference.md`, Projects.

#### Scenario: Long title beside short title
- **GIVEN** a short-named project and a long-named project in the same row of `In progress`
- **WHEN** the Projects board is opened
- **THEN** the long name wraps to two lines and both cards have the same height

### Requirement: The cover drawing is selectable in project forms
`Project settings` and `New project` SHALL offer a `Cover` row with `Photo` and the four built-in drawings of the theme. A chosen drawing SHALL keep its number across theme changes, and a new project SHALL default to a drawing unused by other projects of its year when one is available. Source: `docs/design-reference.md`, New project and Project settings.

#### Scenario: Picking a built-in drawing
- **GIVEN** `Project settings` is open on a project with a photo or another drawing
- **WHEN** one of the four built-in drawings is tapped and saved
- **THEN** the project uses that drawing on the board and project screen in both themes

#### Scenario: Unused drawing for a new project
- **GIVEN** a year with three projects using drawings 1, 2 and 3
- **WHEN** `New project` is opened for that year
- **THEN** drawing 4 is preselected
