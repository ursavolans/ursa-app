import type { Row } from "~/data/collections";
import type { Day } from "~/lib/dates";

export type Milestone = Row<"milestones">;

/** Project milestones: ordered by order, then createdAt on ties. */
export function sortMilestones(rows: Milestone[], projectId: string): Milestone[] {
  return rows
    .filter((milestone) => !milestone.deletedAt && milestone.projectId === projectId)
    .sort(
      (a, b) => (a.order ?? 0) - (b.order ?? 0) || a.createdAt.getTime() - b.createdAt.getTime(),
    );
}

export type StageState = "reached" | "current" | "ahead";
export type PathStage = { id: string; title: string; achieved: string | null; state: StageState };

/**
 * Stages in their order (#658). The chosen stage is current while it is open, otherwise the first open
 * one (#861).
 */
export function stagePath(
  project: { id: string; currentStageId?: string | null },
  rows: Milestone[],
): PathStage[] {
  const list = sortMilestones(rows, project.id);
  const open = list.filter((m) => !m.achieved);
  const current = open.find((m) => m.id === project.currentStageId) ?? open[0];
  return list.map((m) => ({
    id: m.id,
    title: m.title,
    achieved: m.achieved,
    state: m.achieved ? "reached" : m === current ? "current" : "ahead",
  }));
}

/** One stage as the form holds it until "Save". */
export type StageDraft = {
  title: string;
  achieved: Day | null;
  current: boolean;
  /** Place in the list, from 0 */
  index: number;
};

/**
 * What saving one stage writes: the stage, the new places of the others, and the current stage of the
 * project when it changes (undefined otherwise). A finished stage is never left as the current one.
 */
export function stageSave(
  rows: Milestone[],
  project: { id: string; currentStageId?: string | null },
  id: string,
  draft: StageDraft,
): {
  stage: { id: string; title: string; achieved: Day | null; order: number };
  others: { id: string; order: number }[];
  currentStageId?: string | null;
} {
  const others = sortMilestones(rows, project.id).filter((m) => m.id !== id);
  const index = Math.max(0, Math.min(draft.index, others.length));
  const orderOf = (at: number) => (at < index ? at + 1 : at + 2);
  const stored = project.currentStageId ?? null;
  const next = draft.current && !draft.achieved ? id : stored === id ? null : stored;
  return {
    stage: { id, title: draft.title.trim(), achieved: draft.achieved, order: index + 1 },
    others: others.flatMap((m, at) =>
      m.order === orderOf(at) ? [] : [{ id: m.id, order: orderOf(at) }],
    ),
    ...(next === stored ? {} : { currentStageId: next }),
  };
}
