// The lines about a day: what was done, shown in the day summary of Today, and the preview of a day
// under the months of the Calendar (#770).
import type { Day } from "./dates";
import { plural } from "./format";
import { habitDone, type HabitMarkRecord, type HabitRecord } from "./habits";
import { type BoardProject, type BoardTask, tasksForDay } from "./today-board";
import { loadText } from "./week-overview";

const count = (n: number, one: string) =>
  n ? `${n} ${plural(n, [one, `${one}s`, `${one}s`])}` : "";
const join = (parts: string[]) => parts.filter(Boolean).join(" · ");

const habitsText = (
  habits: readonly HabitRecord[],
  marks: ReadonlyMap<string, HabitMarkRecord>,
  day: Day,
  today: Day,
) => count(habits.filter((h) => habitDone(h, day, marks, today)).length, "habit");

/** "3 tasks · 2 habits": tasks done and habits kept; empty when there are none. */
export function doneText(
  day: Day,
  today: Day,
  tasks: readonly BoardTask[],
  habits: readonly HabitRecord[],
  marks: ReadonlyMap<string, HabitMarkRecord>,
): string {
  const done = tasks.filter((t) => !t.deletedAt && t.date === day && t.status === "done").length;
  return join([count(done, "task"), habitsText(habits, marks, day, today)]);
}

/** A past day tells what was done; today and later days tell the plan. */
export function previewFacts(
  day: Day,
  today: Day,
  tasks: readonly BoardTask[],
  projects: ReadonlyMap<string, BoardProject>,
  habits: readonly HabitRecord[],
  marks: ReadonlyMap<string, HabitMarkRecord>,
): string {
  if (day < today) return doneText(day, today, tasks, habits, marks);
  const plan = tasksForDay(tasks, projects, day);
  const text = loadText({ tasks: plan, done: plan.filter((t) => t.status === "done").length });
  return day === today ? join([text, habitsText(habits, marks, day, today)]) : text;
}

/** "Calm · 7 / 10"; with one of them only that one. */
export function stateText(mood: string | null, energy: number | null): string {
  if (energy == null) return mood ?? "No mood yet";
  return mood ? `${mood} · ${energy} / 10` : `Energy ${energy} / 10`;
}

/** The next day with a photo in the given direction; past the last one it starts over. */
export function photoStep(days: readonly Day[], from: Day, dir: 1 | -1): Day | null {
  const sorted = [...days].sort();
  if (dir < 0) sorted.reverse();
  const next = sorted.find((d) => (dir > 0 ? d > from : d < from)) ?? sorted[0];
  return next && next !== from ? next : null;
}
