# projects Specification

## Purpose

Projects shows what a person wants from a year and the projects that lead there, board by board.

## Requirements

### Requirement: A goal becomes a project and stays
`→ Project` SHALL open New project with the name, why, year and spheres of the goal and SHALL link the project after `Create`. The goal SHALL stay open. Source: `docs/design-spec.md` 4.1.

#### Scenario: Create
- **GIVEN** a goal with a why
- **WHEN** `→ Project` and then `Create` are tapped
- **THEN** the project has the name, the why as its vision and the year, and its screen leads back to the goal

#### Scenario: Cancel, then another goal
- **GIVEN** New project opened from one goal and cancelled
- **WHEN** `→ Project` is tapped in another goal
- **THEN** New project holds the text of the other goal, and neither goal has a new project

### Requirement: An existing project is linked to a goal
The goal sheet SHALL link and unlink projects that already exist without changing them. Source: `docs/design-spec.md` 4.1.

#### Scenario: Link existing
- **WHEN** a project is chosen under `Link existing` and the goal is saved
- **THEN** the row of the goal says `1 project`

### Requirement: Only the person closes a goal
A goal SHALL change its outcome only through `Reached`, `Continue into YYYY`, `Let go` or `Reopen`, each with `Undo`; the state of its projects SHALL NOT close it. Source: `docs/design-spec.md` 4.1.

#### Scenario: Reached and Undo
- **WHEN** `Reached` and then `Undo` are tapped
- **THEN** the goal is open again

#### Scenario: Continue into the next year
- **GIVEN** an open goal of this year
- **WHEN** `Continue into` the next year is tapped
- **THEN** this board says where it continued, and the next board shows it open with its projects

#### Scenario: A goal of a year ahead
- **WHEN** the year of the goal has not come yet
- **THEN** `Outcome` does not offer to continue it

### Requirement: A deleted goal can be brought back
`Delete goal` SHALL remove the goal only, never its projects, and SHALL offer `Undo`. Source: `docs/design-spec.md` 4.1.

#### Scenario: Delete and Undo
- **WHEN** a goal with a project is deleted and `Undo` is tapped
- **THEN** the goal is back with its project

### Requirement: A year board has one row for its goals
The board of a year SHALL show its goals as one row under `In focus` and above the other projects, of the same height for any number of goals. The row SHALL lead to the screen of the goals of that year. Source: `docs/design-spec.md` 4.1.

#### Scenario: Many goals
- **GIVEN** a year with twelve open goals
- **WHEN** its board is opened
- **THEN** the row is as tall as without goals

#### Scenario: Projects in focus
- **GIVEN** a year with projects in focus and in progress
- **THEN** the row stands between them

#### Scenario: No goals yet
- **GIVEN** the board of the coming year without goals
- **THEN** the row asks what the person wants from that year

#### Scenario: A past year without goals
- **WHEN** a past year has no goals
- **THEN** its board has no row for goals

### Requirement: The row names open goals at random
The row SHALL name the open goals of the year in a random order, drawn anew each time Projects is opened and constant while it stays open. Closed goals SHALL NOT be named. Without open goals the row SHALL say what became of the others. Source: `docs/design-spec.md` 4.1.

#### Scenario: Opened again
- **GIVEN** several open goals and a reached one
- **WHEN** Projects is opened several times
- **THEN** the order changes between openings, and the reached goal is never named

#### Scenario: Another year and back
- **WHEN** another year is chosen and then the first one again
- **THEN** the row reads as before

#### Scenario: Only closed goals
- **GIVEN** two reached goals and one let go
- **THEN** the row says `2 reached · 1 let go`

### Requirement: The goals of a year have their own screen
The screen SHALL list the open goals, each with its main sphere and the number of its projects, then the closed ones with their outcome, and SHALL offer `+ New goal` except in a past year. `Back` SHALL return to the board of the same year. Source: `docs/design-spec.md` 4.1.

#### Scenario: A new goal
- **GIVEN** the screen of the coming year without goals
- **WHEN** a goal with a name and a why is saved
- **THEN** it stands in the list with `No project yet`

#### Scenario: Back
- **GIVEN** the screen opened from the board of the coming year
- **WHEN** `Back` is tapped
- **THEN** the board shows the coming year

### Requirement: A stage is finished with one tap
The circle of a stage in the open list SHALL finish the stage with the date of today or open it again, SHALL save it at once and SHALL offer `Undo`. The rest of the row SHALL open the form of the stage. Source: `docs/design-reference.md`, Stages.

#### Scenario: Finish from the list
- **GIVEN** an open stage
- **WHEN** its circle is tapped
- **THEN** the stage is finished, also after the page is loaded again

#### Scenario: Undo of the current stage
- **GIVEN** a stage chosen as current
- **WHEN** its circle and then `Undo` are tapped
- **THEN** the stage is open and current again

#### Scenario: A finished stage
- **WHEN** the circle of a finished stage is tapped
- **THEN** the stage is open again

### Requirement: The stages of a project open in place
The project screen SHALL show its stages as one row with the number of finished ones and the current stage. The row SHALL only open and close the list in place, without a sheet, and SHALL hold no circle. Without stages `+ Add stages` SHALL stand in its place. Source: `docs/design-reference.md`, Stages.

#### Scenario: Open the list
- **GIVEN** a project with one open stage
- **WHEN** the row is tapped
- **THEN** the list with `+ New stage` opens under it and no sheet is shown

#### Scenario: The first stage
- **GIVEN** a project without stages
- **WHEN** a stage is saved through `+ Add stages`
- **THEN** the row says `Stages · 0 of 1` with the name of the stage

#### Scenario: The day of a finished stage
- **GIVEN** the form of a finished stage
- **WHEN** `Open in history ›` is tapped
- **THEN** the history shows the day it was finished, and the list stays open

### Requirement: The first open stage is current
The first open stage of a project SHALL be current unless another open stage was chosen with `Make current`. Source: `docs/design-reference.md`, Stages.

#### Scenario: The next one
- **GIVEN** three open stages without a choice
- **WHEN** the first one is finished
- **THEN** the second one is current

#### Scenario: A chosen stage
- **GIVEN** the third stage was made current
- **WHEN** it is finished
- **THEN** the first open stage is current

### Requirement: A project with all stages finished can be completed from the list
The list SHALL offer `Complete project` only when every stage is finished and the project has not ended. In an ended project the stages SHALL only be looked at. Source: `docs/design-reference.md`, Stages.

#### Scenario: Complete project
- **WHEN** the last open stage is finished and `Complete project` is tapped
- **THEN** the status on the cover is `Completed`

#### Scenario: An ended project
- **GIVEN** a completed project
- **THEN** its circles do not act, `+ New stage` is absent, and the name of a finished stage opens its day in the history

### Requirement: The status is changed on the cover
The project screen SHALL show the status as a word that opens a menu with all five statuses. A choice SHALL be saved at once and SHALL offer `Undo`. Source: `docs/design-reference.md`, Project status.

#### Scenario: Complete and Undo
- **WHEN** `Completed` is chosen and then `Undo` is tapped
- **THEN** the project is in progress again, without an ending date

#### Scenario: Bring a completed project back
- **GIVEN** a completed project
- **WHEN** `In progress` is chosen on its cover
- **THEN** its next step and `+ Add task` are back

### Requirement: An ended project keeps its results
The screen of a completed, closed or cancelled project SHALL offer `Results` under the vision, a text edited in place. Written results SHALL stay on the screen when the project is brought back. Source: `docs/design-spec.md` 4.2.

#### Scenario: Write the results
- **GIVEN** a closed project without results
- **WHEN** `+ Add results` is tapped, a text is written and the field is left
- **THEN** the text stands under the vision, also after the page is loaded again

#### Scenario: Escape
- **WHEN** the field is left with Escape
- **THEN** nothing is saved

#### Scenario: A project in progress
- **GIVEN** a project in progress without results
- **THEN** `Results` is absent

#### Scenario: Brought back
- **GIVEN** a closed project with results
- **WHEN** it becomes `In progress`
- **THEN** its results are still shown

### Requirement: Stages are typed one after another in the list
`+ New stage` and `+ Add stages` SHALL open a field in the list, without a sheet. Enter or `Add` SHALL save the name at once as the last stage and SHALL leave the field empty and ready for the next name. Source: `docs/design-reference.md`, Stages.

#### Scenario: Two names in a row
- **GIVEN** a project without stages
- **WHEN** `+ Add stages` is tapped and two names are typed, each ended with Enter
- **THEN** both stages stand in the list in that order, and the caret is still in the field

#### Scenario: A pasted list
- **GIVEN** the open field and a copied list of two lines with bullets
- **WHEN** the list is pasted
- **THEN** there are two stages with the names without the bullets, and `Undo` takes both back

#### Scenario: Leaving the field
- **GIVEN** a name in the field
- **WHEN** the field is left
- **THEN** the stage is saved and `+ New stage` is in its place again

#### Scenario: Nothing typed
- **GIVEN** a project without stages and the open field
- **WHEN** it is left empty, or with Escape
- **THEN** no stage is added and `+ Add stages` is there again

### Requirement: The buttons in the form of a stage need no Save
`Mark finished`, `Reopen stage` and `Make current` SHALL be saved at once and SHALL offer `Undo`. The name, the place and the date SHALL wait for `Save`. Source: `docs/design-reference.md`, Stages.

#### Scenario: Closed without Save
- **GIVEN** the form of a stage with a changed name
- **WHEN** `Mark finished` is tapped and the sheet is closed by a tap outside
- **THEN** the stage is finished and keeps its old name

#### Scenario: Made current without Save
- **GIVEN** the form of a stage with a changed name
- **WHEN** `Make current` is tapped and the sheet is closed by a tap outside
- **THEN** the stage is current, also after the page is loaded again, and keeps its old name

#### Scenario: Undo of Make current
- **GIVEN** another stage is current
- **WHEN** `Make current` and then `Undo` are tapped
- **THEN** the other stage is current again, and the form stays open

### Requirement: A project has a main link
`Project settings` and `New project` SHALL offer a `Link` field under `Vision`. On the project screen on both phone and large screens, a saved main link SHALL appear under `Vision` as its host with an outward arrow and open when tapped; without one, the line SHALL be absent. Source: `docs/design-reference.md`, Project screen and Project settings.

#### Scenario: Saving a main link in settings
- **GIVEN** a project without a main link
- **WHEN** `bookclub.example` is entered in `Link` in `Project settings` and saved
- **THEN** `bookclub.example ↗` appears under `Vision` on the project screen and `Links` keeps its previous count

#### Scenario: Clearing a main link
- **GIVEN** a project with a main link
- **WHEN** `Link` is cleared in `Project settings` and saved
- **THEN** the main link line is absent under `Vision`

#### Scenario: Invalid main link
- **GIVEN** `Project settings` or `New project` is open
- **WHEN** a non-http(s)/obsidian address is entered in `Link` and submitted
- **THEN** an error message is shown and the sheet stays open

### Requirement: A saved link can become the main link
The sheet of a saved link in `Links` SHALL offer `Make main link`. Tapping it SHALL set that link as the project's main link, remove it from `Links`, and return any former main link to `Links`. Source: `docs/design-reference.md`, Project links.

#### Scenario: Promoting a link when another main link exists
- **GIVEN** a project with main link `https://club.example` and saved link `https://reading.example/list`
- **WHEN** `Edit` and then `Make main link` are tapped on `reading.example`
- **THEN** `reading.example ↗` appears under `Vision`, `club.example` is in `Links`, and `reading.example` is no longer in `Links`

#### Scenario: Agent reads the main link
- **GIVEN** a project with a main link
- **WHEN** `get_project` is called for that project
- **THEN** the result includes `link` with the saved URL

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
