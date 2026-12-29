// Pure month calendar logic (#110): strip months and Monday-first month grid.
// Days go through dates.ts (day rollover at 04:00 Finland time); only month arithmetic lives here.
import { type Day, addDays, isDay, monthOf, weekday } from "./dates";

/** Month string formatted as "2026-12", matching monthOf. */
export type Month = string;

/** Month offset by n months: addMonths("2026-12", 1) → "2027-01". */
export function addMonths(month: Month, n: number): Month {
  const total = Number(month.slice(0, 4)) * 12 + Number(month.slice(5, 7)) - 1 + n;
  const year = Math.floor(total / 12);
  const m = total - year * 12 + 1;
  return `${String(year).padStart(4, "0")}-${String(m).padStart(2, "0")}`;
}

/** All days of a month in order. */
export function monthDays(month: Month): Day[] {
  const out: Day[] = [];
  for (let d = `${month}-01`; monthOf(d) === month; d = addDays(d, 1)) out.push(d);
  return out;
}

export type MonthGrid = {
  /** Leading empty cells before the 1st: weeks start on Monday. */
  lead: number;
  days: Day[];
  /** Number of week rows in the grid. */
  rows: number;
};

/** Month grid: 7 columns, Monday first. */
export function monthGrid(month: Month): MonthGrid {
  const days = monthDays(month);
  const lead = weekday(days[0]!);
  return { lead, days, rows: Math.ceil((lead + days.length) / 7) };
}

/** Earliest valid day from a list; empty and invalid values are skipped. */
export function earliestDay(days: Iterable<string | null | undefined>): Day | null {
  let first: Day | null = null;
  for (const d of days) {
    if (isDay(d) && (first === null || d < first)) first = d;
  }
  return first;
}

/** Whole years shown before and after the present one. */
const YEARS_AROUND = 2;

/**
 * Months of the feed: whole years, two before and two after the present one (#776), or more when the
 * earliest record or the selected day lies outside them.
 */
export function calendarMonths({
  earliest,
  today,
  selected,
}: {
  earliest: Day | null;
  today: Day;
  selected: Day;
}): Month[] {
  const yearOf = (day: Day) => Number(day.slice(0, 4));
  const now = yearOf(today);
  const from = Math.min(now - YEARS_AROUND, yearOf(selected), yearOf(earliest ?? today));
  const to = Math.max(now + YEARS_AROUND, yearOf(selected));
  const first = `${String(from).padStart(4, "0")}-01`;
  return Array.from({ length: (to - from + 1) * 12 }, (_, i) => addMonths(first, i));
}
