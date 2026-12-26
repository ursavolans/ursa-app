# Design

## Context

The summary panel is moved by a script frame by frame, because the caption, the landscape and the bent edge of the glass follow its place. The sheets were moved by CSS animations of a fixed duration, which cannot take the speed of a finger and cannot be caught.

## Goals / Non-Goals

**Goals:** the same way takes the same time everywhere; no jump of speed at a tap, at a release and at a turn.

**Non-Goals:** no new library, no change of what a gesture opens.

## Decisions

- **A spring, computed in `lib/glide.ts`**, instead of a duration with an easing: only a spring can start with a given speed.
- **After a tap or a slow pull it stands still at its goal**, response 300 ms: a full way looks finished after about 320 ms, the approved time of the sheets and of Spheres.
- **After a flick it is looser**, response 400 ms and damping 80 %, and passes the goal a little. The first version never passed the goal and became stiffer for a fast throw; on 27 Dec 2026 the owner tried it and said that slow pulls are good, while fast ones seem to fall, without softness and spring. Apple gives the same advice for gestures with momentum ("Designing Fluid Interfaces", WWDC 2018).
- **A sheet that leaves does not pass its goal:** it is out of sight there. It slows down on the way, and the backdrop goes out no faster than in 240 ms.
- **One cushion for the finger and the spring:** past an end a thing goes on ever harder and never further than 16 px. Above its place only the top edge rises, by a scale from the lower edge, so that no gap opens above the bottom bar or under a sheet.
- **The sheets run the spring as keyframes of the Web Animations API.** Released Safari keeps the CSS easing `linear()` on the main thread (WebKit bug 312407), and that bug does not concern keyframes with even steps. This follows from the report; it was not measured on a phone.
- **The panel stays a script:** the same function gives its place in every frame. Sizes are read before anything is written.
- **A sheet stays mounted by its own state while it leaves**, instead of the end of a CSS animation that Radix waits for.
- **The summary goes on below the panel** by the same 16 px and behind its rounded corners (`--panel-give`), otherwise a seam of the landscape would show under a thrown panel.
- **A throw starts from the moment the panel was last put under the finger**, so that no frame stands still between the finger and the spring.

## Risks / Trade-offs

- [The feeling of a gesture cannot be judged with a mouse] → the owner tries it on a phone before the merge; the spring is one constant.
- [A sheet leaves a little later than before] → it is out of sight after about 230 ms, after a flick after about 330 ms; the backdrop fades with it.
