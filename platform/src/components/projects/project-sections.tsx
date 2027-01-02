// Sections of a project: vision, results, pinned note, a task with its day, habits. The phone lays
// them out in project-tab.tsx, a large screen in project-page.tsx. Look: styles/project-screen.css.
import { useState } from "react";
import { HabitDaySheet, type HabitDayTarget } from "~/components/habits/habit-day-sheet";
import { HabitWeekRow } from "~/components/habits/habit-week-row";
import { Icon } from "~/components/icons/icon";
import { LinkedText, NotePhoto } from "~/components/projects/note-photo";
import { ProjectText } from "~/components/projects/project-text";
import { TaskDay } from "~/components/projects/task-day";
import { useLargeScreen } from "~/components/shell/use-large-screen";
import { TaskRow } from "~/components/today/task-row";
import type { ProjectRow } from "~/data/collections";
import { useCollection } from "~/data/use-data";
import { useTodayActions } from "~/data/use-today-board";
import { type Day, today } from "~/lib/dates";
import { habitOnDay, projectHabits, type HabitMarkRecord } from "~/lib/habits";
import { linkParse, linkSite } from "~/lib/links";
import { notePhotoIds, type ProjectNote } from "~/lib/project-notes";
import { isEndedStatus, statusOf } from "~/lib/projects";
import { type BoardTask, cardDone, toBoardHabit } from "~/lib/today-board";

/** What both arrangements of a project show and answer. */
export type ProjectSections = {
  project: ProjectRow;
  pinned: ProjectNote | null;
  next: BoardTask | null;
  tasks: BoardTask[];
  onVision: (text: string) => void;
  onResults: (text: string) => void;
  onEditNote: (note: ProjectNote) => void;
  onOpenInHistory: (note: ProjectNote) => void;
  onPhoto: (src: string) => void;
  onNewTask: () => void;
} & TaskActions;

type TaskActions = {
  onTask: (task: BoardTask) => void;
  onToggleTask: (task: BoardTask) => void;
  onTaskDay: (task: BoardTask, day: Day) => void;
};

/** Absent in an ended project without a vision or main link. Shows the main link under Vision (#872). */
export function VisionSection({
  project,
  onVision,
}: Pick<ProjectSections, "project" | "onVision">) {
  const ended = isEndedStatus(statusOf(project));
  const hasVision = !!project.vision.trim();
  const parsedLink = linkParse(project.link);
  const mainLink = parsedLink ? parsedLink.href : "";
  if (ended && !hasVision && !mainLink) return null;
  return (
    <div>
      <h2 data-slot="pj-label">Vision</h2>
      {!ended || hasVision ? (
        <ProjectText label="Vision" empty="+ Add vision" text={project.vision} onSave={onVision} />
      ) : null}
      {mainLink ? (
        <a
          data-slot="pj-main-link"
          href={mainLink}
          {...(mainLink.startsWith("obsidian:")
            ? { rel: "noopener" }
            : { target: "_blank", rel: "noopener noreferrer" })}
        >
          <Icon name="link" size={16} stroke={1.9} />
          <span>{linkSite(mainLink)}</span>
          <span aria-hidden="true">↗</span>
        </a>
      ) : null}
    </div>
  );
}

/** What came of an ended project (#127). Once written, it also stays when the project is brought back. */
export function ResultsSection({
  project,
  onResults,
}: Pick<ProjectSections, "project" | "onResults">) {
  if (!isEndedStatus(statusOf(project)) && !project.results.trim()) return null;
  return (
    <div>
      <h2 data-slot="pj-label">Results</h2>
      <ProjectText
        label="Results"
        empty="+ Add results"
        hint="What came of it, what you learned"
        text={project.results}
        onSave={onResults}
      />
    </div>
  );
}

export function PinnedSection({
  pinned,
  onEditNote,
  onOpenInHistory,
  onPhoto,
}: Pick<ProjectSections, "pinned" | "onEditNote" | "onOpenInHistory" | "onPhoto">) {
  if (!pinned) return null;
  const photo = notePhotoIds(pinned)[0];
  return (
    <div>
      <h2 data-slot="pj-label">Pinned note</h2>
      <div data-slot="pj-card" data-pinned="">
        <p>
          <LinkedText text={pinned.text} />
        </p>
        {photo ? <NotePhoto key={photo} photoId={photo} onView={onPhoto} /> : null}
        <div data-slot="pj-acts">
          <button type="button" onClick={() => onEditNote(pinned)}>
            Edit
          </button>
          <button type="button" onClick={() => onOpenInHistory(pinned)}>
            Open in history ›
          </button>
        </div>
      </div>
    </div>
  );
}

/** A task of the project; on a large screen with its day and → Today. */
export function ProjectTaskRow({
  task,
  active,
  onTask,
  onToggleTask,
  onTaskDay,
}: TaskActions & {
  task: BoardTask;
  /** Today hides the tasks of a project that is not in progress */
  active: boolean;
}) {
  const large = useLargeScreen();
  const now = today();
  return (
    <TaskRow
      task={{ ...task, note: "" }}
      minutes={0}
      caption={{ name: "", part: "", color: "" }}
      end={
        large && !cardDone(task) ? (
          <TaskDay
            day={task.date as Day | null}
            now={now}
            toToday={active && !task.repeat && task.date !== now}
            onDay={(day) => onTaskDay(task, day)}
            onSeries={task.repeat ? () => onTask(task) : undefined}
          />
        ) : null
      }
      dragOpen={task.status === "open"}
      onToggleDone={() => onToggleTask(task)}
      onOpen={() => onTask(task)}
    />
  );
}

/** Habits of the project: the check of today and the seven days. On a day off the check is quiet. */
export function ProjectHabits({ projectId }: { projectId: string }) {
  const habitsQ = useCollection("habits");
  const marksQ = useCollection("habitMarks");
  const nowDay: Day = today();
  const actions = useTodayActions(nowDay);
  const [target, setTarget] = useState<HabitDayTarget>(null);

  const rows: HabitMarkRecord[] = marksQ.data ?? [];
  const marks = new Map(rows.map((m) => [m.id, m]));
  const habits = projectHabits(habitsQ.data ?? [], projectId).map((h) => ({
    ...toBoardHabit(h, nowDay),
    off: !habitOnDay(h, nowDay, rows),
  }));
  if (!habits.length) return null;

  return (
    <>
      <h2 data-slot="pj-label">Habits</h2>
      <div data-slot="pj-habits" data-list="">
        {habits.map((h) => (
          <HabitWeekRow key={h.id} habit={h} day={nowDay} marks={marks} onAmount={setTarget} />
        ))}
      </div>
      <HabitDaySheet
        target={target}
        marks={marks}
        onSave={actions.setMark}
        onOpenChange={(o) => !o && setTarget(null)}
      />
    </>
  );
}
