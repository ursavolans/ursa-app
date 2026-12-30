# Goals of a year

## Why

On 30 December 2026 the owner asked for goals "that are not projects yet, and even less spheres": a place to keep them, write them down, link them with projects and turn them into projects (translated). The structure was proposed and accepted the same day: "Let's try! If anything, we will redesign it; the main thing is that there is structure and logic" (translated). Issue #804.

## What Changes

- A goal is a record of its own with a name, a why, a year and spheres, on the Projects board above the projects.
- `→ Project` fills in New project and links it; an existing project can be linked.
- The person closes a goal: reached, continued into the next year, let go.
- The screen of a project shows its goals.
- The backup file carries goals.

## Out of scope

Wraps of a month and a year, `→ Goal` from the Idea catcher, goals on the sphere screen, goals in Search and over MCP, the wording `on goals` in the projects summary.

## Impact

- docs/product-spec.md 3.1 and 4; docs/design-spec.md 4.1 and 4.2; docs/design-reference.md Projects and Goal sheet; docs/tech-spec.md 3.2, 5 and 6
- Database: a new table `goals`. Backup file: a new collection, older files stay valid. MCP: no change.
