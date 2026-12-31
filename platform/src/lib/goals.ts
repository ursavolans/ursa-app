// Goals of a year (#804): what the person wants, above the projects that lead there. A goal has no
// deadline and no percentage, and only the person closes it.
import type { Draft } from "~/data/collections";
import { dayOf } from "./dates";
import { dayMonth } from "./format";
import { statusOf } from "./projects";

export const GOAL_STATUSES = ["open", "reached", "let_go"] as const;
export type GoalStatus = (typeof GOAL_STATUSES)[number];

export type GoalLike = {
  id: string;
  title: string;
  why: string;
  /** Every year the goal belongs to; the latest one is where it lives now */
  years: number[];
  status: GoalStatus;
  closedAt: Date | string | null;
  projectIds: string[];
  sphereIds: string[];
  order: number | null;
  createdAt: Date | string;
  deletedAt: Date | string | null;
};
type LinkedProject = {
  id: string;
  title: string;
  status?: string | null;
  deletedAt?: Date | string | null;
};

const PROJECT_TITLE_MAX = 80;

export const goalYear = (goal: Pick<GoalLike, "years">): number => Math.max(...goal.years);

/** How a goal stands on the board of one year: carried into a later one, it is no longer open there. */
export function goalStateIn(goal: GoalLike, year: number): GoalStatus | "continued" {
  return goalYear(goal) > year ? "continued" : goal.status;
}

/** Goals of a board: the open ones first, each part in the order they were written down. */
export function goalsOfYear<T extends GoalLike>(goals: readonly T[], year: number): T[] {
  const rank = (g: T) => (goalStateIn(g, year) === "open" ? 0 : 1);
  return goals
    .filter((g) => !g.deletedAt && g.years.includes(year))
    .sort(
      (a, b) =>
        rank(a) - rank(b) ||
        (a.order ?? 0) - (b.order ?? 0) ||
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    );
}

/** A number for the text, evenly spread: FNV-1a with a last mixing. */
function hashOf(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
}

/**
 * The line under "Goals" on the board of a year (#816): the names of the open goals in the order of
 * this draw, so every opening of Projects leads with another one. A goal keeps its place in a draw
 * whatever happens to the others. Without open goals, what became of them; null without goals.
 */
export function goalsLine(goals: readonly GoalLike[], year: number, draw: number): string | null {
  const all = goalsOfYear(goals, year);
  if (!all.length) return null;
  const open = all
    .filter((g) => goalStateIn(g, year) === "open")
    .map((g) => ({ title: g.title, place: hashOf(`${draw}:${g.id}`) }))
    .sort((a, b) => a.place - b.place);
  if (open.length) return open.map((g) => g.title).join(" · ");
  const count = (state: string) => all.filter((g) => goalStateIn(g, year) === state).length;
  return (
    [
      [count("reached"), "reached"],
      [count("continued"), "continued"],
      [count("let_go"), "let go"],
    ] as const
  )
    .filter(([n]) => n)
    .map(([n, name]) => `${n} ${name}`)
    .join(" · ");
}

/** The projects a goal leads to, without the deleted ones. */
export function goalProjects<T extends LinkedProject>(
  goal: Pick<GoalLike, "projectIds">,
  projects: readonly T[],
): T[] {
  return goal.projectIds.flatMap((id) => projects.find((p) => p.id === id && !p.deletedAt) ?? []);
}

/** The goals a project belongs to, whatever their year; the latest year first. */
export function goalsOfProject<T extends GoalLike>(goals: readonly T[], projectId: string): T[] {
  return goals
    .filter((g) => !g.deletedAt && g.projectIds.includes(projectId))
    .sort((a, b) => goalYear(b) - goalYear(a) || (a.order ?? 0) - (b.order ?? 0));
}

/** "No project yet", or how many projects there are and how many of them are completed. */
export function goalProjectsText(projects: readonly LinkedProject[]): string {
  if (!projects.length) return "No project yet";
  const done = projects.filter((p) => statusOf(p as never) === "done").length;
  const count = `${projects.length} ${projects.length === 1 ? "project" : "projects"}`;
  return done ? `${count} · ${done} completed` : count;
}

/** "Reached · 3 Nov", "Let go · 3 Nov", "Continued into 2028"; nothing for an open goal. */
export function goalOutcome(goal: GoalLike, year = goalYear(goal)): string {
  const state = goalStateIn(goal, year);
  if (state === "open") return "";
  if (state === "continued")
    return `Continued into ${Math.min(...goal.years.filter((y) => y > year))}`;
  const day = goal.closedAt ? dayMonth(dayOf(goal.closedAt)) : "";
  return [state === "reached" ? "Reached" : "Let go", day].filter(Boolean).join(" · ");
}

/** The year an open goal can go on into, or null while its own year is still ahead. */
export function goalNextYear(goal: Pick<GoalLike, "years">, cy: number): number | null {
  const latest = goalYear(goal);
  return latest > cy ? null : Math.max(latest + 1, cy);
}

/** The goal moves to another year; the boards it was continued from keep it. */
export function moveGoalYears(years: readonly number[], year: number): number[] {
  const latest = Math.max(...years);
  return [...years.filter((y) => y !== latest && y < year), year].sort((a, b) => a - b);
}

/** Name and vision of a project made from a goal; a name that is too long goes whole into the vision. */
export function goalProjectText(goal: { title: string; why: string }): {
  title: string;
  vision: string;
} {
  const title = goal.title.trim();
  const why = goal.why.trim();
  if (title.length <= PROJECT_TITLE_MAX) return { title, vision: why };
  const end = title.slice(0, PROJECT_TITLE_MAX + 1).search(/\s\S*$/);
  return {
    title: title.slice(0, end > 0 ? end : PROJECT_TITLE_MAX).trim(),
    vision: [title, why].filter(Boolean).join("\n\n"),
  };
}

export type GoalDraft = Draft<"goals">;
