# Design

- **A screen, not a sheet**: a goal opens in a sheet already, and one sheet over another would hide the list. The frame is that of the other secondary screens.
- **The draw** is one random number for an opening of Projects. Every goal takes its place from that number and its own ID, so a new or a closed goal does not move the others. The server sends its number with the page and the first paint repeats it; later openings draw in the browser.
- **All open names in one line** with an ellipsis, not a chosen few: the width decides how many are read, on a phone and on a large screen.
- **Address** `/projects/goals/YYYY`, so `Projects` stays the active tab. No new token.
