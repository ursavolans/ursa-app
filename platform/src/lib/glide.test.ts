import { describe, expect, test } from "bun:test";
import {
  FLICK,
  GIVE,
  fingerSpeed,
  glide,
  glideFrames,
  reach,
  soften,
  speedPast,
  turnsOver,
} from "./glide";

const places = (g: ReturnType<typeof glide>) => Array.from({ length: g.ms + 1 }, (_, t) => g.at(t));

describe("glide", () => {
  test("any way looks finished after about 320 ms", () => {
    for (const way of [120, 260, 700]) {
      const g = glide(0, way);
      expect(g.at(320) / way).toBeGreaterThan(0.985);
      expect(g.at(150) / way).toBeLessThan(0.9);
    }
  });

  test("starts at rest: no jump in the first frame after a tap", () => {
    const g = glide(0, 600);
    expect(g.at(0)).toBe(0);
    expect(g.at(8) / 600).toBeLessThan(0.02);
    expect(g.speedAt(0)).toBeCloseTo(0);
  });

  test("goes on with the speed of the finger", () => {
    for (const speed of [0.1, 0.6, 1.5, 4]) {
      const g = glide(100, 400, speed);
      expect((g.at(0.1) - g.at(0)) / 0.1).toBeCloseTo(speed, 1);
      expect(g.speedAt(0)).toBeCloseTo(speed);
    }
  });

  test("near its goal it takes only the speed that the rest of the way takes up softly", () => {
    expect(glide(260, 300, 4).speedAt(0)).toBeLessThan(1.5);
    expect(glide(299, 300, 4).speedAt(0)).toBeLessThan(0.3);
  });

  test("a tap stands still at its goal, a throw passes it by a hair and does not swing", () => {
    expect(Math.max(...places(glide(0, 300)))).toBeLessThanOrEqual(300);
    for (const left of [0, 5, 40, 95, 150, 260])
      for (const v of [0.2, 0.6, 1.5, 3, 60]) {
        const way = places(glide(300 - left, 300, v));
        const top = Math.max(...way);
        expect(soften(top, 0, 300) - 300).toBeLessThan(3);
        // One way there and one way back
        const back = way.slice(way.indexOf(top));
        expect(back).toEqual([...back].sort((a, b) => b - a));
      }
  });

  test("a throw loses its speed bit by bit", () => {
    for (const left of [40, 95, 200]) {
      const g = glide(300 - left, 300, 3);
      const v = g.speedAt(0);
      for (let t = 0; t < g.ms - 17; t += 1)
        expect(Math.abs(g.speedAt(t + 16) - g.speedAt(t))).toBeLessThan(0.5 * v);
    }
  });

  test("let go over a long way, it hardly speeds up", () => {
    for (const way of [260, 480, 620])
      for (const v of [1, 1.6, 2.4, 3.5]) {
        const g = glide(0, way, v);
        const top = Math.max(...places(g).map((_, t) => g.speedAt(t)));
        // The slowest answer keeps a throw from crawling: a weak one over a long way still gathers speed
        expect(top).toBeLessThan(Math.max(1.15 * v, (way * 2 * Math.PI) / 520 / 2));
      }
  });

  test("out of sight: ends on arrival and slows down before it", () => {
    for (const v of [0, 0.6, 2, 4]) {
      const g = glide(80, 420, v, { rest: 8, once: true });
      expect(Math.max(...places(g))).toBeLessThanOrEqual(420);
      expect(g.ms).toBeGreaterThan(150);
      expect(g.speedAt(g.ms - 2)).toBeLessThan(1);
    }
  });

  test("ends in time from any place at any speed", () => {
    for (let from = -30; from <= 700; from += 7.3)
      for (let speed = -9; speed <= 9; speed += 0.173)
        for (const to of [0, 260, 735]) {
          const g = glide(from, to, speed);
          expect(g.ms).toBeLessThanOrEqual(900);
          expect(Number.isFinite(g.at(g.ms / 2))).toBe(true);
        }
  });

  test("a throw reaches its goal sooner than a movement from rest", () => {
    const reached = (g: ReturnType<typeof glide>) => places(g).findIndex((y) => y > 295);
    expect(reached(glide(200, 300, 3))).toBeLessThan(reached(glide(200, 300)) / 2);
  });

  test("turned back on its way, first loses its speed and then returns", () => {
    const g = glide(100, 0, 1);
    expect(g.at(10)).toBeGreaterThan(100);
    expect(Math.max(...places(g))).toBeLessThan(140);
    expect(g.at(g.ms)).toBe(0);
    expect(g.ms).toBeLessThan(700);
  });

  test("speedAt is the slope of the way", () => {
    const g = glide(0, 300, 0.4);
    for (const t of [20, 80, 200])
      expect(g.speedAt(t)).toBeCloseTo((g.at(t + 0.5) - g.at(t - 0.5)) / 1, 2);
  });

  test("nowhere to go: ends at once", () => {
    expect(glide(50, 50).ms).toBe(0);
    expect(glide(50, 50).at(0)).toBe(50);
  });

  test("frames begin and end at the ends of the way", () => {
    const g = glide(0, 500);
    const frames = glideFrames(g, (y) => ({ opacity: y }));
    expect(frames[0]!.opacity).toBe(0);
    expect(frames.at(-1)!.opacity).toBe(500);
    expect(frames.length).toBeGreaterThan(30);
  });
});

describe("speed of the finger", () => {
  const drag = (marks: [number, number][]) => {
    const f = fingerSpeed();
    for (const [y, t] of marks) f.move(y, t);
    return f;
  };
  test("counts the last moments and not the whole way", () => {
    const f = drag([
      [0, 0],
      [100, 100],
      [102, 200],
      [104, 250],
      [106, 270],
    ]);
    expect(f.at(275)).toBeCloseTo(4 / 70, 2);
  });
  test("a finger that stopped before it was lifted has no speed", () => {
    const f = drag([
      [0, 0],
      [60, 30],
    ]);
    expect(f.at(40)).toBeGreaterThan(FLICK);
    expect(f.at(120)).toBe(0);
  });
  test("one mark, or marks of one moment, have no speed", () => {
    expect(fingerSpeed().at(0)).toBe(0);
    expect(drag([[5, 5]]).at(5)).toBe(0);
    expect(
      drag([
        [5, 5],
        [90, 5],
      ]).at(5),
    ).toBe(0);
  });
});

describe("which place a thing goes to when it is let go", () => {
  test("slowly, only after a long way", () => {
    expect(turnsOver(100, 0)).toBe(false);
    expect(turnsOver(120, 0)).toBe(true);
  });
  test("a flick needs a short way, but not none", () => {
    expect(turnsOver(50, 1)).toBe(true);
    expect(turnsOver(20, 1)).toBe(false);
  });
  test("a flick back keeps the place after any way", () => {
    expect(turnsOver(300, -1)).toBe(false);
  });
});

describe("past an end of the way", () => {
  test("between the ends a place is seen as it is", () => {
    for (const y of [0, 40, 260]) expect(soften(y, 0, 260)).toBe(y);
  });
  test("a thing goes on without a jump, ever harder and never far", () => {
    expect(soften(261, 0, 260)).toBeCloseTo(261, 0);
    expect(soften(-1, 0, 260)).toBeCloseTo(-1, 0);
    expect(soften(280, 0, 260) - soften(270, 0, 260)).toBeLessThan(soften(270, 0, 260) - 260);
    expect(soften(9000, 0, 260)).toBeLessThan(260 + GIVE);
    expect(soften(-9000, 0, 260)).toBeGreaterThan(-GIVE);
  });
  test("a finger far past the end is soon back at the thing", () => {
    expect(reach(9000, 0, 260)).toBeLessThan(260 + GIVE * 4);
    expect(reach(100, 0, 260)).toBe(100);
  });
  test("let go there, a thing goes out the slower the further it is, and back as fast as thrown", () => {
    expect(speedPast(2, 100, 0, 260)).toBe(2);
    expect(speedPast(2, 260 + GIVE, 0, 260)).toBe(1);
    expect(speedPast(-2, -GIVE, 0, 260)).toBe(-1);
    expect(speedPast(-2, 260 + GIVE, 0, 260)).toBe(-2);
  });
  test("what lies behind an edge goes on as far", async () => {
    const css = await Bun.file(`${import.meta.dir}/../styles/tokens.css`).text();
    expect(css).toContain(`--give: ${GIVE}px;`);
  });
});
