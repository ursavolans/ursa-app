// The list of a day in four groupings: parts of the day, projects, spheres, Now and Later
// (docs/design-reference.md, Today). A part without rows appears only while a row is dragged.
import { type ReactNode, useRef } from "react";
import { HabitPair, shownHabit } from "~/components/habits/habit-view";
import { Icon } from "~/components/icons/icon";
import { useVariant } from "~/components/settings/use-variant";
import { useLargeScreen } from "~/components/shell/use-large-screen";
import { DoneFold } from "~/components/today/done-fold";
import { HabitDayRow } from "~/components/today/habit-day-row";
import { TaskRow } from "~/components/today/task-row";
import { useMinute } from "~/components/today/use-minute";
import { useTaskDrag, type TaskDropResult } from "~/components/today/use-task-drag";
import { type Day, today } from "~/lib/dates";
import { type DayFilter, emptyDayText } from "~/lib/day-filter";
import { fmtMin } from "~/lib/format";
import type { GroupMode } from "~/lib/group-mode";
import type { HabitMarkRecord } from "~/lib/habits";
import { currentPart } from "~/lib/large-screen";
import {
  type BoardHabit,
  type BoardItem,
  type BoardProject,
  type BoardSphere,
  type BoardTask,
  cardDone,
  isBoardHabit,
  itemNowOn,
  openAndFinished,
  prepareGroups,
  rowCaption,
  tasksForDay,
} from "~/lib/today-board";

/** What a row of the day does; shared by the groupings and Timeline. */
export type DayRowActions = {
  onToggleDone: (task: BoardTask) => void;
  onOpenTask: (task: BoardTask) => void;
  onOpenHabit: (habit: BoardHabit) => void;
  onHabitTap: (habit: BoardHabit) => void;
  onHabitStep: (habit: BoardHabit, delta: 1 | -1) => void;
  onHabitMark: (habit: BoardHabit) => void;
};

export function TodayGroups({
  day,
  mode,
  menu,
  filter = "all",
  fold = false,
  chosenId,
  children,
  tasks,
  habits,
  habitMarks,
  projects,
  spheres,
  minutesByTask,
  dragEnabled,
  onNow,
  onDrop,
  ...on
}: DayRowActions & {
  day: Day;
  mode: GroupMode;
  /** The menu of groupings, at the right edge of the first heading */
  menu: ReactNode;
  filter?: DayFilter;
  /** Finished tasks stand in one line under the parts of the day, on a large screen (#844) */
  fold?: boolean;
  chosenId?: string | null;
  children?: ReactNode;
  tasks: BoardTask[];
  habits: BoardHabit[];
  habitMarks: ReadonlyMap<string, HabitMarkRecord>;
  projects: Map<string, BoardProject>;
  spheres: BoardSphere[];
  minutesByTask: Map<string, number>;
  dragEnabled: boolean;
  onNow: (item: BoardItem, on: boolean) => void;
  onDrop: (result: TaskDropResult) => void;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const large = useLargeScreen();
  const [foldDone] = useVariant("foldDone");
  useTaskDrag({
    boxRef,
    enabled: dragEnabled,
    sideways: large && mode === "now" && filter !== "habits",
    onDrop,
  });

  // On a large screen the current part of the day is marked (docs/design-spec.md, 2.4)
  const marksPart = large && mode === "parts";
  const now = useMinute(marksPart && day === today());
  const partNow = marksPart ? currentPart(day, now) : null;

  const planned = tasksForDay(tasks, projects, day);
  const { open, finished, minutes } = openAndFinished(planned, minutesByTask);
  const items: BoardItem[] = [
    ...(filter === "habits" ? [] : fold ? open : planned),
    ...(filter === "tasks" ? [] : habits),
  ];

  /** Right edge of a row: the grip in Now / Later, "+ Now" in Projects and Spheres. */
  const end = (item: BoardItem) => {
    const inNow = itemNowOn(item, day);
    if (mode === "now")
      return (
        <button
          type="button"
          data-slot="grip"
          aria-label={inNow ? "Take out of Now" : "Move to Now"}
          onClick={() => onNow(item, !inNow)}
        >
          <Icon name="grip" size={18} />
        </button>
      );
    if (mode === "parts" || isBoardHabit(item) || cardDone(item)) return undefined;
    return (
      <button
        type="button"
        data-slot="now-btn"
        aria-pressed={inNow}
        onClick={() => onNow(item, !inNow)}
      >
        <span>{inNow ? "In Now" : "+ Now"}</span>
      </button>
    );
  };

  const groups = items.length ? prepareGroups(mode, items, day, spheres, projects) : [];
  const shown =
    large && filter === "habits"
      ? shownHabit(
          groups.flatMap((g) => g.items.map((i) => i.id)),
          chosenId,
        )
      : null;
  const row = (item: BoardItem) =>
    isBoardHabit(item) ? (
      <HabitDayRow
        key={item.id}
        habit={item}
        chosen={shown === item.id}
        day={day}
        marks={habitMarks}
        end={end(item)}
        onOpen={() => on.onOpenHabit(item)}
        onTap={() => on.onHabitTap(item)}
        onStep={(delta) => on.onHabitStep(item, delta)}
        onOpenMark={() => on.onHabitMark(item)}
      />
    ) : (
      <TaskRow
        key={item.id}
        task={item}
        minutes={minutesByTask.get(item.id) ?? 0}
        caption={rowCaption(item, mode, spheres, projects)}
        end={end(item)}
        onToggleDone={() => on.onToggleDone(item)}
        onOpen={() => on.onOpenTask(item)}
      />
    );

  // "Now" stands also without rows
  const first = groups.find((g) => g.items.length || g.key === "now");

  return (
    <HabitPair id={shown}>
      <div
        ref={boxRef}
        data-slot="parts"
        data-mode={mode}
        data-filter={filter}
        data-fold={fold ? "" : undefined}
      >
        {items.length ? (
          groups.map((g) => (
            <section
              key={g.key}
              data-slot="part"
              data-g={g.key}
              data-empty={g.items.length ? undefined : ""}
              data-inner-scroll={g.key === "now" ? "" : undefined}
              aria-current={g.key === partNow ? "time" : undefined}
              aria-label={g.title}
            >
              <div data-slot="part-head">
                <h2 data-slot="part-name">
                  {g.dot ? <i style={{ background: g.dot }} aria-hidden="true" /> : null}
                  {g.title}
                </h2>
                {g === first ? menu : null}
              </div>
              <div data-slot="part-rows">
                {g.items.map(row)}
                {g.key === "now" && !g.items.length ? (
                  <p data-slot="now-hint">Drag here from Later</p>
                ) : null}
              </div>
            </section>
          ))
        ) : fold && finished.length ? (
          // Everything is done: the line below says so
          menu
        ) : (
          <EmptyDay day={day} filter={filter} menu={menu} />
        )}
      </div>
      {fold && finished.length ? (
        <DoneFold
          key={`${day}:${foldDone}`}
          count={finished.length}
          time={minutes ? fmtMin(minutes) : undefined}
          startOpen={foldDone !== "folded" || day < today()}
        >
          {finished.map(row)}
        </DoneFold>
      ) : null}
      {children}
    </HabitPair>
  );
}

/** Habits of a day beside its tasks, on a large screen: one list in the order of the day (#844). */
export function DayHabits({
  day,
  habits,
  habitMarks,
  ...on
}: Pick<DayRowActions, "onOpenHabit" | "onHabitTap" | "onHabitStep" | "onHabitMark"> & {
  day: Day;
  habits: BoardHabit[];
  habitMarks: ReadonlyMap<string, HabitMarkRecord>;
}) {
  if (!habits.length) return null;
  const rows = prepareGroups("parts", habits, day, [], new Map()).flatMap((g) => g.items);
  return (
    <section data-slot="day-habits" aria-label="Habits">
      <h2 data-slot="part-name">Habits</h2>
      {rows.filter(isBoardHabit).map((habit) => (
        <HabitDayRow
          key={habit.id}
          habit={habit}
          day={day}
          marks={habitMarks}
          onOpen={() => on.onOpenHabit(habit)}
          onTap={() => on.onHabitTap(habit)}
          onStep={(delta) => on.onHabitStep(habit, delta)}
          onOpenMark={() => on.onHabitMark(habit)}
        />
      ))}
    </section>
  );
}

export function EmptyDay({
  day,
  filter,
  menu,
}: {
  day: Day;
  filter: DayFilter;
  /** Timeline has its own place for it */
  menu?: ReactNode;
}) {
  const { text, hint } = emptyDayText(filter, day, today());
  return (
    <div data-slot="day-empty">
      {menu}
      <p>{text}</p>
      {hint ? <small>{hint}</small> : null}
    </div>
  );
}
