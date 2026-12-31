// The one movement of the sheets, of the menu of a sphere (#723) and of the swipe to the calendar (#817).
// A spring that starts with the speed of
// the finger: it stands still at its goal after a tap and passes it by a hair after a throw; what counts as
// a flick, and how an end of the way gives.
// Pure functions in px and ms; components/ui/use-sheet-move.ts moves things by them. Numbers:
// docs/design-reference.md, Motion.

export const clamp = (n: number, min = 0, max = 1) => Math.max(min, Math.min(max, n));

/** Movement below this is still a tap */
export const SLOP = 6;
/** From this speed, in px/ms, the finger throws: the direction decides and not the place */
export const FLICK = 0.35;

/** From a longer way than this, in px, a thing goes to its other place; a flick needs less (#534) */
const TURN_AT = 110;
const FLICK_MIN = 40;

/** Let go here, the thing goes to its other place. Way of the finger and its speed, both positive toward
 *  that place. */
export const turnsOver = (way: number, speed: number) =>
  speed > FLICK ? way > FLICK_MIN : speed > -FLICK && way > TURN_AT;

/** How fast the spring answers, in ms: after a tap or a slow pull any way looks finished after about
 *  320 ms. After a throw it answers the slower the longer the way is for its speed: a spring that is too
 *  quick speeds the thing up after the finger has let it go, as if it fell */
const CALM = 300;
const THROWN = 360;
const THROWN_FAR = 520;
const rateOf = (response: number) => (2 * Math.PI) / response;
/** So far beyond its goal, in ms of the spring, a throw may aim: it passes the goal by 2 or 3 px */
const AIM = 10;
/** The fastest throw, in px/ms */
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
 * Movement from one place to another that goes on with the given speed (px/ms, downward positive). It
 * brings along only as much speed as the rest of the way can take up softly: with more it would hit the
 * end or swing. `rest` is the part of the way, in px, that may be cut off at the end. With `once` it ends
 * as soon as it arrives: for a sheet that leaves the screen.
 */
export function glide(
  from: number,
  to: number,
  speed = 0,
  { rest = 0.5, once = false }: { rest?: number; once?: boolean } = {},
): Glide {
  const way = from - to;
  // At 2 · speed / way a thrown thing only slows down
  const rate =
    Math.abs(speed) > FLICK
      ? clamp((2 * Math.abs(speed)) / Math.abs(way || 1), rateOf(THROWN_FAR), rateOf(THROWN))
      : rateOf(CALM);
  const most = Math.min(FASTEST, rate * (Math.abs(way) * 1.45 + AIM));
  const start = clamp(speed, -most, most);
  const push = start + rate * way;
  const left = (t: number) => (way + push * t) * Math.exp(-rate * t);
  let ms = 0;
  for (let t = 0; t < LONGEST; t += 1) {
    const now = left(t);
    if (once && (Math.abs(now) <= rest || now * way < 0)) break;
    if (Math.abs(now) > rest) ms = t + 1;
  }
  return {
    ms,
    at: (t) => (t >= ms ? to : to + left(Math.max(0, t))),
    speedAt: (t) =>
      t >= ms ? 0 : push * Math.exp(-rate * Math.max(0, t)) - rate * left(Math.max(0, t)),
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

/** Past an end of its way a thing goes on ever harder and never further than this, in px. What lies
 *  behind the edge goes on as far (--give in styles/tokens.css) */
export const GIVE = 8;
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
