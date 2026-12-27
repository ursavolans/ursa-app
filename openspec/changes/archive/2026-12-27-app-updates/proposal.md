# Proposal

## Why

The application installed on the Home Screen keeps running the version it was started with: the phone holds it in memory, and nothing asks whether the server already has a newer one. After a deployment the owner sees the old screens until the application is closed completely, and cannot tell that from the screen. Owner, 27 Dec 2026 (translated): "Let us first settle the question of automatic updating." Issue: #744.

## What Changes

- On the return to the application it learns which version the server has. If it is another one, the application loads it by itself, without a question and without a message.
- The update waits for a quiet moment: nothing open over the screen, nothing typed, nothing being saved, no message on the screen, and no touch since the return. A missed moment comes again with the next change of screen or the next return.
- Unsaved text of a sheet that was closed is not lost: it waits for the next opening of the sheet after an update as well (owner, 24 Dec 2026: unsaved text is kept until the sheet is opened again).
- One version is loaded at most once, so the application cannot reload in a loop.
- The server names its version at an address that needs no sign-in, which also lets a deployment be verified.

After an update the current screen opens as after any reload: the same address, the list at its start, Today on the current day with its summary closed (`docs/design-spec.md`, 3.5). The timer continues, because it already lives on the device.

**Out of scope:** any new interface, such as a version number in Settings or a message about an update; work without a connection; notifications; the refresh of records, which already happens on the return.

## Capabilities

### New Capabilities

- `app-shell`: how the application as a whole starts and stays current, independent of the open screen.

### Modified Capabilities

None.

## Impact

- **Documents:** `docs/design-spec.md` (new section 2.5, New versions), `docs/tech-spec.md` (4, Data Layer and Client Sync), `docs/guides/deploy.md` (4, 8 and 9), code map in `AGENTS.md`.
- **Code:** the build configuration, the list of public addresses, a new address of the server, the shell of the application, the place where nine forms keep their unsaved text.
- **Database schema, backup file, agent access over MCP:** not touched.
