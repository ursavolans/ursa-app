// The one movement of everything that slides under a finger: the summary panels of Today, Projects and
// Spheres, the sheets and the menu of a sphere (#723). A spring that starts with the speed of the finger:
// it stands still at its goal after a tap and passes it softly after a throw; what counts as a flick, and
// how an end of the way gives.
// Pure functions in px and ms; components/shell/pulldown.tsx and components/ui/use-sheet-move.ts move
// things by them. Numbers: docs/design-reference.md, Motion.

export const clamp = (n: number, min = 0, max = 1) => Math.max(min, Math.min(max, n));

/** Movement below this is still a tap */
export const SLOP = 6;
/** From this speed, in px/ms, the finger throws: the direction decides and not the place */
export const FLICK = 0.35;

type Spring = {
  /** How fast the spring answers, in ms */
  response: number;
  /** 1 stops without passing the goal, less than 1 passes it a little and comes back */
  damping: number;
};
/** After a tap or a slow pull: any way looks finished after about 320 ms */
const CALM: Spring = { response: 300, damping: 0.99 };
/** After a throw: looser, so that the speed is taken up softly instead of being cut off at the end */
const THROWN: Spring = { response: 400, damping: 0.8 };
/** Out of sight: as loose as a throw, but slows down on the way out */
const OUT: Spring = { response: 400, damping: 0.99 };
/** Speed that a throw may bring along, in px/ms */
const FASTEST = 4;
const LONGEST = 900;

export type Glide = {
  /** Until the rest of the way is not seen */
  ms: number;
  /** Place after t ms, in px */
  at: (t: number) => number;
  /** Speed after t ms, in px/ms */
  speedAt: (t: number) => number;
};

/**
 * Movement from one place to another that goes on with the given speed (px/ms, downward positive).
 * `rest` is the part of the way, in px, that may be cut off at the end. With `once` it ends as soon as it
 * arrives: for a sheet that leaves the screen.
 */
export function glide(
  from: number,
  to: number,
  speed = 0,
  { rest = 0.5, once = false }: { rest?: number; once?: boolean } = {},
): Glide {
  const way = from - to;
  const start = clamp(speed, -FASTEST, FASTEST);
  const { response, damping } = Math.abs(start) <= FLICK ? CALM : once ? OUT : THROWN;
  const rate = (2 * Math.PI) / response;
  const fade = damping * rate;
  const turn = rate * Math.sqrt(1 - damping * damping);
  const push = (start + fade * way) / turn;
  const left = (t: number) =>
    (way * Math.cos(turn * t) + push * Math.sin(turn * t)) * Math.exp(-fade * t);
  const slope = (t: number) =>
    turn * (push * Math.cos(turn * t) - way * Math.sin(turn * t)) * Math.exp(-fade * t) -
    fade * left(t);
  let ms = 0;
  for (let t = 0; t < LONGEST; t += 1) {
    const now = left(t);
    if (once && (Math.abs(now) <= rest || now * way < 0)) break;
    if (Math.abs(now) > rest) ms = t + 1;
  }
  return {
    ms,
    at: (t) => (t >= ms ? to : to + left(Math.max(0, t))),
    speedAt: (t) => (t >= ms ? 0 : slope(Math.max(0, t))),
  };
}

/** The same movement as keyframes with even steps between them. Safari runs these outside the main thread,
 *  which it does not do for the `linear()` easing. */
export function glideFrames(g: Glide, frame: (place: number) => Keyframe): Keyframe[] {
  const steps = Math.max(1, Math.ceil(g.ms / 8));
  return Array.from({ length: steps + 1 }, (_, i) => frame(g.at((g.ms * i) / steps)));
}

/** The speed is that of the last moments; a finger that stood longer before it was lifted has none */
const FRESH = 77;

/** Follows the finger and knows its speed. The time is that of the touch (`event.timeStamp`): a busy page
 *  handles several of them at once. */
export function fingerSpeed() {
  const marks: { y: number; t: number }[] = [];
  return {
    move(y: number, t: number) {
      marks.push({ y, t });
      while (marks.length > 2 && t - marks[0]!.t > FRESH) marks.shift();
    },
    at(now: number) {
      const first = marks[0];
      const last = marks[marks.length - 1];
      if (!first || !last || last.t === first.t || now - last.t > FRESH) return 0;
      return (last.y - first.y) / (last.t - first.t);
    },
  };
}
export type Finger = ReturnType<typeof fingerSpeed>;

/** Past an end of its way a thing goes on ever harder and never further than this, in px.
 *  The summary goes on as far below the panel (--panel-give in styles/tokens.css) */
export const GIVE = 16;
/** A finger further past the end than this moves nothing more */
const PAST = GIVE * 3;

const cushion = (over: number) => (GIVE * over) / (GIVE + over);

/** What is seen of a place: between the ends the place itself, past them only a part of the way. */
export function soften(place: number, min: number, max: number) {
  if (place < min) return min - cushion(min - place);
  return place > max ? max + cushion(place - max) : place;
}

/** Place of a thing that the finger takes past an end, and its speed when it is let go there: the further
 *  out, the less of it is left. */
export const reach = (place: number, min: number, max: number) =>
  clamp(place, min - PAST, max + PAST);
export function speedPast(speed: number, place: number, min: number, max: number) {
  const over = place > max ? place - max : min - place;
  return over > 0 && speed > 0 === place > max ? (speed * GIVE) / (GIVE + over) : speed;
}
