# Proposal

## Why

After using the photo cards of the Calendar (#770) the owner asked on 29 Dec 2026 for square days, months of one height, earlier and later months, a clear boundary between years, a larger preview of a day, and a photo that opens softly in the middle of the screen and not in a sheet. Issue: #776.

## What Changes

- A day of the month is a square card, the same in every month; months without a photo no longer have lower rows (`docs/design-reference.md` Calendar).
- The months run over whole years: two before and two after the present one, more when a record is older. Before, they began with the first month that has a record (`docs/design-reference.md` Calendar).
- Every new year begins with its number and a line over January (`docs/design-spec.md` 3.3).
- The preview of a day fills the foot of the screen from edge to edge, with a larger photo and larger text (`docs/design-reference.md` Calendar).
- The photo of the day opens in the middle of the screen, growing out of the small one, from the summary of Today and from the calendar; `Replace photo` and `Remove` stand under it. The sheet stays for a day without a photo and closes after the choice (`docs/design-spec.md` 3.4).

**Out of scope:** the look of the `Week` view; photos of projects and shopping.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `calendar`: the shape of a day, the range of the months the boundary between years, and how the photo of a day opens.

## Impact

- **Documents:** `docs/design-spec.md` 3.3 and 3.4, `docs/design-reference.md` Calendar and Photo of the day, `docs/design-system.md` tokens.
- **Week view:** its arrows run over the same wider range.
- **Database schema, backup file, agent access over MCP:** not touched.
