// The goals a project leads to, at the top of its Project tab (#804). Nothing without a goal: a
// project does not need one. Look: styles/goals.css.
import { useState } from "react";
import type { GoalTarget } from "~/components/goals/goal-form";
import { GoalSheet } from "~/components/goals/goal-sheet";
import { Icon } from "~/components/icons/icon";
import { useCollection } from "~/data/use-data";
import { goalOutcome, goalsOfProject, goalYear } from "~/lib/goals";

export function ProjectGoals({ projectId }: { projectId: string }) {
  const goals = goalsOfProject(useCollection("goals").data ?? [], projectId);
  const projects = useCollection("projects").data ?? [];
  const spheres = useCollection("spheres").data ?? [];
  const [target, setTarget] = useState<GoalTarget | null>(null);
  return (
    <>
      {goals.length ? (
        <div data-slot="pj-goals">
          {goals.map((goal) => (
            <button
              key={goal.id}
              type="button"
              aria-label={`Goal: ${goal.title}`}
              onClick={() => setTarget({ mode: "edit", id: goal.id })}
            >
              <Icon name="flag" size={17} stroke={1.6} />
              <span>
                <b>{goal.title}</b>
                <small>
                  {["Goal", goalYear(goal), goalOutcome(goal)].filter(Boolean).join(" · ")}
                </small>
              </span>
              <i aria-hidden="true">›</i>
            </button>
          ))}
        </div>
      ) : null}
      <GoalSheet
        target={target}
        onClose={() => setTarget(null)}
        projects={projects}
        spheres={spheres}
      />
    </>
  );
}
