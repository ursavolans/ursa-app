// The parts of a large screen that stand still on every route (#525): the list of Today and the projects,
// a shelf of cards in portrait, and the imprint of the day on the water. A phone never loads this file.
// Behavior: docs/design-spec.md, 2.4. Look: docs/design-reference.md, "Large screens";
// styles/large-screen.css.
import { Link, useLocation, useParams } from "@tanstack/react-router";
import {
  type CSSProperties,
  type ReactNode,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Icon, PickIcon } from "~/components/icons/icon";
import type { PickIconName } from "~/components/icons/paths";
import { useCoverTone } from "~/components/projects/use-cover-tone";
import { DayPhoto } from "~/components/today/day-photo";
import { DaySummary } from "~/components/today/day-summary";
import type { ProjectRow } from "~/data/collections";
import { useAutoshift } from "~/data/use-autoshift";
import { useCollection } from "~/data/use-data";
import { useTodayBoard } from "~/data/use-today-board";
import { type Day, today } from "~/lib/dates";
import { projectLine, todayCaption } from "~/lib/large-screen";
import { plateOf } from "~/lib/project-plate";
import { activeProjects, currentYear, okCover } from "~/lib/projects";
import { onShownDay, peekShownDay, showToday } from "~/lib/show-today";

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
  const shown = useMemo(() => {
    const { inFocus, rest } = activeProjects(projects, currentYear());
    return [...inFocus, ...rest];
  }, [projects]);
  const scroller = useListPlace(shown.map((p) => p.id).join(), projectId);
  // The list counts the tasks of today, also when Today itself has not been opened
  useAutoshift();

  return (
    <nav data-slot="ls-list" aria-label="Today and projects">
      <div ref={scroller} data-slot="ls-scroll">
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
        <div data-slot="ls-cards">
          {shown.map((p) => (
            <ProjectPictureCard
              key={p.id}
              project={p}
              line={board.loading ? null : projectLine(p, board.tasks, day)}
              current={p.id === projectId}
              // From one project to another "Back" does not walk through all that were looked at
              replace={projectId !== undefined}
            />
          ))}
        </div>
      </div>
    </nav>
  );
}

/**
 * The open project stays in view, on a shelf in its middle. `data-more` stands on the list while its last
 * card is not whole in view: only then the edge dissolves.
 */
function useListPlace(ids: string, projectId: string | undefined) {
  const scroller = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();

  const placed = useRef(false);
  useLayoutEffect(() => {
    const list = scroller.current!;
    const reveal = (behavior: ScrollBehavior) =>
      list
        .querySelector('[aria-current="page"]')
        ?.scrollIntoView({ block: "nearest", inline: "center", behavior });
    // A chosen card glides to its place; at the opening and when the window turns it already stands there
    const still = !placed.current || matchMedia("(prefers-reduced-motion: reduce)").matches;
    reveal(still ? "instant" : "smooth");
    placed.current = ids !== "";
    let width = list.clientWidth;
    const size = new ResizeObserver(() => {
      if (list.clientWidth === width) return;
      width = list.clientWidth;
      reveal("instant");
    });
    size.observe(list);
    return () => size.disconnect();
    // The address changes before the open project does, so both are followed
  }, [pathname, projectId, ids]);

  useLayoutEffect(() => {
    const list = scroller.current!;
    const last = list.querySelector('[data-slot="ls-card"]:last-child');
    if (!last) return list.removeAttribute("data-more");
    const seen = new IntersectionObserver(
      ([entry]) => list.toggleAttribute("data-more", entry!.intersectionRatio < 0.98),
      { threshold: [0, 0.98, 1] },
    );
    seen.observe(last);
    return () => seen.disconnect();
  }, [ids]);

  return scroller;
}

/** A project of the list: its photo or the drawing of its plate under a veil, the icon, the name and one line. */
function ProjectPictureCard({
  project,
  line,
  current,
  replace,
}: {
  project: ProjectRow;
  line: { text: string; late: boolean } | null;
  current: boolean;
  replace: boolean;
}) {
  const own = okCover(project.cover);
  const { failed } = useCoverTone(own ? project.cover : null);
  const photo = own && !failed;
  return (
    <Link
      to="/projects/$projectId"
      params={{ projectId: project.id }}
      replace={replace}
      data-slot="ls-card"
      aria-current={current ? "page" : undefined}
    >
      <span
        data-slot="ls-card-picture"
        data-plate={photo ? undefined : plateOf(project.id)}
        style={photo ? { backgroundImage: `url("${project.cover}")` } : undefined}
        aria-hidden="true"
      />
      <PickIcon name={(project.icon as PickIconName) || "star"} size={22} stroke={1.6} />
      <b>{project.title || "Untitled"}</b>
      {line ? <span data-late={line.late ? "" : undefined}>{line.text}</span> : null}
    </Link>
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
