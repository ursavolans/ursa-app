# Design

## Context

The Spheres route shares native Pulldown with Today and Projects. Its full-height measurement and hairline remain appropriate for Atlas. SphereDash already consumes activity, period notes and ratings. The owner approved the complete Frosted Light summary on 28 December 2026, including dimensions, transitions and the final wave behavior.

## Goals / Non-Goals

Keep list rows reachable in both views and use existing records. Preserve the list, sphere page, Atlas, shared landscape and scoring. No new persistent preferences.

## Decisions

- Scope the summary and hairline by active skin. Measure the Frosted Light inner summary through the shared native panel and keep Atlas full height. At the review width the panel travels 232 from 98 to 330 before device insets. Keep the 218-high chart anchored during pulls and view changes. Recalculate on theme and viewport changes.
- Use the reference geometry and tokenized materials. At review width interpolate from (122,110) at 1.59 to (195,110) at 1.27. Derive positions from sphere order and the existing period denominator. Draw the pearl, sharp edge, stars, fixed rings and selected pictogram from one set of points. Keep icon and hit sizes in screen space. Handle one point, two points and quiet periods explicitly.
- Keep selected ID and map view independent from the period. Reuse sphere-wheel and existing record subscriptions and write paths. Use shared sheets for dates, note and rating with focus return, failed-save recovery and independent zero and unset values.
- Use the current rendered transform for hit testing. Resolve controls and nearest star targets before testing the pearl polygon including its boundary. Classify the hit before changing view. Carry a star ID or the circle origin through animation. Raw tap coordinates and the polygon centroid would drift during expansion.
- Replace the automatic wave rule in docs/design-reference.md with the 28 December owner decision (translated), “Let’s keep only the waves connected to the constellation — the stars and the constellation — and make them all softer.” “And centre them correctly.” Use one interruptible soft crest and faint wake between fill and edge. Local radius 8 to 24 over 1160 ms, broad radius 0 to 66 over 1650 ms, eased by 1 − (1 − t)^1.92. A repeated tap restarts the effect. Keep other chart transitions on their reference timings. Skip animation with reduced motion.

## Risks / Trade-offs

- Dense labels and long names can overlap. Fit visible captions within the field and expose full names through accessible controls. Check the smallest supported width and high activity.
- Native scrolling can produce accidental taps. Trigger on confirmed activation and preserve panel gesture ownership. Test interrupted motion and rapid changes on both engines.
- Shared styles can affect Atlas and other panels. Scope tokens and test theme switching, scroll restoration and safe areas.
