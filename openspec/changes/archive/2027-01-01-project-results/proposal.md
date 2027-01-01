# Results of an ended project

## Why

An ended project keeps what it was for, but not what came of it. On 1 January 2027 the owner asked for a couple of lines of results in a closed project, somewhere under the vision (translated). This settles the optional retrospective of issue #127.

## What Changes

- An ended project (`Completed`, `Closed`, `Cancelled`) has a section `Results` under the vision, edited in place like the vision.
- Written results stay when the project is brought back.
- Search, the backup file and `get_project` for agents carry the results.

## Out of scope

A fixed set of questions, a step that appears when a project is ended, writing results through MCP.

## Impact

- docs/design-spec.md 2.4 and 4.2, docs/design-reference.md, Project screen, docs/product-spec.md, docs/tech-spec.md
- Database: a new column `projects.results`, empty by default
