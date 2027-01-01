# Proposal

## Why

On a large screen the tab `Habits` of Today fills half of the surface and leaves the other half empty. A tap on a habit leaves the day for a page that is almost empty too. The owner asked to join the two, so that a tap on a habit shows its data beside the list, and accepted every part of the proposal (1 Jan 2027: “На все да, если что - поправим”). At the start of a year the map of the year is a single cell, which looks broken. Issue: #878, replaces the two columns of habits proposed in #877.

## What Changes

- **`Habits` of Today, large screen:** the habits of the day on the left and the chosen habit on the right: its name, caption and `···`, the year, the month and the week line. A tap on a row chooses it and stays on Today; the first habit is chosen when the tab opens.
- **`All` of Today, large screen:** a tap on a habit switches to `Habits` with that habit chosen.
- **All habits, large screen:** the list on the left and the chosen habit on the right. A habit opened from elsewhere (Timeline, search, a sphere, a project, an idea) opens All habits with that habit chosen; there is no separate page of a habit on a large screen.
- **Year map, every screen:** days of the future are drawn as a faint outline.
- The phone does not change, except for the year map.

Implements `docs/design-spec.md` 2.4 and 6.1, and `docs/design-reference.md`, Large screens and Habit page.

**Out of scope:** Celestial Atlas on a large screen; `Habits` in Timeline, which keeps its own story of the day; new data or preferences.

## Capabilities

### New Capabilities

- `habits`: the map of the year of a habit.

### Modified Capabilities

- `large-screen`: the habits of Today and All habits beside the chosen habit, instead of the page of a habit on the surface.

## Impact

- **Documents:** `docs/design-reference.md` (Decisions after the approval, Large screens, Habit page), `docs/design-spec.md` (2.4, 6.1) and the code map of `AGENTS.md`.
- **Code:** the page of a habit split into a reusable view, Today and All habits behind the condition of a large screen, the route of a habit, the styles of the large screen and of the habit page.
- **Database schema, backup file, agent access over MCP:** not touched.
