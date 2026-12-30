# Design

## Context

Wave 2 left Celestial Atlas Spheres on a full-screen star chart. Frosted Light already uses Compact Stars. The owner asked for the Frosted Light structure in both themes, with Atlas materials kept.

## Decisions

- Both themes render Compact Stars and open the panel to the same stop, so the list stays in view.
- Atlas keeps the framed period switcher and the activity hairline.
- Search highlighting uses `<mark>` in both themes, with theme tokens for the fill.
- Wave 3 look lives in Atlas-scoped CSS and tokens. Frosted Light rules stay as they are, apart from the shared mark.

## Risks

A full-screen Atlas summary test would fail after the panel stop changes. The Spheres screen tests now assert Compact Stars and the list remaining visible.
