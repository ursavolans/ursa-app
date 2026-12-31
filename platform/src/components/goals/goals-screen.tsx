// Goals of a year (#804) on a screen of their own (#816), opened by their row on the board: the open
// ones first, then what became of the others. Look: rows of styles/projects-list.css, goals.css; the
// frame of a secondary screen in secondary.css.
import { type CSSProperties, useState } from "react";
import { ListGate } from "~/components/cloud-notice";
import type { GoalTarget } from "~/components/goals/goal-form";
import { GoalSheet } from "~/components/goals/goal-sheet";
import { Icon } from "~/components/icons/icon";
import { SecondaryScroll, SecondarySky } from "~/components/shell/secondary-sky";
import { useGoBack } from "~/components/shell/use-go-back";
import { useKeptScroll } from "~/components/shell/use-kept";
import { Round } from "~/components/ui/button";
import type { ProjectRow, Row } from "~/data/collections";
import { useCollection } from "~/data/use-data";
import { goalOutcome, goalProjects, goalProjectsText, goalsOfYear, goalStateIn } from "~/lib/goals";
import { currentYear, mainSphere } from "~/lib/projects";
import { FALLBACK_COLOR } from "~/lib/spheres";

export function GoalsScreen({ year }: { year: number }) {
  const goBack = useGoBack("/projects");
  const place = useKeptScroll();
  const goals = goalsOfYear(useCollection("goals").data ?? [], year);
  const projects = useCollection("projects").data ?? [];
  const spheres = useCollection("spheres").data ?? [];
  const [target, setTarget] = useState<GoalTarget | null>(null);
  const past = year < currentYear();
  const open = goals.filter((g) => goalStateIn(g, year) === "open");
  const closed = goals.filter((g) => goalStateIn(g, year) !== "open");

  const row = (goal: Row<"goals">) => (
    <GoalRow
      key={goal.id}
      goal={goal}
      year={year}
      projects={projects}
      spheres={spheres}
      onOpen={() => setTarget({ mode: "edit", id: goal.id })}
    />
  );

  return (
    <section aria-label={`Goals ${year}`} data-sec-page="goals">
      <SecondarySky />
      <div data-slot="sec-head">
        <Round aria-label="Back" onClick={goBack}>
          <Icon name="back" size={20} stroke={1.9} />
        </Round>
        <h1>Goals · {year}</h1>
      </div>
      <div data-slot="sec-panel">
        <SecondaryScroll>
          <ListGate colls={["goals", "projects", "spheres"]} what="goals">
            <div ref={place} data-slot="goals">
              {goals.length ? null : <p data-slot="pempty">What do you want from {year}?</p>}
              {open.length ? <Heading title="Open" count={open.length} /> : null}
              {open.map(row)}
              {past ? null : (
                <div data-slot="pactions" data-rule={open.length ? "" : undefined}>
                  <button type="button" onClick={() => setTarget({ mode: "new", year })}>
                    + New goal
                  </button>
                </div>
              )}
              {closed.length ? <Heading title="Closed" count={closed.length} /> : null}
              {closed.map(row)}
            </div>
          </ListGate>
        </SecondaryScroll>
      </div>
      <GoalSheet
        target={target}
        onClose={() => setTarget(null)}
        projects={projects}
        spheres={spheres}
      />
    </section>
  );
}

function Heading({ title, count }: { title: string; count: number }) {
  return (
    <div data-slot="psec-head">
      <h2>{title}</h2>
      <span>{count}</span>
    </div>
  );
}

function GoalRow({
  goal,
  year,
  projects,
  spheres,
  onOpen,
}: {
  goal: Row<"goals">;
  year: number;
  projects: ProjectRow[];
  spheres: Row<"spheres">[];
  onOpen: () => void;
}) {
  const state = goalStateIn(goal, year);
  const sphere = mainSphere(goal, spheres);
  const linked = goalProjectsText(goalProjects(goal, projects));
  return (
    <div
      data-slot="prow-wrap"
      data-goal={state}
      style={{ "--p-c": sphere?.color || FALLBACK_COLOR } as CSSProperties}
    >
      <button type="button" data-slot="prow" onClick={onOpen}>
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
}
