# Design

- **One field for both places.** `StageInput` holds the field, `Add`, Enter and pasting; New project keeps the names in its draft, `StageField` saves them as records.
- **The caret stays.** The field keeps its place in the tree when the first stage appears, and `Add` does not take the focus, so the keyboard of a phone does not close between two names.
- **One parser of a pasted line.** The bullets, numbers and checkboxes are those of the shopping list, `listLine`.
- **Removed requirement.** `Clear current` and the unsaved new stage no longer exist, so their requirement is replaced by one about the form of a saved stage.
