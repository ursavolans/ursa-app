# Design

The Compact Stars summary already has an expanded map and a compact map with details. This change only alters the starting view and which tap compresses it.

`SphereDash` keeps a selected id that starts empty. `CompactStars` starts wide, with no icon revealed. Selecting a star still uses the existing emblem and map motion, then compresses. A centre or empty tap clears the selection and expands.

Both themes share this component, so the same taps apply to Frosted Light and Celestial Atlas.
