import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Calendar, useCalendarSlide } from "~/components/today/calendar";
import { DayLogSheet, HabitSheet, TaskSheet } from "~/components/today/entry-sheet";
import { DayLogs, type DayLogTarget } from "~/components/today/day-logs";
import { DayPhoto } from "~/components/today/day-photo";
import { DayStrip } from "~/components/today/day-strip";
import { DaySummary } from "~/components/today/day-summary";
import { DayTabs, useDayFilter } from "~/components/today/day-tabs";
import { GroupMenu } from "~/components/today/group-menu";
import type { HabitSheetTarget } from "~/components/today/habit-sheet";
import { HabitsEnd } from "~/components/today/habits-end";
import { FromInbox, InboxSheet } from "~/components/today/inbox-sheet";
import type { TaskSheetTarget } from "~/components/today/task-sheet";
import { DayHabits, type DayRowActions, TodayGroups } from "~/components/today/today-groups";
import { TodayTimeline } from "~/components/today/today-timeline";
import { EdgeGuard, useHasBack } from "~/components/shell/edge-guard";
import { Pulldown } from "~/components/shell/pulldown";
import { DueSubscriptions } from "~/components/subscriptions/due-subscriptions";
import { SubscriptionSheet } from "~/components/subscriptions/subscription-sheet";
import { HabitDaySheet, type HabitDayTarget } from "~/components/habits/habit-day-sheet";
import { ListGate } from "~/components/cloud-notice";
import { SkyAir, SkyArt } from "~/components/shell/sky-art";
import { GlassPlants } from "~/components/shell/sky-life";
import { useKeptEntry, useKeptState } from "~/components/shell/use-kept";
import { useLargeScreen } from "~/components/shell/use-large-screen";
import { SettingsSheet } from "~/components/settings/settings-sheet";
import { TodayHeader } from "~/components/today/today-header";
import { useGroupMode } from "~/components/today/use-group-mode";
import { showRow, useListPlace } from "~/components/today/use-list-place";
import type { TaskDropResult } from "~/components/today/use-task-drag";
import { timeRangeQuery } from "~/data/sphere-activity";
import { useAutoshift } from "~/data/use-autoshift";
import { collectionQuery, useCollection, waitOnServer } from "~/data/use-data";
import {
  dayTimeQuery,
  taskSpheresQuery,
  useTodayActions,
  useTodayBoard,
} from "~/data/use-today-board";
import { addDays, type Day, today, weekStart } from "~/lib/dates";
import {
  forgetWantedDay,
  forgetWantedRow,
  onShowToday,
  peekWantedDay,
  peekWantedRow,
  setShownDay,
} from "~/lib/show-today";
import { type BoardHabit, type BoardTask, habitRecord } from "~/lib/today-board";

// Today: header, day strip (P5.3), groupings & drag (P5.6), task sheet (P5.5),
// inbox & autoshift (P5.7), habits (P5.12),
// month calendar (#110) by a tap on the date or a swipe (#817), day summary behind the panel (components/shell/pulldown.tsx): the header
// stays in place, the list scrolls inside the panel.
export const Route = createFileRoute("/_app/")({
  staticData: { view: "today" },
  loader: ({ context }) => {
    const day = today();
    const weekFrom = weekStart(day);
    return waitOnServer(
      Promise.all([
        context.queryClient.prefetchQuery(collectionQuery("tasks")),
        context.queryClient.prefetchQuery(collectionQuery("habits")),
        context.queryClient.prefetchQuery(collectionQuery("habitMarks")),
        context.queryClient.prefetchQuery(collectionQuery("projects")),
        context.queryClient.prefetchQuery(collectionQuery("spheres")),
        context.queryClient.prefetchQuery(collectionQuery("dayLogs")),
        context.queryClient.prefetchQuery(collectionQuery("diary")),
        context.queryClient.prefetchQuery(collectionQuery("milestones")),
        context.queryClient.prefetchQuery(collectionQuery("subscriptions")),
        context.queryClient.prefetchQuery(taskSpheresQuery),
        context.queryClient.prefetchQuery(dayTimeQuery(day)),
        context.queryClient.prefetchQuery(timeRangeQuery(weekFrom, addDays(weekFrom, 6))),
      ]),
    );
  },
  component: Today,
});

function Today() {
  // "Back" returns to the day that was open; today itself is not kept, it may be over by then
  const kept = useKeptEntry();
  const [selected, setSelected] = useState<Day>(
    () => peekWantedDay() ?? kept.get<Day>("day") ?? today(),
  );
  useEffect(() => kept.set("day", selected === today() ? undefined : selected), [kept, selected]);
  useEffect(forgetWantedDay, []);
  // Quick add saves a task to the day that is open
  useEffect(() => {
    setShownDay(selected);
    return () => setShownDay(null);
  }, [selected]);
  const [motionNonce, setMotionNonce] = useState(0);
  const [sheet, setSheet] = useState<TaskSheetTarget>(null);
  const [noteSheet, setNoteSheet] = useState<DayLogTarget>(null);
  const [photoDay, setPhotoDay] = useState<Day | null>(null);
  const [habitMark, setHabitMark] = useState<HabitDayTarget>(null);
  const [habitSheet, setHabitSheet] = useState<HabitSheetTarget>(null);
  const [subSheetId, setSubSheetId] = useState<string | null>(null);
  const [inboxOpen, setInboxOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { mode, setMode } = useGroupMode();
  const [filter, setFilter] = useDayFilter();
  const calendar = useCalendarSlide();
  const large = useLargeScreen();
  const hasBack = useHasBack();
  const now = today();
  const board = useTodayBoard(selected);
  const actions = useTodayActions(selected);
  const dayLogs = useCollection("dayLogs");
  const front = useRef<HTMLCanvasElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const ready = !board.loading && !dayLogs.isLoading;
  useListPlace(listRef, { day: selected, mode, filter, ready });
  useAutoshift();

  const selectDay = useCallback((day: Day, opts?: { pop?: boolean }) => {
    setSelected(day);
    if (opts?.pop) setMotionNonce((n) => n + 1);
  }, []);

  // Calendar: tapping a day shows that day on Today and closes the calendar.
  const closeCalendar = calendar.close;
  const pickCalendarDay = useCallback(
    (day: Day) => {
      selectDay(day, { pop: true });
      closeCalendar();
    },
    [selectDay, closeCalendar],
  );

  // "Today" in the bottom bar; the floating timer names a row to show
  const [asked, setAsked] = useState(0);
  useEffect(
    () =>
      onShowToday(() => {
        pickCalendarDay(today());
        setAsked((n) => n + 1);
      }),
    [pickCalendarDay],
  );
  useLayoutEffect(() => {
    if (!ready || selected !== today()) return;
    const row = peekWantedRow();
    if (!row) return;
    // The tab may hide the row: "All" has it, and the list is searched once more (#842)
    if (!showRow(listRef.current, row) && filter !== "all") return setFilter("all");
    forgetWantedRow();
  }, [ready, selected, asked, filter, setFilter]);

  const openEdit = (task: BoardTask) => setSheet({ mode: "edit", taskId: task.id, day: selected });
  const [chosenHabit, chooseHabit] = useKeptState<string | null>("habit", null);
  const navigate = useNavigate();
  const openHabit = (habit: BoardHabit) => {
    if (large && mode !== "timeline") {
      chooseHabit(habit.id);
      if (filter !== "habits") setFilter("habits");
      return;
    }
    void navigate({ to: "/habits/$habitId", params: { habitId: habit.id } });
  };

  const onDrop = useCallback(
    (result: TaskDropResult) => {
      actions.applyDrop({
        mode,
        taskId: result.taskId,
        fromKey: result.fromKey,
        toKey: result.toKey,
        orderedIds: result.orderedIds,
        boardItems: [...board.tasks, ...board.habits],
      });
    },
    [actions, mode, board.tasks, board.habits],
  );

  // Over Inbox, which stays under the task sheet
  const openInboxEdit = (task: BoardTask) =>
    setSheet({ mode: "edit", taskId: task.id, day: (task.date as Day | null) || now });

  const rows: DayRowActions = {
    onToggleDone: actions.toggleDone,
    onOpenTask: openEdit,
    onOpenHabit: openHabit,
    onHabitTap: (habit) => actions.tapHabit(habit, board.habitMarksById),
    onHabitStep: (habit, delta) => actions.stepHabit(habit, delta, board.habitMarksById),
    onHabitMark: (habit) => setHabitMark({ habit: habitRecord(habit), day: selected }),
  };
  const menu = <GroupMenu value={mode} onChange={setMode} />;
  const summary = (
    <DaySummary
      day={selected}
      tasks={board.tasks}
      habits={board.habits}
      habitMarks={board.habitMarksById}
      projects={board.projects}
      spheres={board.spheres}
      inHeader={large}
      onOpenPhoto={() => setPhotoDay(selected)}
    />
  );
  const openNote = (id: string) => setNoteSheet({ mode: "edit", id });
  // On a large screen the tasks of the parts of the day stand beside the habits and the notes (#844)
  const beside = large && mode === "parts" && (filter === "all" || filter === "tasks");
  const habitsEnd =
    ready && filter === "habits" ? (
      <HabitsEnd onNew={() => setHabitSheet({ mode: "new", day: now })} />
    ) : null;
  const groups = (
    <TodayGroups
      day={selected}
      mode={mode}
      menu={menu}
      filter={beside ? "tasks" : filter}
      fold={beside}
      chosenId={chosenHabit}
      tasks={board.tasks}
      habits={board.habits}
      habitMarks={board.habitMarksById}
      projects={board.projects}
      spheres={board.spheres}
      minutesByTask={board.minutesByTask}
      dragEnabled={actions.cloud.ok}
      onNow={actions.setNow}
      onDrop={onDrop}
      {...rows}
    >
      {habitsEnd}
    </TodayGroups>
  );
  const due =
    filter === "all" ? (
      <DueSubscriptions day={selected} currentDay={now} onOpen={setSubSheetId} />
    ) : null;
  const fromInbox = <FromInbox onOpen={() => setInboxOpen(true)} />;
  const notes = (
    <DayLogs
      day={selected}
      onOpen={openNote}
      onNew={() => setNoteSheet({ mode: "new", day: selected })}
    />
  );

  return (
    <>
      {/* Outside the section: the calendar slides it with a transform, which would re-anchor the
          fixed sky layers to the section and make them jump (#555) */}
      <SkyArt screen="today" front={front} />
      <section
        ref={calendar.todayRef}
        aria-label="Today"
        data-slot="today-screen"
        data-main="today"
        data-cal={calendar.phase === "closed" ? undefined : calendar.phase}
        // Under a swipe it can still be caught
        inert={calendar.phase !== "closed" && calendar.phase !== "pull"}
      >
        <Pulldown
          screen="today"
          head={
            <>
              <TodayHeader
                selected={selected}
                today={now}
                calendarOpen={calendar.phase === "enter" || calendar.phase === "open"}
                onOpenCalendar={calendar.open}
                onOpenSettings={() => setSettingsOpen(true)}
              />
              <DayStrip selected={selected} motionNonce={motionNonce} onSelect={selectDay} />
              {large ? summary : null}
            </>
          }
          air={<SkyAir screen="today" front={front} />}
          glass={<GlassPlants />}
          names={{
            closed: "Day summary",
            open: mode === "timeline" ? "Back to timeline" : "Back to the day",
            show: "Show day summary",
            hide: "Hide day summary",
          }}
          // A large screen has the room to show it in the header (#859)
          summary={large ? null : summary}
          bar={
            <>
              <DayTabs value={filter} onChange={setFilter} />
              {/* Timeline opens at "Now", far from its first row: the menu stays in view (#845) */}
              {mode === "timeline" ? <div data-slot="tl-menu">{menu}</div> : null}
            </>
          }
        >
          <div ref={listRef} data-slot="day-list">
            <ListGate
              colls={["tasks", "habits", "habitMarks", "projects", "spheres"]}
              what="the day"
            >
              {!ready ? null : mode === "timeline" ? (
                <TodayTimeline
                  key={selected}
                  day={selected}
                  filter={filter}
                  tasks={board.tasks}
                  habits={board.habits}
                  habitMarks={board.habitMarksById}
                  projects={board.projects}
                  dayLogs={dayLogs.data ?? []}
                  onOpenNote={openNote}
                  {...rows}
                />
              ) : beside ? (
                <>
                  {due}
                  <div data-slot="day-cols" data-filter={filter}>
                    <div>
                      {groups}
                      {fromInbox}
                    </div>
                    {filter === "all" ? (
                      <div>
                        <DayHabits
                          day={selected}
                          habits={board.habits}
                          habitMarks={board.habitMarksById}
                          {...rows}
                        />
                        {notes}
                      </div>
                    ) : null}
                  </div>
                </>
              ) : filter === "notes" ? null : (
                <>
                  {due}
                  {groups}
                </>
              )}
              {mode === "timeline" ? habitsEnd : null}
              {ready && !beside && (filter === "all" || filter === "tasks") ? fromInbox : null}
              {ready && !beside && mode !== "timeline" && (filter === "all" || filter === "notes")
                ? notes
                : null}
            </ListGate>
          </div>
        </Pulldown>
        {/* The swipe to the calendar also begins at the edge, where iOS would go back to another section */}
        {hasBack && !large ? <EdgeGuard side="left" /> : null}
        <SettingsSheet open={settingsOpen} onOpenChange={setSettingsOpen} />
        <InboxSheet open={inboxOpen} onOpenChange={setInboxOpen} onOpenTask={openInboxEdit} />
        <TaskSheet target={sheet} onOpenChange={(o) => !o && setSheet(null)} onTop={inboxOpen} />
        <DayLogSheet target={noteSheet} onOpenChange={(o) => !o && setNoteSheet(null)} />
        <HabitSheet target={habitSheet} onOpenChange={(o) => !o && setHabitSheet(null)} />
        <DayPhoto day={photoDay} onClose={() => setPhotoDay(null)} />
        <HabitDaySheet
          target={habitMark}
          marks={board.habitMarksById}
          onSave={actions.setMark}
          onOpenChange={(o) => !o && setHabitMark(null)}
        />
        <SubscriptionSheet
          target={subSheetId ? { mode: "edit", id: subSheetId } : null}
          onOpenChange={(o) => !o && setSubSheetId(null)}
        />
        {/* Calendar panel renders in document.body (portal) so parent transform and inert do not affect it */}
        <Calendar
          slide={calendar}
          selected={selected}
          today={now}
          tasks={board.tasks}
          projects={board.projects}
          onPick={pickCalendarDay}
          onToday={() => selectDay(now, { pop: true })}
          onPhoto={setPhotoDay}
        />
      </section>
    </>
  );
}
