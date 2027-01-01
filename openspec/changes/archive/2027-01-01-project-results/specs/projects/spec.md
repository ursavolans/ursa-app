## ADDED Requirements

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
