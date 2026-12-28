# Tasks

## 1. Reference and geometry

- [ ] 1.1 Map the dated decisions to docs/design-reference.md Spheres, Compact Stars and motion and docs/design-spec.md §5.1. Update both in place, remove superseded triggers and repair anchors. Check §3.5, docs/design-system.md token guidance and AGENTS.md code map for relevant updates.
- [ ] 1.2 Capture approved study states with synthetic records outside Git. Verify geometry and timing against the reference before implementation.
- [ ] 1.3 Add and unit-test point layout, outline classification and nearest target handling in sphere-wheel. Cover asymmetric boundaries, one and two points, quiet periods, ties, duplicate events, Finland 04:00 and completed versus elapsed periods.

## 2. Frosted Light summary

- [ ] 2.1 Scope the header, native panel measurement and chart tokens by theme. Test opening and closing, partial pull, visible list actions, scroll restoration, theme switching and unchanged Atlas behavior in platform/e2e.
- [ ] 2.2 Draw the compact and expanded map and animate selection, details and period changes. Test persistent selection, overlapping targets, expanded labels and counts, map control, empty space, long names and fixed panel position.
- [ ] 2.3 Implement one replaceable ripple. Test rendered centres through expansion and return, off-centre and repeat star hits, rapid replacement, edge taps, all silent actions and a disabled-effect negative control.
- [ ] 2.4 Connect real period records and shared sheets. Test changing periods in expanded view, passive week marks, month dates, note save and cancel, rating zero and clearing, failed saves and isolation across spheres and periods.
- [ ] 2.5 Test keyboard focus, accessible names, active days, selected and expanded states, focus restoration, reduced transparency and immediate reduced-motion outcomes.

## 3. Verification and delivery

- [ ] 3.1 Compare the production build and study on identical fixtures in Chromium and WebKit. Prepare 390 px screenshots in both themes and target phone frames with safe areas, scale, motion and transparency settings. Inspect both panel corners closed, midway and open with short and long lists. Keep frames and crops outside Git.
- [ ] 3.2 Rebase on fresh main, run bun run check and relevant screen tests, review the complete diff and resolve findings. Archive the finished change in the final commit and validate with bun run check:specs:ci before PR submission.
