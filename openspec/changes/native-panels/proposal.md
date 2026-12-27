# Proposal

## Why

After #723 the summary panels follow one spring, but the owner still named another movement as the model: the list in Menu, which is native scrolling, with "a pleasant movement and a pleasant bounce" (27 Dec 2026, translated). A script that moves the panel frame by frame cannot reproduce it, and on a phone it runs at the pace of the script. Issue: #740.

## What Changes

- The summary panels of Today, Projects and Spheres move as a native list of the device, with its throw and bounce (`docs/design-reference.md`, Motion; `docs/design-spec.md`, 3.5).
- What lies behind the panel stands still, also while the panel bounces: the header, the landscape, the light and the summary.
- A closed panel that rises past its place goes over the header.
- A mouse opens the panel by a click on the handle or by the wheel. It no longer drags the handle.

The owner tried the movement on a phone on Spheres first ("It got better, but on Spheres the background bounces"), then on all three screens, and approved it on 27 Dec 2026 ("Yes, everything is good", translated).

**Out of scope:** the bottom sheets and the menu of a sphere, which keep the spring of #723; the frame rate of the landscape layers (#736).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `panels-and-sheets`: the summary panels leave the common spring of the sheets and get requirements of their own.

## Impact

- **Documents:** `docs/design-reference.md` (decisions, Shared shell, Motion), `docs/design-spec.md` (3.5), `docs/design-system.md` (files, tokens, compositing), code map.
- **Database schema, backup file, agent access over MCP:** not touched.
