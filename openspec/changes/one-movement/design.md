# Design

## Context

The summary panel is moved by a script frame by frame, because the caption, the landscape and the bent edge of the glass follow its place. The sheets were moved by CSS animations of a fixed duration, which cannot take the speed of a finger and cannot be caught.

## Goals / Non-Goals

**Goals:** the same way takes the same time everywhere; no jump of speed at a tap, at a release and at a turn.

**Non-Goals:** no new library, no change of what a gesture opens.

## Decisions

- **A spring, computed in `lib/glide.ts`**, instead of a duration with an easing: only a spring can start with a given speed.
- **After a tap or a slow pull it stands still at its goal**, response 300 ms: a full way looks finished after about 320 ms, the approved time of the sheets and of Spheres.
- **After a flick it takes only the speed that the rest of the way can take up softly**, response 360 ms. It passes the goal by 2–3 px at most and does not swing. Two versions were tried by the owner on 27 Dec 2026 and dropped: a spring that became stiffer for a fast throw ("slow ones are good, fast ones seem to fall, without softness"), and a looser one with a damping of 80 % and up to 13 px past the goal ("too springy, and the stretching is seen at the peaks").
- **A sheet that leaves does not pass its goal:** it is out of sight there. It slows down on the way, and the backdrop goes out no faster than in 240 ms.
- **Nothing is stretched.** Past an end a thing goes on ever harder and never further than 8 px (`--give`), and moves as it is. So that no gap opens, what lies behind the edge goes on by the same way: the panel under the opaque bottom bar, a sheet below the edge of the screen, the summary under the panel and behind its rounded corners.
- **A throw starts from the moment the panel was last put under the finger**, so that no frame stands still between the finger and the spring.

## Risks / Trade-offs

- [The feeling of a gesture cannot be judged with a mouse] → the owner tries it on a phone before the merge; the spring is one constant.
- [A sheet leaves a little later than before] → it is out of sight after about 230 ms, after a flick after about 330 ms; the backdrop fades with it.
