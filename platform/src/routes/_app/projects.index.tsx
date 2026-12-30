import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { ListGate } from "~/components/cloud-notice";
import type { GoalTarget } from "~/components/goals/goal-form";
import { GoalSection } from "~/components/goals/goal-section";
import { GoalSheet } from "~/components/goals/goal-sheet";
import { ProjectEdit, type ProjectEditTarget } from "~/components/projects/project-edit";
import { ProjectList } from "~/components/projects/project-list";
import { ProjectRolloverSheet } from "~/components/projects/project-rollover-sheet";
import { ProjectYears } from "~/components/projects/project-years";
import { ProjectsDash } from "~/components/projects/projects-dash";
import { GlassEdge } from "~/components/shell/glass-edge";
import { Pulldown } from "~/components/shell/pulldown";
import { SkyAir, SkyArt } from "~/components/shell/sky-art";
import { useKeptState } from "~/components/shell/use-kept";
import { timeRangeQuery } from "~/data/sphere-activity";
import { collectionQuery, useCollection, waitOnServer } from "~/data/use-data";
import { projectTimeQuery } from "~/data/use-project-time";
import { addDays, today } from "~/lib/dates";
import {
  canContinue,
  currentYear,
  liveProjects,
  projectAssignedYears,
  projectYears,
  rolloverCandidates,
} from "~/lib/projects";

// Projects: years, the summary behind the panel, the list of a year, settings and year sheets.
export const Route = createFileRoute("/_app/projects/")({
  staticData: { view: "projects" },
  loader: ({ context }) => {
    const nowDay = today();
    return waitOnServer(
      Promise.all([
        context.queryClient.prefetchQuery(collectionQuery("projects")),
        context.queryClient.prefetchQuery(collectionQuery("goals")),
        context.queryClient.prefetchQuery(collectionQuery("spheres")),
        context.queryClient.prefetchQuery(collectionQuery("tasks")),
        context.queryClient.prefetchQuery(collectionQuery("milestones")),
        context.queryClient.prefetchQuery(collectionQuery("projectNotes")),
        context.queryClient.prefetchQuery(projectTimeQuery()),
        context.queryClient.prefetchQuery(timeRangeQuery(addDays(nowDay, -29), nowDay)),
      ]),
    );
  },
  component: Projects,
});

function Projects() {
  const { data: projectsData } = useCollection("projects");
  const { data: spheresData } = useCollection("spheres");
  const goals = useCollection("goals").data ?? [];
  const projects = projectsData ?? [];
  const spheres = spheresData ?? [];
  const cy = currentYear();

  const [year, setYear] = useKeptState("year", cy);
  const front = useRef<HTMLCanvasElement>(null);
  const [edit, setEdit] = useState<ProjectEditTarget>(null);
  const [goal, setGoal] = useState<GoalTarget | null>(null);
  const [rolloverOpen, setRolloverOpen] = useState(false);
  const [focusIds, setFocusIds] = useKeptState<readonly string[] | null>("waiting", null);

  const years = projectYears(
    [
      ...liveProjects(projects).flatMap((p) => projectAssignedYears(p, cy)),
      ...goals.flatMap((g) => (g.deletedAt ? [] : g.years)),
    ],
    year,
    cy,
  );
  const hasRollover = canContinue(rolloverCandidates(projects, year, cy), year, cy);

  const selectYear = (y: number) => {
    setYear(y);
    setFocusIds(null);
  };

  return (
    <section aria-label="Projects" data-main="projects">
      <SkyArt screen="projects" front={front} />
      <Pulldown
        screen="projects"
        head={
          <>
            <h1>Projects</h1>
            <ProjectYears years={years} selected={year} onSelect={selectYear} />
          </>
        }
        air={<SkyAir screen="projects" front={front} />}
        glass={<GlassEdge />}
        names={{
          closed: "Projects summary",
          open: "Back to projects",
          show: "Show projects summary",
          hide: "Hide projects summary",
        }}
        summary={
          <ProjectsDash
            year={year}
            projects={projects}
            focusIds={focusIds}
            onFocusAwaiting={(ids) => setFocusIds(ids.length ? ids : null)}
          />
        }
      >
        <ListGate
          colls={["projects", "goals", "spheres", "tasks", "milestones", "projectNotes"]}
          what="projects"
        >
          <ProjectList
            projects={projects}
            spheres={spheres}
            year={year}
            waiting={focusIds ? new Set(focusIds) : null}
            onShowAll={() => setFocusIds(null)}
            onNew={() => setEdit("new")}
            goals={
              <GoalSection
                year={year}
                projects={projects}
                spheres={spheres}
                onOpen={(id) => setGoal({ mode: "edit", id })}
                onNew={() => setGoal({ mode: "new", year })}
              />
            }
            onContinue={hasRollover && year >= cy ? () => setRolloverOpen(true) : undefined}
          />
        </ListGate>
      </Pulldown>

      <ProjectRolloverSheet
        open={rolloverOpen}
        onOpenChange={setRolloverOpen}
        year={year}
        projects={projects}
        spheres={spheres}
      />

      <GoalSheet
        target={goal}
        onClose={() => setGoal(null)}
        projects={projects}
        spheres={spheres}
      />

      <ProjectEdit
        target={edit}
        onOpenChange={(open) => {
          if (!open) setEdit(null);
        }}
        projects={projects}
        spheres={spheres}
        defaultYear={year}
      />
    </section>
  );
}
