# Design

- **A table of its own**, not a status of a project: one goal leads to several projects, and a project without a next step would ask for attention.
- **`years` as a list**, like the boards of a project: continuing adds a year to the same record, so both boards show one goal with one history.
- **Links as lists of IDs** on the goal: written in one save with the form, no join table. Readers skip a missing or deleted project, and its `Undo` restores the link.
- **Look** from the rows of a future year and the parts of Project settings, no new token. Values are marked `(proposed)` for the owner's review in the application.
