# shopping Specification

## Purpose

Fast store-grouped shopping checklist (`Buy now`) with Markdown list paste and categorized slow wants (`Wishlist`) with one-tap promotion to `Buy now`.

## Requirements

### Requirement: Shopping has Buy now and Wishlist tabs
The Shopping screen SHALL open from Menu with two tabs, `Buy now` and `Wishlist`, and SHALL keep shopping items separate from Today tasks without dates, parts of day, carry-over, or spheres. Source: `docs/product-spec.md` 3.1, `docs/design-spec.md` 6.2.

#### Scenario: Switching tabs
- **WHEN** Shopping is opened from Menu
- **THEN** `Buy now` is active first, and tapping `Wishlist` shows wishlist items

### Requirement: Buy now groups items by free-form section
`Buy now` SHALL allow adding an item directly and SHALL group unchecked items by their free-form store section. Source: `docs/design-spec.md` 6.2.

#### Scenario: Quick add and section grouping
- **GIVEN** unchecked items in `Produce` and `Dairy` plus an ungrouped item
- **WHEN** `Buy now` is viewed
- **THEN** items appear under their section headings and adding a new item places it in the list immediately

### Requirement: Markdown paste imports headings and list lines
`Paste list` SHALL parse pasted Markdown headings as store sections and bullet, numbered, or checkbox lines as `Buy now` items in one step. Source: `docs/design-spec.md` 6.2.

#### Scenario: Pasting a grouped Markdown list
- **GIVEN** pasted text containing `## Produce`, `- [ ] Apples`, `- Spinach`, `## Dairy`, and `* Oat milk`
- **WHEN** the user confirms adding the parsed list
- **THEN** `Apples` and `Spinach` are created under `Produce` and `Oat milk` under `Dairy`

### Requirement: Checked items move to Bought with Clear bought and Undo
Checking a `Buy now` item SHALL move it to a dimmed `Bought` section at the bottom; unchecking SHALL return it to its section, and `Clear bought` SHALL remove bought items with `Undo`. Source: `docs/design-spec.md` 6.2.

#### Scenario: Check and clear bought
- **GIVEN** an unchecked `Buy now` item `Oat milk`
- **WHEN** its checkbox is tapped and then `Clear bought` is tapped
- **THEN** `Oat milk` first moves under `Bought`, then disappears with an `Undo` toast that restores it when tapped

### Requirement: Wishlist organizes wants by category and promotes to Buy now
`Wishlist` SHALL organize items by category (`Home`, `Stationery`, `Clothes`, `Craft`, `Books`, `Courses`, `Joy`) with optional small photo, link, and note, and SHALL move any item to `Buy now` in one tap with `Undo`. Source: `docs/product-spec.md` 3.1, `docs/design-spec.md` 6.2.

#### Scenario: Moving a wish to Buy now
- **GIVEN** a `Wishlist` item `Linen apron` in category `Home` with a photo and link
- **WHEN** `→ Buy now` is tapped
- **THEN** `Linen apron` moves to `Buy now` keeping its details and an `Undo` toast returns it to `Wishlist` when tapped

### Requirement: Shopping items can be edited and deleted with Undo
Tapping a shopping item SHALL open its edit sheet where title, list, section or category, optional small photo, link, and note can be updated, or the item can be deleted with `Undo`. Source: `docs/design-spec.md` 6.2.

#### Scenario: Deleting an item with Undo
- **GIVEN** an open shopping item sheet
- **WHEN** `Delete item` is tapped and then `Undo` is tapped
- **THEN** the item disappears and returns to its list after `Undo`
