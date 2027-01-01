// Day summary behind the panel of Today, on a large screen in its header (#537, #589, #859): photo of the
// day, mood and energy with a quiet line of facts, time by sphere (bar of light or dial), rows of spheres,
// a stage reached that day.
// Time and rows: sphere-times.tsx. Styles: day-summary.css.
import { useMemo, useState } from "react";
import { Icon } from "~/components/icons/icon";
import { DayPhotoSlot } from "./day-photo-slot";
import { DayStateSheet } from "./day-state-sheet";
import { DayTimes, DayTimesMenu, type StageRow, type TaskDuration } from "./sphere-times";
import { useBalanceData } from "~/data/sphere-activity";
import { useCollection } from "~/data/use-data";
import { parallelMinutes } from "~/lib/parallel-time";
import { addDays, type Day, today, weekStart } from "~/lib/dates";
import { doneText } from "~/lib/day-preview";
import type { DialPart } from "~/lib/day-summary";
import type { HabitMarkRecord } from "~/lib/habits";
import {
  type BoardHabit,
  type BoardProject,
  type BoardSphere,
  type BoardTask,
  dayTotal,
  habitRecord,
} from "~/lib/today-board";

export function DaySummary({
  day,
  tasks,
  habits = [],
  habitMarks,
  projects,
  spheres,
  inHeader = false,
  onOpenPhoto,
}: {
  day: Day;
  tasks: BoardTask[];
  habits?: BoardHabit[];
  habitMarks?: Map<string, HabitMarkRecord>;
  projects: Map<string, BoardProject>;
  spheres: BoardSphere[];
  /** In the header of a large screen: the rows of the time open from the total */
  inHeader?: boolean;
  onOpenPhoto?: () => void;
}) {
  // The whole week, so moving between its days shows the time at once
  const { timeEntries } = useBalanceData(weekStart(day), addDays(weekStart(day), 6));
  const { data: diary } = useCollection("diary");
  const { data: milestones } = useCollection("milestones");
  const [stateOpen, setStateOpen] = useState(false);

  const entry = (diary ?? []).find((d) => !d.deletedAt && d.day === day);
  const mood = entry?.moodLabel ?? null;
  const energy = entry?.energy ?? null;
  const hasState = Boolean(mood || energy != null);

  const parts = useMemo<DialPart[]>(() => {
    const total = dayTotal(day, timeEntries, tasks, spheres, projects);
    const other = total.orphans.reduce((sum, o) => sum + o.minutes, 0);
    return [
      ...total.bySphere.map((s) => ({
        id: s.id,
        label: s.title,
        minutes: s.minutes,
        color: s.color,
      })),
      ...(other > 0 ? [{ id: "other", label: "Other", minutes: other, color: "var(--ink3)" }] : []),
    ];
  }, [timeEntries, day, tasks, spheres, projects]);

  // De-duplicated per-task durations for `day` (study 147 B: each entry summed once per task).
  const taskDurations = useMemo<TaskDuration[]>(() => {
    const byTask = new Map<string, number>();
    for (const te of timeEntries) {
      if (te.deletedAt || te.day !== day || !te.minutes) continue;
      byTask.set(te.taskId, (byTask.get(te.taskId) ?? 0) + te.minutes);
    }
    const taskById = new Map(tasks.map((t) => [t.id, t]));
    return [...byTask.entries()]
      .map(([id, minutes]) => ({
        id,
        title: taskById.get(id)?.title || "Task",
        minutes,
      }))
      .sort((a, b) => b.minutes - a.minutes);
  }, [timeEntries, day, tasks]);

  // Minutes covered by several timers at once count once in the total (#618).
  const parallel = useMemo(
    () =>
      parallelMinutes(timeEntries.filter((te) => !te.deletedAt && te.day === day && te.minutes)),
    [timeEntries, day],
  );
  const uniqueTotalMinutes = Math.max(
    0,
    taskDurations.reduce((sum, item) => sum + item.minutes, 0) - parallel.extraMin,
  );

  // Quiet facts of the day under the energy: tasks done and habits kept
  const facts = useMemo(
    () =>
      doneText(
        day,
        today(),
        tasks,
        habitMarks ? habits.map(habitRecord) : [],
        habitMarks ?? new Map(),
      ),
    [tasks, habits, habitMarks, day],
  );

  // Stages of projects finished on this day
  const stages = useMemo<StageRow[]>(
    () =>
      (milestones ?? [])
        .filter((m) => !m.deletedAt && m.achieved === day)
        .map((m) => ({
          id: m.id,
          title: m.title,
          project: projects.get(m.projectId)?.title ?? "",
        })),
    [milestones, projects, day],
  );

  const Times = inHeader ? DayTimesMenu : DayTimes;

  return (
    <>
      <section data-slot="day-summary" aria-label="Day summary">
        <h2>Day summary</h2>
        <div data-slot="sum-top">
          <DayPhotoSlot
            key={day}
            day={day}
            place="sum-photo"
            openLabel="Photo of the day"
            onOpen={onOpenPhoto}
          />
          <button
            type="button"
            data-slot="sum-state"
            aria-label={hasState ? "Edit day state" : "Add mood and energy"}
            onClick={() => setStateOpen(true)}
          >
            {mood ? (
              <b data-slot="sum-mood">
                {mood}
                <Icon name="chevronDown" size={14} stroke={1.6} />
              </b>
            ) : (
              <StateSlot label="Mood" />
            )}
            {energy == null ? (
              <StateSlot label="Energy" />
            ) : (
              <span data-slot="sum-energy">
                {`Energy ${energy} / 10`}
                {/* One chevron for both values, at the first one there is */}
                {mood ? null : <Icon name="chevronDown" size={12} stroke={1.6} />}
              </span>
            )}
            {facts ? <span data-slot="sum-facts">{facts}</span> : null}
          </button>
        </div>
        <Times
          key={day}
          parts={parts}
          totalMinutes={uniqueTotalMinutes}
          tasks={taskDurations}
          parallelMinutes={parallel.overlapMin}
          stages={stages}
        />
      </section>
      <DayStateSheet day={stateOpen ? day : null} onOpenChange={setStateOpen} />
    </>
  );
}

/** A value that is not chosen yet: a slot of the same family as "+ Photo" */
function StateSlot({ label }: { label: string }) {
  return (
    <span data-slot="sum-slot">
      <b aria-hidden="true">+</b>
      {label}
    </span>
  );
}
