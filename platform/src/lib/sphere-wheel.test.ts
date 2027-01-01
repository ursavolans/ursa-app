import { describe, expect, test } from "bun:test";
import type { BalanceData } from "./balance";
import { dayOf } from "./dates";
import {
  constellationScaleDays,
  periodContaining,
  periodLabel,
  shiftPeriod,
  STAR_QUIET,
  STAR_RADIUS,
  starPoints,
  starOutline,
  starVeil,
  activeDaysLabel,
  activityBands,
  weekMarks,
  wheelRows,
  pearlPoints,
  pearlHit,
  pearlLabelPosition,
  pearlMapEase,
  pearlSpring,
  pearlWindow,
  pearlZoomPath,
} from "./sphere-wheel";

const spheres = [
  { id: "s1", title: "Здоровье", color: "#0f0" },
  { id: "s2", title: "Дом", color: "#f00" },
];
const data: BalanceData = {
  tasks: [
    { id: "a", status: "done", date: "2026-12-08", sphereIds: ["s1"] },
    { id: "b", status: "done", date: "2026-12-09", sphereIds: ["s1"] },
    { id: "c", status: "done", date: "2026-12-09", sphereIds: ["s2"] },
    { id: "d", status: "open", date: "2026-12-10", sphereIds: ["s2"] },
  ],
  timeEntries: [{ taskId: "a", day: "2026-12-08", minutes: 30, deletedAt: null }],
  habits: [],
  habitMarks: [],
  spheres: [{ id: "s1" }, { id: "s2" }],
  today: "2026-12-13",
};

describe("sphere wheel", () => {
  test("active days of the week, in calendar order", () => {
    const rows = wheelRows(spheres, "2026-12-07", "2026-12-13", data);
    expect(rows.map((r) => r.active)).toEqual([["2026-12-08", "2026-12-09"], ["2026-12-09"]]);
  });

  test("days of a week on its Wednesday: active on Monday, quiet until now, the rest still to come", () => {
    const now = dayOf(new Date("2026-12-09T14:00:00+02:00"));
    const week = { ...data, today: now, tasks: [{ ...data.tasks[0]!, date: "2026-12-07" }] };
    const [row] = wheelRows(spheres, "2026-12-07", "2026-12-13", { ...week, timeEntries: [] });
    expect(weekMarks(row!, "2026-12-07", now)).toEqual([
      "active",
      "quiet",
      "quiet",
      "ahead",
      "ahead",
      "ahead",
      "ahead",
    ]);
  });

  test("distance means active days: none rests near the centre, every day reaches the ring", () => {
    const row = (id: string, days: number) => ({
      id,
      title: id,
      color: "#00f",
      active: Array.from({ length: days }, (_, i) => `2026-12-${String(7 + i).padStart(2, "0")}`),
    });
    const [none, some, all] = starPoints([row("a", 0), row("b", 3), row("c", 7)], 7);
    expect(none!.r).toBe(STAR_QUIET);
    expect(some!.r).toBeGreaterThan(none!.r);
    expect(all!.r).toBeCloseTo(STAR_RADIUS);
  });

  test("in-progress week scales by elapsed days so far while completed weeks scale by 7", () => {
    const rows = [
      { id: "a", title: "A", color: "#0f0", active: ["2026-12-21", "2026-12-22"] },
      { id: "b", title: "B", color: "#f00", active: [] },
    ];
    // Tuesday of 21–27 Dec: 2 days elapsed → 2 active days reaches the outer ring
    expect(constellationScaleDays("2026-12-21", "2026-12-27", rows, "2026-12-22")).toBe(2);
    // Completed past week: full 7 days
    expect(constellationScaleDays("2026-12-14", "2026-12-20", rows, "2026-12-22")).toBe(7);
  });

  test("week and month ranges, and a compact label", () => {
    expect(periodContaining("week", "2026-12-16")).toEqual({
      from: "2026-12-14",
      to: "2026-12-20",
    });
    expect(shiftPeriod("week", "2026-12-14", -1)).toEqual({
      from: "2026-12-07",
      to: "2026-12-13",
    });
    expect(periodContaining("month", "2026-12-16")).toEqual({
      from: "2026-12-01",
      to: "2026-12-31",
    });
    expect(shiftPeriod("month", "2026-12-01", 1)).toEqual({
      from: "2027-01-01",
      to: "2027-01-31",
    });
    expect(shiftPeriod("month", "2026-03-01", -1)).toEqual({
      from: "2026-02-01",
      to: "2026-02-28",
    });
    const label = (kind: "week" | "month", from: string, to: string) =>
      periodLabel(kind, from, to, "2026-12-24");
    expect(label("week", "2026-12-14", "2026-12-20")).toBe("14–20 Dec");
    expect(label("week", "2026-12-28", "2027-01-03")).toBe("28 Dec – 3 Jan");
    expect(label("month", "2026-12-01", "2026-12-31")).toBe("December");
    expect(label("month", "2025-12-01", "2025-12-31")).toBe("December 2025");
  });

  test("captions stay gentle and the hairline follows active days", () => {
    expect([0, 1, 5].map(activeDaysLabel)).toEqual([
      "No days logged",
      "1 active day",
      "5 active days",
    ]);
    const bands = activityBands(wheelRows(spheres, "2026-12-07", "2026-12-13", data));
    expect(bands.map((b) => [b.id, b.weight])).toEqual([
      ["s1", 2],
      ["s2", 1],
    ]);
    expect(activityBands(wheelRows(spheres, "2026-11-02", "2026-11-08", data))).toEqual([]);
  });
});

describe("constellation outlines", () => {
  const star = (id: string, x: number, y: number) => ({ id, a: 0, r: 0, x, y });
  const square = [star("a", 0, 0), star("b", 100, 0), star("c", 50, 80)];
  test("two stars give one straight open segment in both themes", () => {
    const pair = square.slice(0, 2);
    expect(starOutline(pair)).toBe("M0.00 0.00L100.00 0.00");
    expect(starVeil(pair)).toBe(starOutline(pair));
    expect(starOutline(square.slice(0, 1))).toBe("");
  });
  test("three stars close the shape: straight sides or one cubic segment per star", () => {
    expect(starOutline(square)).toBe("M0.00 0.00L100.00 0.00L50.00 80.00Z");
    expect(starVeil(square).match(/C/g)).toHaveLength(3);
    expect(starVeil(square).endsWith("0.00 0.00Z")).toBe(true);
  });
  test("handles stay short next to a close neighbour, so the quiet centre never loops", () => {
    const pts = [star("a", 0, 0), star("b", 2, 0), star("c", 200, 100), star("d", -150, 120)];
    const n = starVeil(pts)
      .match(/-?\d+\.\d+/g)!
      .map(Number);
    // First segment a → b is 2 long: both handles stay within half of it
    expect(Math.hypot(n[2]! - n[0]!, n[3]! - n[1]!)).toBeLessThanOrEqual(1.01);
    expect(Math.hypot(n[6]! - n[4]!, n[7]! - n[5]!)).toBeLessThanOrEqual(1.01);
  });
});

test("pearl scale and hit priority follow visible geometry", () => {
  const pts = pearlPoints([1, 0.5, 0, 0.25]);
  expect(pts[0]?.y).toBe(-54);
  expect(pts[2]?.y).toBe(23);
  expect(pearlPoints([])).toEqual([]);
  expect(pearlHit([], { x: 0, y: 0 }, 14, true)).toBeNull();
  expect(pearlHit(pts, { x: 2, y: 3 }, 14, true)).toBe("center");
  // Edge tap on asymmetric boundary segment from (0, -54) to (38.5, 0)
  expect(pearlHit(pts, { x: 19.25, y: -27 }, 14, true)).toBe("center");
  expect(pearlHit(pts, { x: 30, y: 31 }, 14, true)).toBeNull();
  expect(pearlHit(pts, { x: 0, y: 0 }, 14, false)).toBeNull();
  // One active sphere: star target works, away from star has no outline
  expect(pearlHit(pearlPoints([1]), { x: 0, y: 0 }, 14, true)).toBeNull();
  expect(pearlHit(pearlPoints([0]), { x: 1, y: -22 }, 14, false)).toBe(0);
  // Two active spheres: segment between them hits "center", away from segment is null
  expect(pearlHit(pearlPoints([1, 1]), { x: 0, y: 0 }, 14, true)).toBe("center");
  expect(pearlHit(pearlPoints([1, 1]), { x: 20, y: 0 }, 14, true)).toBeNull();
  // Overlapping star targets: nearest centre wins
  expect(
    pearlHit(
      [
        { x: 0, y: 0 },
        { x: 8, y: 0 },
      ],
      { x: 6, y: 1 },
      14,
      true,
    ),
  ).toBe(1);
  // Circular star target: diagonal corner outside radius=14 does NOT steal a center tap (#758)
  const quiet8 = pearlPoints([0, 0, 0, 1, 1, 1, 0, 0]);
  // Diagonal quiet star at i=1 sits at (16.26, -16.26); point (4, -4) is 17.34 > 14 away
  // (would have been caught by a square target, must resolve to "center" under circular target)
  expect(pearlHit(quiet8, { x: 4, y: -4 }, 14, true)).toBe("center");
  expect(pearlHit(quiet8, { x: 0, y: 0 }, 14, true)).toBe("center");
  expect(pearlHit(quiet8, { x: 16.26 - 9, y: -16.26 + 9 }, 14, true)).toBe(1);
});

test("pearl label positions, easing curves, and morphing zoom arrows match the study", () => {
  // 8-sphere exact coordinates: top moves from 19 (quiet) to 14 (full); bottom 200 → 205
  expect(pearlLabelPosition(0, 8, 0)).toEqual({ x: 195, y: 19 });
  expect(pearlLabelPosition(0, 8, 1)).toEqual({ x: 195, y: 14 });
  expect(pearlLabelPosition(1, 8, 0.5)).toEqual({ x: 301, y: 48 });
  expect(pearlLabelPosition(2, 8, 0.5)).toEqual({ x: 327, y: 110 });
  expect(pearlLabelPosition(4, 8, 0)).toEqual({ x: 195, y: 200 });
  expect(pearlLabelPosition(4, 8, 1)).toEqual({ x: 195, y: 205 });
  // Arbitrary sphere counts stay within field bounds
  for (const count of [1, 2, 3, 5, 6, 10]) {
    for (let i = 0; i < count; i++) {
      const pos = pearlLabelPosition(i, count, 1);
      expect(pos.x).toBeGreaterThanOrEqual(44);
      expect(pos.x).toBeLessThanOrEqual(346);
      expect(pos.y).toBeGreaterThanOrEqual(14);
      expect(pos.y).toBeLessThanOrEqual(205);
    }
  }
  expect(pearlMapEase(0)).toBe(0);
  expect(pearlMapEase(1)).toBe(1);
  expect(pearlSpring(0)).toBeCloseTo(0, 6);
  expect(pearlSpring(1)).toBeCloseTo(1, 6);
  expect(pearlWindow(0.43, 0.97, 0.43)).toBe(0);
  expect(pearlWindow(0.43, 0.97, 0.97)).toBe(1);
  // Zoom arrows morph smoothly between expand (0) and collapse (1)
  expect(pearlZoomPath(0)).not.toBe(pearlZoomPath(0.5));
  expect(pearlZoomPath(0.5)).not.toBe(pearlZoomPath(1));
  expect(pearlZoomPath(0)).not.toBe(pearlZoomPath(1));
});

test("Finland 04:00 boundary, duplicate events on one day, and elapsed vs completed months", () => {
  // 2026-12-22 03:30 EET (+02:00) still belongs to Monday 2026-12-21; 04:30 is Tuesday 2026-12-22
  const lateMonday = dayOf("2026-12-22T03:30:00+02:00");
  const tuesday = dayOf("2026-12-22T04:30:00+02:00");
  expect([lateMonday, tuesday]).toEqual(["2026-12-21", "2026-12-22"]);
  const dupData: BalanceData = {
    tasks: [
      { id: "t1", status: "done", date: lateMonday, sphereIds: ["s1"] },
      { id: "t2", status: "done", date: lateMonday, sphereIds: ["s1"] },
      { id: "t3", status: "done", date: tuesday, sphereIds: ["s1"] },
      { id: "t4", status: "done", date: lateMonday, sphereIds: ["s2"] },
      { id: "t5", status: "done", date: tuesday, sphereIds: ["s2"] },
    ],
    timeEntries: [{ taskId: "t1", day: lateMonday, minutes: 30, deletedAt: null }],
    habits: [],
    habitMarks: [],
    spheres: [{ id: "s1" }, { id: "s2" }],
    today: tuesday,
  };
  const rows = wheelRows(spheres, "2026-12-21", "2026-12-27", dupData);
  // Multiple qualifying events on Monday count once
  expect(rows[0]?.active).toEqual(["2026-12-21", "2026-12-22"]);
  expect(rows[1]?.active).toEqual(["2026-12-21", "2026-12-22"]);
  // Tuesday elapsed week scales to 2, elapsed December scales to 22, completed November to 30
  expect(constellationScaleDays("2026-12-21", "2026-12-27", rows, tuesday)).toBe(2);
  expect(constellationScaleDays("2026-12-01", "2026-12-31", rows, tuesday)).toBe(22);
  expect(constellationScaleDays("2026-11-01", "2026-11-30", rows, tuesday)).toBe(30);
});
