# Design

- **The button belongs to the list**, not to the row of tabs: it is drawn inside the first heading, inside the `Now` card and on the `Now` line. Nothing lies over rows that scroll, and long names of projects wrap beside it.
- **Timeline opens at `Now`**, often far below its first row, so the button stands on that line. `↓ Now` brings both back.
- **One control for every width**: the separate menu of the large screen and the sheet `Show` are removed.
- **The chosen tab** stays in `sessionStorage` as before and is read during the first render in the browser, so `Back` does not show the whole day first. The server draws `All`.
- **Place of the list** is kept for a grouping and a tab together: a shorter list must not lose the place of the longer one.
