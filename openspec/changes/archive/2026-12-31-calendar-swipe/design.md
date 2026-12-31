# Design

- **One strip.** Today and the calendar already slide side by side. A phase `pull` of the calendar puts both under one place in px, set by the finger (`components/today/use-calendar-pull.ts`). The styles place them again once they stand.
- **Same decision as the sheets.** The way, the flick and the spring come from `lib/glide.ts`; `turnsOver` is now shared with the sheets.
- **Direction first.** The first 6 px decide between scrolling and the swipe. The screens move from 10 px, when a held row has already let the finger go. `touch-action: pan-y` leaves vertical scrolling to the browser. A part that scrolls sideways keeps its swipe.
- **Edge of the screen.** iOS has no setting that turns its back gesture off. Preventing the default of a touch that starts within 20 px of the edge keeps it for the page (`components/shell/edge-guard.tsx`). Such a touch loses its tap, which the strip hands on, and cannot begin a scroll. On Today the strip is there only when there is a screen to go back to.
- **Rejected.** Unwinding the history on a tap on `Today` leaves entries ahead, so a swipe from the other edge would open Menu.
- **Risk.** The browsers of the tests have no gestures of iOS. The edge has to be checked on a phone; if iOS ignores it, only the edge behaves as before.
