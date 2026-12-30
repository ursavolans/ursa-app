// Large screen (#525): when it applies and what its list says. The layout is styles/large-screen.css, the
// parts are components/shell/large-shell.tsx. Behavior: docs/design-spec.md, 2.4.
import type { ProjectRow } from "~/data/collections";
import type { Day } from "./dates";
import { nextTask } from "./projects-dash";
import { type BoardProject, type BoardTask, prepareGroups, tasksForDay } from "./today-board";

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

/** Second line of a project: "Next · Water seedlings". */
export function nextStepCaption(
  project: Pick<ProjectRow, "id" | "nextTaskId">,
  tasks: readonly BoardTask[],
): string {
  const next = nextTask(project, tasks);
  return next ? `Next · ${nameOf(next.title)}` : "Choose the next step";
}
