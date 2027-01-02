// Plan dots of the day strip (#67, #656, #896): future days only (owner decision of 2027-01-02).
// Habits, cancelled and deleted tasks, done tasks and tasks of inactive projects do not count.
// Repeating tasks (#84) do not light the dot (owner decision of 2026-12-02).
import type { Day } from "./dates";

export type PlanTask = {
  deletedAt: Date | string | null;
  status: string;
  date: string | null | undefined;
  projectId?: string | null;
  /** Repeat rule (#84): repeating tasks never trigger day dots. */
  repeat?: unknown;
};

export type PlanProject = {
  id: string;
  deletedAt: Date | string | null;
  status: string;
};

/** Task in a frozen, done, or closed project is hidden from Today. */
export function isInactiveTask(
  task: PlanTask,
  projects: ReadonlyMap<string, PlanProject>,
): boolean {
  if (!task.projectId) return false;
  const p = projects.get(task.projectId);
  return !!p && !p.deletedAt && !!p.status && p.status !== "active";
}

/**
 * Days with a plan dot: future days (`date > today`) that have at least one open task.
 * Past days and today never show a dot.
 */
export function planDays(
  tasks: readonly PlanTask[],
  projects: readonly PlanProject[],
  today: Day,
): Set<Day> {
  const byId = new Map(projects.map((p) => [p.id, p]));
  const out = new Set<Day>();
  for (const t of tasks) {
    if (t.deletedAt || !t.date || t.date <= today || t.repeat || isInactiveTask(t, byId)) continue;
    if (t.status === "open") out.add(t.date);
  }
  return out;
}
