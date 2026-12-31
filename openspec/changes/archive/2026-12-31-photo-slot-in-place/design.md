# Design

- One component, `day-photo-slot.tsx`, draws the small place in the summary and in the preview. Without a photo a file input lies over it; with one, a button that opens the photo.
- The slot shows the shrunk picture from memory while it is saved, so the image element stays the same and only its blur is taken away.
- The slot is keyed by the day: a late save belongs to the day it was chosen for.
- Letters stand lower than the top of their line, so the mood is lifted by `--sum-cap-lift`, one value per typeface.
