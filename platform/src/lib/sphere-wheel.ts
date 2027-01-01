// Spheres balance for a week or a month (#544): rows, Stars geometry, period and the activity hairline.
// Active days: done task, marked habit, or ≥ 15 minutes. The distance of a star and the length of a
// hairline segment both mean active days, never a share of time.
import { balanceActiveDays, type BalanceData } from "./balance";
import { addDays, type Day, diffDays, monthOf, today, weekStart } from "./dates";
import { MONTHS, dayMonth } from "./format";

export type WheelSphere = { id: string; title: string; color: string; icon?: string | null };

export type WheelRow = WheelSphere & {
  /** Active days in the period, in calendar order */
  active: readonly Day[];
};

export function wheelRows(
  spheres: readonly WheelSphere[],
  from: Day,
  to: Day,
  data: BalanceData,
): WheelRow[] {
  return spheres.map((s) => ({ ...s, active: balanceActiveDays(s.id, from, to, data) }));
}

export type WeekMark = "active" | "quiet" | "ahead";

/** The days of the shown week of one sphere, Monday first: the same active days that move its star. */
export function weekMarks(row: WheelRow, from: Day, nowDay: Day = today()): WeekMark[] {
  return Array.from({ length: 7 }, (_, i) => {
    const day = addDays(from, i);
    return row.active.includes(day) ? "active" : day > nowDay ? "ahead" : "quiet";
  });
}

export function activeDaysLabel(days: number): string {
  if (days === 0) return "No days logged";
  return days === 1 ? "1 active day" : `${days} active days`;
}

export type PeriodKind = "week" | "month";

/** Chart geometry shared by the constellation and its tests. */
export const STAR_CENTER = 100;
export const STAR_RADIUS = 98;
/** A sphere without active days rests here; every day active reaches the outer ring. */
export const STAR_QUIET = 24;

/**
 * Denominator for constellation distances: full period length for past/future periods, or elapsed
 * days so far when viewing the current in-progress week/month so stars expand naturally from day 1.
 */
export function constellationScaleDays(
  from: Day,
  to: Day,
  rows: readonly WheelRow[],
  nowDay: Day = today(),
): number {
  const total = Math.max(1, diffDays(from, to) + 1);
  const maxActive = rows.reduce((best, r) => Math.max(best, r.active.length), 0);
  if (nowDay >= from && nowDay <= to) {
    const elapsed = Math.max(1, diffDays(from, nowDay) + 1);
    return Math.min(total, Math.max(elapsed, maxActive));
  }
  return Math.max(total, maxActive);
}

export function periodContaining(kind: PeriodKind, day: Day): { from: Day; to: Day } {
  if (kind === "week") {
    const from = weekStart(day);
    return { from, to: addDays(from, 6) };
  }
  const from = `${monthOf(day)}-01` as Day;
  const nextFirst = `${monthOf(addDays(from, 31))}-01` as Day;
  return { from, to: addDays(nextFirst, -1) };
}

/** Move by whole weeks or calendar months. `from` is the first day of the current period. */
export function shiftPeriod(kind: PeriodKind, from: Day, delta: number): { from: Day; to: Day } {
  if (delta === 0) return periodContaining(kind, from);
  if (kind === "week") return periodContaining("week", addDays(from, delta * 7));
  let cursor = from;
  const step = delta > 0 ? 1 : -1;
  for (let i = 0; i < Math.abs(delta); i++) {
    const bounds = periodContaining("month", cursor);
    cursor = step > 0 ? addDays(bounds.to, 1) : addDays(bounds.from, -1);
  }
  return periodContaining("month", cursor);
}

/** A week is "14–20 Dec" or "28 Dec – 3 Jan"; a month is "December", with the year when it is another one. */
export function periodLabel(kind: PeriodKind, from: Day, to: Day, nowDay: Day = today()): string {
  const year = from.slice(0, 4);
  if (kind === "month") {
    const name = MONTHS[Number(from.slice(5, 7)) - 1] ?? "";
    return year === nowDay.slice(0, 4) ? name : `${name} ${year}`;
  }
  return monthOf(from) === monthOf(to)
    ? `${Number(from.slice(8))}–${dayMonth(to)}`
    : `${dayMonth(from)} – ${dayMonth(to)}`;
}

export type ActivityBand = { id: string; title: string; color: string; weight: number };

/** Hairline weights from active days, in sphere order. Empty when the period has no activity. */
export function activityBands(rows: readonly WheelRow[]): ActivityBand[] {
  return rows
    .filter((r) => r.active.length > 0)
    .map((r) => ({ id: r.id, title: r.title, color: r.color, weight: r.active.length }));
}

export type StarPoint = { id: string; a: number; r: number; x: number; y: number };

/** Rounded: server and browser engines differ in the last digit of cos and hypot, which breaks hydration. */
export const chartUnit = (v: number) => Math.round(v * 100) / 100;

export function starAt(id: string, a: number, r: number): StarPoint {
  const x = chartUnit(STAR_CENTER + r * Math.cos(a));
  const y = chartUnit(STAR_CENTER + r * Math.sin(a));
  return { id, a, r, x, y };
}

/** Constellation layout: a fixed direction per sphere (sphere order), distance = active days. */
export function starPoints(rows: readonly WheelRow[], totalDays: number): StarPoint[] {
  return rows.map((row, i) => {
    const t = Math.min(1, row.active.length / Math.max(1, totalDays));
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / rows.length;
    return starAt(row.id, a, STAR_QUIET + (STAR_RADIUS - STAR_QUIET) * t);
  });
}

const HANDLE_LIMIT = 0.5; // A curve handle never exceeds this share of the shorter adjacent segment
const coord = (v: number) => v.toFixed(2);

/** Straight outline through the stars (Celestial Atlas); closed from three stars on. */
export function starOutline(points: readonly StarPoint[]): string {
  if (points.length < 2) return "";
  const d = points.map((p) => `${coord(p.x)} ${coord(p.y)}`).join("L");
  return `M${d}${points.length > 2 ? "Z" : ""}`;
}

/**
 * Smooth closed curve through the stars (the light veil of Frosted Light): one cubic segment per pair
 * of neighbours, Catmull-Rom tangents clamped so close stars near the quiet centre never loop.
 * Two stars give one straight segment.
 */
export function starVeil(points: readonly StarPoint[]): string {
  const n = points.length;
  if (n < 3) return starOutline(points);
  const at = (i: number) => points[(i + n) % n]!;
  const dist = (p: StarPoint, q: StarPoint) => Math.hypot(q.x - p.x, q.y - p.y);
  // Tangent handle at point i, scaled to fit both neighbouring segments
  const handle = (i: number) => {
    const prev = at(i - 1);
    const next = at(i + 1);
    const hx = (next.x - prev.x) / 5.5;
    const hy = (next.y - prev.y) / 5.5;
    const len = Math.hypot(hx, hy);
    const limit = HANDLE_LIMIT * Math.min(dist(prev, at(i)), dist(at(i), next));
    const k = len > limit && len > 0 ? limit / len : 1;
    return { x: hx * k, y: hy * k };
  };
  let d = `M${coord(at(0).x)} ${coord(at(0).y)}`;
  for (let i = 0; i < n; i++) {
    const p = at(i);
    const q = at(i + 1);
    const hp = handle(i);
    const hq = handle(i + 1);
    d += `C${coord(p.x + hp.x)} ${coord(p.y + hp.y)} ${coord(q.x - hq.x)} ${coord(q.y - hq.y)} ${coord(q.x)} ${coord(q.y)}`;
  }
  return `${d}Z`;
}

type Point = { x: number; y: number };

const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
const smooth01 = (x: number) => {
  const c = clamp01(x);
  return c * c * (3 - 2 * c);
};

/** Windowed smoothstep over [a, b]. */
export const pearlWindow = (a: number, b: number, t: number) => smooth01((t - a) / (b - a));

/** Critically damped spring used for selection, emblem reveal, and period transitions. */
export function pearlSpring(t: number, n = 7.6): number {
  const c = clamp01(t);
  return (
    1 - ((1 + n * c) * Math.exp(-n * c) - (1 + n) * Math.exp(-n)) / (1 - (1 + n) * Math.exp(-n))
  );
}

/** Expand/collapse map easing curve matching the approved study. */
export const pearlMapEase = (t: number) => {
  const c = clamp01(t);
  return 1 - (1 - c) ** 3 * (1 + 2.15 * c);
};

/** Continuous morph path for the expand/collapse diagonal arrows as phase moves 0 → 1. */
export function pearlZoomPath(phase: number): string {
  const p = clamp01(phase);
  const tail = 7 - 14 * p;
  const f = (n: number) => Number(n.toFixed(2));
  return `M14 10l7-7m${f(-7 * p)} ${f(7 * p)}h${f(-tail)}m${f(tail)} 0v${f(tail)}M10 14l-7 7m${f(7 * p)} ${f(-7 * p)}h${f(tail)}m${f(-tail)} 0v${f(-tail)}`;
}

export function pearlPoints(fractions: number[]) {
  return fractions.map((fraction, i) => {
    const angle = (2 * Math.PI * i) / fractions.length;
    const radius = 23 + 31 * clamp01(fraction);
    return { x: Math.sin(angle) * radius, y: -Math.cos(angle) * radius };
  });
}

const LABELS_8: readonly (readonly [number, number])[] = [
  [195, 14],
  [301, 48],
  [327, 110],
  [301, 172],
  [195, 205],
  [89, 172],
  [63, 110],
  [89, 48],
];

/** Target position in 390×218 field coordinates for an expanded constellation label. */
export function pearlLabelPosition(index: number, count: number, fraction: number): Point {
  const push = 1 - pearlWindow(0.65, 1, fraction);
  if (count === 8) {
    const [lx, baseY] = LABELS_8[index]!;
    const shift = (index === 0 ? 1 : index === 4 ? -1 : 0) * 5 * push;
    return { x: lx, y: baseY + shift };
  }
  const a = (2 * Math.PI * index) / Math.max(1, count);
  const sx = Math.sin(a);
  const sy = -Math.cos(a);
  const rx = 132 + 18 * Math.abs(Math.sin(2 * a));
  const ry = 91;
  const shift = Math.abs(sy) > 0.85 ? Math.sign(sy) * 5 * (1 - push) : 0;
  return {
    x: Math.max(44, Math.min(346, 195 + sx * rx)),
    y: Math.max(14, Math.min(205, 110 + sy * ry + shift)),
  };
}

// Work in the painted map's coordinates, including intermediate frames.
// Star hit targets are circular (radius = 22 screen px mapped into local units) so diagonal
// squares never steal taps from the constellation center.
export function pearlHit(
  points: Point[],
  { x, y }: Point,
  radius: number,
  active: boolean,
): number | "center" | null {
  let nearest = -1,
    distance = Infinity,
    inside = false;
  for (const [i, p] of points.entries()) {
    const dx = x - p.x,
      dy = y - p.y,
      d = Math.hypot(dx, dy);
    if (d <= radius && d < distance) {
      nearest = i;
      distance = d;
    }
    const q = points[(i + 1) % points.length]!;
    if (p.y > y !== q.y > y && x < p.x + ((q.x - p.x) * dy) / (q.y - p.y)) inside = !inside;
  }
  if (nearest >= 0) return nearest;
  if (!active || points.length < 2) return null;
  const edge = points.some((p, i) => {
    const q = points[(i + 1) % points.length]!,
      dx = q.x - p.x,
      dy = q.y - p.y,
      lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return false;
    const t = clamp01(((x - p.x) * dx + (y - p.y) * dy) / lenSq);
    return Math.hypot(p.x + t * dx - x, p.y + t * dy - y) <= 0.5;
  });
  return edge || inside ? "center" : null;
}
