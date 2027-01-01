# Design

- **Two buttons share a row** without a gap between their touch areas, so a tap never falls between the circle and the name.
- **Whether a saved stage is finished is never a draft.** The form reads it from the record, because the list changes it as well. A draft holds only what waits for `Save`.
- **The stage is written first, the project after it.** A finished stage that was current leaves the project without a current one; `Undo` waits for that write, or the older one would win.
