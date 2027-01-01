# Design

- **Whether a saved stage is current is never a draft.** The form reads it from the project. An older draft that still holds a choice is ignored for a saved stage.
- **`Undo` writes the stage that was current at the tap,** or none, so one tap restores the path as it was.
