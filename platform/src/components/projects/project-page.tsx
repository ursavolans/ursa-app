// A project on a large screen: one page without tabs (#844). Left the next step, the tasks and the
// history, right what the project is for. A phone lays the same sections out in project-tab.tsx.
// Target: docs/design-reference.md, "Project on the surface". Look: styles/large-screen.css.
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ProjectGoals } from "~/components/goals/project-goals";
import { ProjectCover } from "~/components/projects/project-head";
import {
  HistoryDays,
  historyEmpty,
  type ProjectHistoryProps,
} from "~/components/projects/project-history-tab";
import { ProjectLinksTab } from "~/components/projects/project-links-tab";
import {
  PinnedSection,
  ProjectHabits,
  type ProjectSections,
  ProjectTaskRow,
  ResultsSection,
  VisionSection,
} from "~/components/projects/project-sections";
import { ProjectStages } from "~/components/projects/project-stages";
import { ProjectStatusMenu } from "~/components/projects/project-status-menu";
import { LIT_JUMP, LIT_NEW, showEntry } from "~/components/projects/show-entry";
import { useCoverTone } from "~/components/projects/use-cover-tone";
import { useVariant } from "~/components/settings/use-variant";
import { useTallScreen } from "~/components/shell/use-large-screen";
import { DoneFold } from "~/components/today/done-fold";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "~/components/ui/menu";
import type { Day } from "~/lib/dates";
import { OPEN_TASKS, OPEN_TASKS_TALL, openAndDone } from "~/lib/large-screen";
import type { PathStage } from "~/lib/milestones";
import { isEndedStatus, okCover, projectDeadlineText, statusOf } from "~/lib/projects";
import type { BoardTask } from "~/lib/today-board";

export type ProjectPageProps = ProjectSections & {
  path: PathStage[];
  history: ProjectHistoryProps;
  /** The sheet of a new task is open */
  creating: boolean;
  onOpenDay: (day: Day) => void;
  onPlate: () => void;
  /** null: no next step */
  onNextStep: (taskId: string | null) => void;
  onNewLink: () => void;
  onEditLink: (index: number) => void;
};

export function ProjectPage(props: ProjectPageProps) {
  const { project, history, onNewTask } = props;
  const status = statusOf(project);
  const ended = isEndedStatus(status);
  const { next, open, done } = openAndDone(props.next, props.tasks);
  const page = useRef<HTMLDivElement>(null);
  const [all, setAll] = useState(false);
  const [stagesAt, setStagesAt] = useState<HTMLDivElement | null>(null);
  const [foldDone] = useVariant("foldDone");
  const limit = useTallScreen() ? OPEN_TASKS_TALL : OPEN_TASKS;
  const more = open.length - limit;
  const pinnedCard = '[data-slot="pj-card"][data-pinned]';
  const newTask = useNewTask([next, ...open], props.creating, page, () => setAll(true));

  const row = (task: BoardTask) => (
    <ProjectTaskRow
      key={task.id}
      task={task}
      active={status === "active"}
      onTask={props.onTask}
      onToggleTask={props.onToggleTask}
      onTaskDay={props.onTaskDay}
    />
  );
  const create = () => {
    newTask();
    onNewTask();
  };
  const show = (selector: string) => {
    const scroller = page.current?.closest<HTMLElement>('[data-slot="sec-scroll"]');
    const entry = page.current?.querySelector<HTMLElement>(selector);
    if (scroller && entry) showEntry(scroller, entry, LIT_JUMP);
  };
  const fresh = status === "active" && !next && !open.length;

  return (
    <div ref={page} data-slot="pj-page">
      <Head {...props} stagesAt={stagesAt} />
      <div data-slot="pj-cols">
        <div data-slot="pj-work">
          {fresh || next || (status === "active" && open.length) ? (
            <>
              <Line title="Next step" next="" slot={next || fresh ? undefined : "pjslot"}>
                {fresh ? null : <StepMenu next={next} tasks={open} onNextStep={props.onNextStep} />}
              </Line>
              {next || fresh ? (
                <div data-slot="pjslot" data-list="">
                  {next ? (
                    row(next)
                  ) : (
                    <button type="button" data-slot="pj-first" onClick={create}>
                      + Add a task
                    </button>
                  )}
                </div>
              ) : null}
            </>
          ) : null}

          {ended || fresh ? null : (
            <Line title={open.length ? `Tasks · ${open.length}` : "Tasks"}>
              {more > 0 ? (
                <button
                  type="button"
                  data-slot="pj-more"
                  aria-expanded={all}
                  onClick={() => setAll(!all)}
                >
                  {all ? "Show fewer ⌃" : `Show ${more} more ⌄`}
                </button>
              ) : null}
              <button type="button" onClick={create}>
                + Add task
              </button>
            </Line>
          )}
          {open.length ? (
            <div data-slot="pj-tasks" data-list="">
              {(all ? open : open.slice(0, limit)).map(row)}
            </div>
          ) : null}
          {done.length ? (
            <DoneFold key={foldDone} count={done.length} startOpen={foldDone !== "folded"}>
              {done.map(row)}
            </DoneFold>
          ) : null}

          <Line title="History" slot="pj-history">
            <button type="button" onClick={history.onNew}>
              + Note
            </button>
            {historyEmpty(history) && !history.notesOnly ? null : (
              <>
                <button type="button" onClick={history.onLatest}>
                  Latest ↑
                </button>
                <button
                  type="button"
                  aria-pressed={history.notesOnly}
                  onClick={history.onNotesOnly}
                >
                  Notes only
                </button>
              </>
            )}
          </Line>
          <HistoryDays
            {...history}
            onPinned={history.notesOnly ? undefined : () => show(pinnedCard)}
            none={
              <p data-slot="ph-none">
                {history.notesOnly
                  ? "Nothing here yet"
                  : "Notes, finished tasks and stages of this project are kept here by day."}
              </p>
            }
          />
        </div>

        <div data-slot="pj-side">
          <div ref={setStagesAt} data-slot="stages-at" />
          <ProjectGoals projectId={project.id} />
          <VisionSection project={project} onVision={props.onVision} />
          <ResultsSection project={project} onResults={props.onResults} />
          <PinnedSection {...props} />
          <ProjectHabits projectId={project.id} />
          <Line title="Links">
            <button type="button" onClick={props.onNewLink}>
              + Link
            </button>
          </Line>
          {project.links.length ? (
            <ProjectLinksTab
              links={project.links}
              onNew={props.onNewLink}
              onEdit={props.onEditLink}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}

/** The name, or the cover of a project that is not in progress, and its stages. */
function Head({
  project,
  path,
  stagesAt,
  onPhoto,
  onPlate,
  onOpenDay,
}: ProjectPageProps & { stagesAt: HTMLElement | null }) {
  const status = statusOf(project);
  const own = okCover(project.cover) ? project.cover : null;
  const { failed } = useCoverTone(own);
  const photo = own && !failed ? own : null;
  const deadline = projectDeadlineText(project);
  return (
    <header data-slot="pj-top">
      {status === "active" ? (
        <div data-slot="pj-name">
          <h1>{project.title.trim() || "Untitled"}</h1>
          <p>
            <ProjectStatusMenu project={project} />
            {deadline ? (
              <span data-slot="pj-deadline" data-overdue={deadline.overdue ? "" : undefined}>
                {deadline.text}
              </span>
            ) : null}
            {photo ? (
              <button type="button" onClick={() => onPhoto(photo)}>
                View cover
              </button>
            ) : null}
          </p>
        </div>
      ) : (
        <ProjectCover project={project} onPhoto={onPhoto} onPlate={onPlate} />
      )}
      <ProjectStages project={project} path={path} listAt={stagesAt} onOpenDay={onOpenDay} />
    </header>
  );
}

/** The heading of a section with its actions at the right edge. */
function Line({
  title,
  slot,
  next,
  children,
}: {
  title: string;
  slot?: string;
  next?: "";
  children: ReactNode;
}) {
  return (
    <div data-slot={slot ?? "pj-line"} data-line="">
      <h2 data-slot="pj-label" data-next={next}>
        {title}
      </h2>
      {children}
    </div>
  );
}

function StepMenu({
  next,
  tasks,
  onNextStep,
}: {
  next: BoardTask | null;
  tasks: BoardTask[];
  onNextStep: (taskId: string | null) => void;
}) {
  return (
    <Menu>
      <MenuTrigger asChild>
        <button type="button">{next ? "Change ⌄" : "Choose the next step ⌄"}</button>
      </MenuTrigger>
      <MenuContent label="Next step" data-long="">
        <MenuRadioGroup value={next?.id ?? ""} onValueChange={onNextStep}>
          {[...(next ? [next] : []), ...tasks].map((task) => (
            <MenuRadioItem key={task.id} value={task.id}>
              <span>{task.title.trim() || "Untitled"}</span>
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
        {next ? (
          <MenuItem onSelect={() => onNextStep(null)}>
            <span>Clear next step</span>
          </MenuItem>
        ) : null}
      </MenuContent>
    </Menu>
  );
}

/** A task saved after its sheet has closed may arrive a little later */
const LATE_SAVE = 3000;

/**
 * Brings the task just added into view, also one that stands behind "Show N more". It is found by its
 * id; tasks that arrive from elsewhere do not move the page. Returns what to call before the sheet opens.
 */
function useNewTask(
  tasks: (BoardTask | null)[],
  creating: boolean,
  page: React.RefObject<HTMLDivElement | null>,
  onOpen: () => void,
) {
  const known = useRef<ReadonlySet<string> | null>(null);
  const added = useRef<string | null>(null);

  useLayoutEffect(() => {
    const task = known.current && tasks.find((t) => t && !known.current!.has(t.id));
    if (task) {
      known.current = null;
      added.current = task.id;
    }
    if (!added.current) return;
    const row = page.current?.querySelector<HTMLElement>(
      `[data-id="${CSS.escape(added.current)}"]`,
    );
    const scroller = page.current?.closest<HTMLElement>('[data-slot="sec-scroll"]');
    if (!row) return onOpen();
    added.current = null;
    if (scroller) showEntry(scroller, row, LIT_NEW);
  });

  useEffect(() => {
    if (creating || !known.current) return;
    const timer = setTimeout(() => (known.current = null), LATE_SAVE);
    return () => clearTimeout(timer);
  }, [creating]);

  return () => {
    known.current = new Set(tasks.flatMap((t) => (t ? [t.id] : [])));
  };
}
