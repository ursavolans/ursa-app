// Large screen (#525): when it applies and what its list says. The layout is styles/large-screen.css, the
// parts are components/shell/large-shell.tsx. Behavior: docs/design-spec.md, 2.4.
import type { ProjectRow } from "~/data/collections";
import { clockTime, type Day, today } from "./dates";
import { nextTask } from "./projects-dash";
import { partOfTime } from "./task-time";
import {
  type BoardProject,
  type BoardTask,
  type PartKey,
  prepareGroups,
  tasksForDay,
} from "./today-board";

/** From 744 × 600 px; the same condition as in styles/large-screen.css */
export const LARGE_SCREEN = "(min-width: 46.5em) and (min-height: 37.5em)";

const nameOf = (title: string) => title.trim() || "Untitled";

/** Second line of Today: "4 left · Water seedlings", in the order of the parts of the day. */
export function todayCaption(
  tasks: readonly BoardTask[],
  projects: ReadonlyMap<string, BoardProject>,
  day: Day,
): string {
  const open = tasksForDay(tasks, projects, day).filter((t) => t.status !== "done");
  if (!open.length) return "All done";
  const next = prepareGroups("parts", open, day, [], projects).flatMap((g) => g.items)[0]!;
  return `${open.length} left · ${nameOf(next.title)}`;
}

/** The part of the day it is now; none on any day but today. */
export function currentPart(day: Day, now: number): PartKey | null {
  return today(now) === day ? partOfTime(clockTime(now)) : null;
}

/** Second line of a project: "Next · Water seedlings". */
export function nextStepCaption(
  project: Pick<ProjectRow, "id" | "nextTaskId">,
  tasks: readonly BoardTask[],
): string {
  const next = nextTask(project, tasks);
  return next ? `Next · ${nameOf(next.title)}` : "Choose the next step";
}
