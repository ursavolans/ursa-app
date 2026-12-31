# Design

- The slots take the tokens of the photo slot (`--sum-photo-dash`, `--sum-photo-empty`, `--sum-plus`), so both themes follow it. The whole block stays one button that opens the sheet of the day state.
- The way between the small place and the middle of the screen moves out of `day-photo-view.tsx` into `use-photo-move.ts`. The photo and the empty frame (`day-photo-ask.tsx`) share it.
- The file input lies over the whole frame. A real button lies under the frame and closes it, so a tap never slips from one onto the other.
