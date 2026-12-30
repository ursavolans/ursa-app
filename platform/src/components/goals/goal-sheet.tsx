// The sheet of a goal (#804) with what follows "→ Project": New project filled in from the goal and
// linked to it once it is saved. "Cancel" there leaves the goal as it was.
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { GoalForm, type GoalTarget, type GrowingGoal } from "~/components/goals/goal-form";
import { ProjectEdit } from "~/components/projects/project-edit";
import { SheetFrame } from "~/components/ui/sheet";
import type { ProjectRow, Row } from "~/data/collections";
import { collectionQuery, useRecords } from "~/data/use-data";
import { goalProjectText } from "~/lib/goals";
import { currentYear } from "~/lib/projects";

export function GoalSheet({
  target,
  onClose,
  projects,
  spheres,
}: {
  target: GoalTarget | null;
  onClose: () => void;
  projects: ProjectRow[];
  spheres: Row<"spheres">[];
}) {
  const qc = useQueryClient();
  const goals = useRecords("goals");
  // The content stays while the sheet slides away; every opening starts anew
  const [shown, setShown] = useState<{ target: GoalTarget | null; n: number }>({
    target: null,
    n: 0,
  });
  if (target && target !== shown.target) setShown({ target, n: shown.n + 1 });
  const [growing, setGrowing] = useState<{ goal: GrowingGoal; n: number; open: boolean } | null>(
    null,
  );
  const goal = growing?.goal;

  const link = (goalId: string, projectId: string) => {
    // Read now: the goal may have changed while New project was open
    const now = qc.getQueryData(collectionQuery("goals").queryKey)?.find((g) => g.id === goalId);
    if (now) goals.save({ id: goalId, projectIds: [...now.projectIds, projectId] });
  };

  return (
    <>
      <SheetFrame
        open={target !== null}
        onOpenChange={(open) => !open && onClose()}
        split
        className="max-h-sheet-task"
      >
        {shown.target ? (
          <GoalForm
            key={shown.n}
            target={shown.target}
            projects={projects}
            spheres={spheres}
            onProject={(next) =>
              setGrowing((prev) => ({ goal: next, n: (prev?.n ?? 0) + 1, open: true }))
            }
            onClose={onClose}
          />
        ) : null}
      </SheetFrame>
      <ProjectEdit
        key={growing?.n ?? 0}
        target={growing?.open ? "new" : null}
        onOpenChange={(open) => !open && setGrowing((prev) => prev && { ...prev, open: false })}
        projects={projects}
        spheres={spheres}
        defaultYear={goal?.year ?? currentYear()}
        defaultSphereIds={goal?.sphereIds}
        from={
          goal
            ? {
                key: `goal:${goal.id}`,
                ...goalProjectText(goal),
                onCreated: (projectId) => link(goal.id, projectId),
              }
            : undefined
        }
      />
    </>
  );
}
