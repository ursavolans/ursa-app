// The parts of a large screen that stand still on every route (#525): the list of Today and the projects,
// a shelf of cards in portrait, and the imprint of the day on the water. A phone never loads this file.
// Behavior: docs/design-spec.md, 2.4. Look: docs/design-reference.md, "Large screens";
// styles/large-screen.css.
import { Link, useParams } from "@tanstack/react-router";
import { type CSSProperties, type ReactNode, useMemo, useState, useSyncExternalStore } from "react";
import { Icon } from "~/components/icons/icon";
import { ProjectListRow } from "~/components/projects/project-card";
import { DayPhoto } from "~/components/today/day-photo";
import { DaySummary } from "~/components/today/day-summary";
import { useAutoshift } from "~/data/use-autoshift";
import { useCollection } from "~/data/use-data";
import { useTodayBoard } from "~/data/use-today-board";
import { type Day, today } from "~/lib/dates";
import { nextStepCaption, todayCaption } from "~/lib/large-screen";
import { activeProjects, currentYear } from "~/lib/projects";
import { onShownDay, peekShownDay, showToday } from "~/lib/show-today";
import { FALLBACK_COLOR } from "~/lib/spheres";

export default function LargeShell(): ReactNode {
  return (
    <>
      <LargeList />
      <DayOnWater />
    </>
  );
}

function LargeList() {
  const day = today();
  const board = useTodayBoard(day);
  const projects = useCollection("projects").data;
  const { projectId } = useParams({ strict: false });
  const { inFocus, rest } = useMemo(() => activeProjects(projects, currentYear()), [projects]);
  // The list counts the tasks of today, also when Today itself has not been opened
  useAutoshift();

  return (
    <nav data-slot="ls-list" aria-label="Today and projects">
      <div data-slot="ls-scroll">
        <div data-slot="prow-wrap" style={{ "--p-c": "var(--accent)" } as CSSProperties}>
          <Link to="/" activeOptions={{ exact: true }} data-slot="prow" onClick={() => showToday()}>
            <span data-slot="prow-icon" aria-hidden="true">
              <Icon name="modeParts" size={19} stroke={1.55} />
            </span>
            <span data-slot="prow-mid">
              <b data-slot="prow-title">Today</b>
              {board.loading ? null : (
                <span data-slot="prow-sub">{todayCaption(board.tasks, board.projects, day)}</span>
              )}
            </span>
          </Link>
        </div>
        {[...inFocus, ...rest].map((p) => (
          <ProjectListRow
            key={p.id}
            project={p}
            color={board.projects.get(p.id)?.color ?? FALLBACK_COLOR}
            sub={board.loading ? null : nextStepCaption(p, board.tasks)}
            // From one project to another "Back" does not walk through all that were looked at
            list={{ current: p.id === projectId, replace: projectId !== undefined }}
          />
        ))}
      </div>
    </nav>
  );
}

/** The day that Today shows, on every other screen today. */
function DayOnWater() {
  const shown = useSyncExternalStore(onShownDay, peekShownDay, () => null) as Day | null;
  const day = shown ?? today();
  const board = useTodayBoard(day);
  const [photoDay, setPhotoDay] = useState<Day | null>(null);
  return (
    <div data-slot="ls-water">
      <DaySummary
        day={day}
        tasks={board.tasks}
        habits={board.habits}
        habitMarks={board.habitMarksById}
        projects={board.projects}
        spheres={board.spheres}
        onOpenPhoto={() => setPhotoDay(day)}
      />
      <DayPhoto day={photoDay} onClose={() => setPhotoDay(null)} />
    </div>
  );
}
