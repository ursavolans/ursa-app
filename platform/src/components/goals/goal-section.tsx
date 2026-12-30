// Goals on the board of a year (#804), above the projects: open ones first, then what became of the
// others. A past year without goals shows nothing. Look: rows of styles/projects-list.css, goals.css.
import type { CSSProperties } from "react";
import { Icon } from "~/components/icons/icon";
import type { ProjectRow, Row } from "~/data/collections";
import { useCollection } from "~/data/use-data";
import { goalOutcome, goalProjects, goalProjectsText, goalsOfYear, goalStateIn } from "~/lib/goals";
import { currentYear, mainSphere } from "~/lib/projects";
import { FALLBACK_COLOR } from "~/lib/spheres";

export function GoalSection({
  year,
  projects,
  spheres,
  onOpen,
  onNew,
}: {
  year: number;
  projects: ProjectRow[];
  spheres: Row<"spheres">[];
  onOpen: (id: string) => void;
  onNew: () => void;
}) {
  const goals = goalsOfYear(useCollection("goals").data ?? [], year);
  const past = year < currentYear();
  if (past && !goals.length) return null;
  return (
    <section data-slot="goals">
      <div data-slot="psec-head">
        <h2>Goals</h2>
        {goals.length ? <span>{goals.length}</span> : null}
      </div>
      {goals.length ? null : <p data-slot="pempty">What do you want from {year}?</p>}
      {goals.map((goal) => {
        const state = goalStateIn(goal, year);
        const sphere = mainSphere(goal, spheres);
        const linked = goalProjectsText(goalProjects(goal, projects));
        return (
          <div
            key={goal.id}
            data-slot="prow-wrap"
            data-goal={state}
            style={{ "--p-c": sphere?.color || FALLBACK_COLOR } as CSSProperties}
          >
            <button type="button" data-slot="prow" onClick={() => onOpen(goal.id)}>
              <span data-slot="prow-icon" aria-hidden="true">
                <Icon name={state === "reached" ? "check" : "flag"} size={19} stroke={1.5} />
              </span>
              <span data-slot="prow-mid">
                <b data-slot="prow-title">{goal.title}</b>
                <span data-slot="prow-sub">
                  {state === "open"
                    ? [sphere?.title, linked].filter(Boolean).join(" · ")
                    : goalOutcome(goal, year)}
                </span>
              </span>
            </button>
          </div>
        );
      })}
      {past ? null : (
        <div data-slot="pactions" data-rule={goals.length ? "" : undefined}>
          <button type="button" onClick={onNew}>
            + New goal
          </button>
        </div>
      )}
    </section>
  );
}
