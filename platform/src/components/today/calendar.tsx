// Month calendar (#110): not a sheet — Today moves right while the calendar comes in from the left, after a
// tap on the date or under the finger (use-calendar-pull.ts, #817).
// Two views: Month, below, and Week (week-overview.tsx, #474).
// A day of the month is a card with its photo (month-day.tsx, #770). A tap shows the day in the preview
// at the bottom (day-preview.tsx), a second one opens it on Today; "Today" selects today and stays;
// "Close" changes nothing.
// On a large screen (#525) it takes the place of Today on the surface, without a slide; the list, the
// water and the bottom bar stay in use beside it (styles/large-screen.css).
// Months form one vertical list opening on the month of the selected day: whole years, each under its
// own heading (#776). Days render as you scroll: distant months keep an empty placeholder
// of the same height, so the list never jumps.
import {
  type RefCallback,
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { EdgeGuard } from "~/components/shell/edge-guard";
import { SecondarySky } from "~/components/shell/secondary-sky";
import { isLargeScreen, useLargeScreen } from "~/components/shell/use-large-screen";
import { Segmented } from "~/components/ui/segmented";
import { useCollection } from "~/data/use-data";
import { useDayPhotoMap } from "~/data/use-day-photos";
import { addMonths, type Month, calendarMonths, earliestDay, monthGrid } from "~/lib/calendar";
import { addDays, type Day, monthOf } from "~/lib/dates";
import { MONTHS, WEEKDAYS_SHORT } from "~/lib/format";
import type { BoardProject, BoardTask } from "~/lib/today-board";
import { DayPreview } from "./day-preview";
import { MonthDay } from "./month-day";
import { useCalendarPull } from "./use-calendar-pull";
import { WeekOverview } from "./week-overview";

type CalendarView = "week" | "month";
/** The view chosen last; the calendar opens with it until the application is reloaded. */
let lastView: CalendarView = "month";

/** closed → enter (calendar off left edge) → open → leave (slides out) → closed. A swipe leads through
 *  "pull" from closed or open to either of them. */
export type CalendarPhase = "closed" | "enter" | "open" | "leave" | "pull";

/** Fallback if transitionend never fires: the slide lasts 0.32 s (calendar.css). */
const LEAVE_FALLBACK_MS = 500;

/** The feed fades at its edges (--sec-fade): a card under the fade is not in view. */
const FEED_FADE = 18;

/** Screens above and below the visible one whose days are drawn: a quick flick must not show empty months. */
const DRAW_AHEAD = 2;

const reducedMotion = () =>
  typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The calendar opens and closes in place, without the slide */
const inPlace = () => reducedMotion() || isLargeScreen();

/** Screen transition: Today attaches phase to itself, and the calendar attaches it to its panel. */
export function useCalendarSlide() {
  const [phase, setPhase] = useState<CalendarPhase>("closed");

  const open = useCallback(() => {
    setPhase((p) => {
      if (p === "leave") return "open";
      if (p !== "closed") return p;
      return inPlace() ? "open" : "enter";
    });
  }, []);
  const close = useCallback(() => {
    setPhase((p) => (p === "closed" ? p : inPlace() ? "closed" : "leave"));
  }, []);
  const done = useCallback(() => {
    setPhase((p) => (p === "leave" ? "closed" : p));
  }, []);

  // Calendar is already positioned off the left edge — both screens slide on the next frame.
  useEffect(() => {
    if (phase !== "enter") return;
    const id = requestAnimationFrame(() => setPhase((p) => (p === "enter" ? "open" : p)));
    return () => cancelAnimationFrame(id);
  }, [phase]);

  useEffect(() => {
    if (phase !== "leave") return;
    const t = window.setTimeout(done, LEAVE_FALLBACK_MS);
    return () => window.clearTimeout(t);
  }, [phase, done]);

  const { todayRef, calendarRef } = useCalendarPull(phase, setPhase);

  return { phase, open, close, done, todayRef, calendarRef };
}

export type CalendarSlide = ReturnType<typeof useCalendarSlide>;

export function Calendar({
  slide,
  selected,
  today,
  tasks,
  projects,
  onPick,
  onToday,
  onPhoto,
}: {
  slide: CalendarSlide;
  selected: Day;
  today: Day;
  tasks: readonly BoardTask[];
  projects: ReadonlyMap<string, BoardProject>;
  onPick: (day: Day) => void;
  onToday: () => void;
  /** The photo of a day large, or the sheet that adds it */
  onPhoto: (day: Day) => void;
}) {
  if (slide.phase === "closed") return null;
  return createPortal(
    <CalendarPanel
      phase={slide.phase}
      selected={selected}
      today={today}
      tasks={tasks}
      projects={projects}
      onPick={onPick}
      onToday={onToday}
      onPhoto={onPhoto}
      onClose={slide.close}
      onDone={slide.done}
      pullRef={slide.calendarRef}
    />,
    document.body,
  );
}

function CalendarPanel({
  phase,
  selected,
  today,
  tasks,
  projects,
  onPick,
  onToday,
  onPhoto,
  onClose,
  onDone,
  pullRef,
}: {
  phase: Exclude<CalendarPhase, "closed">;
  selected: Day;
  today: Day;
  tasks: readonly BoardTask[];
  projects: ReadonlyMap<string, BoardProject>;
  onPick: (day: Day) => void;
  onToday: () => void;
  onPhoto: (day: Day) => void;
  onClose: () => void;
  onDone: () => void;
  pullRef: RefCallback<HTMLElement>;
}) {
  const large = useLargeScreen();
  const tasksQ = useCollection("tasks");
  const logsQ = useCollection("dayLogs");
  const diaryQ = useCollection("diary");
  const marksQ = useCollection("habitMarks");
  const photoMap = useDayPhotoMap();
  const earliest = useMemo(() => {
    const live = <T extends { deletedAt: unknown }>(rows: T[] | undefined) =>
      (rows ?? []).filter((r) => !r.deletedAt);
    return earliestDay([
      ...live(tasksQ.data).map((t) => t.date),
      ...live(logsQ.data).map((l) => l.day),
      ...live(diaryQ.data).map((d) => d.day),
      ...live(marksQ.data).map((m) => m.day),
    ]);
  }, [tasksQ.data, logsQ.data, diaryQ.data, marksQ.data]);
  const months = useMemo(
    () => calendarMonths({ earliest, today, selected }),
    [earliest, today, selected],
  );
  // Day of the preview; Today keeps its own day until this one is opened
  const [shownDay, setShownDay] = useState<Day>(selected);
  const tapDay = useCallback(
    (day: Day, again: boolean) => (again ? onPick(day) : setShownDay(day)),
    [onPick],
  );
  const [view, setView] = useState<CalendarView>(lastView);
  const [week, setWeek] = useState<Day>(selected);
  const changeView = (next: CalendarView) => {
    lastView = next;
    setOpenDay(shownDay);
    setView(next);
  };

  const panelRef = useRef<HTMLDivElement>(null);
  const panel = useCallback(
    (el: HTMLDivElement | null) => {
      panelRef.current = el;
      return pullRef(el);
    },
    [pullRef],
  );
  const boxRef = useRef<HTMLDivElement>(null);
  // Day at which the months open: the selected one, and the one of the preview on return from Week.
  const [openDay, setOpenDay] = useState<Day>(selected);
  const [shown, setShown] = useState<ReadonlySet<Month>>(() => new Set([monthOf(openDay)]));
  // Month near the top edge and its offset, so adding earlier months at the top does not jump scroll.
  const anchor = useRef<{ month: Month; offset: number } | null>(null);
  const frame = useRef(0);

  /** Months near the viewport (render their days) and the month at the top edge (scroll anchor). */
  const sync = useCallback(() => {
    const box = boxRef.current;
    if (!box) return;
    const top = box.scrollTop;
    const h = box.clientHeight;
    const near: Month[] = [];
    let first: HTMLElement | null = null;
    for (const el of box.children) {
      if (!(el instanceof HTMLElement) || !el.dataset.month) continue;
      const a = el.offsetTop;
      const b = a + el.offsetHeight;
      if (!first && b > top) first = el;
      if (a >= top + h * (1 + DRAW_AHEAD)) break;
      if (b > top - h * DRAW_AHEAD) near.push(el.dataset.month);
    }
    if (first) {
      const month = first.dataset.month!;
      anchor.current = { month, offset: first.offsetTop - top };
    }
    setShown((prev) => (near.every((m) => prev.has(m)) ? prev : new Set([...prev, ...near])));
  }, []);

  // Before first paint: put the month of the day at the top with its days already rendered.
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const place = placeOf(box, openDay);
    if (place) box.scrollTop = place.scrollTop;
    sync();
  }, [openDay, sync, view]);

  // A swipe that is only tried takes no focus
  const pulled = phase === "pull";
  useLayoutEffect(() => {
    if (!pulled) panelRef.current?.focus({ preventScroll: true });
  }, [pulled]);

  // Months were prepended (an earlier record arrived) — keep the same anchor month in place.
  const firstMonth = months[0]!;
  const prevFirst = useRef(firstMonth);
  useLayoutEffect(() => {
    if (prevFirst.current === firstMonth) return;
    prevFirst.current = firstMonth;
    const box = boxRef.current;
    const a = anchor.current;
    if (!box || !a) return;
    const el = box.querySelector<HTMLElement>(`[data-month="${a.month}"]`);
    if (el) box.scrollTop = el.offsetTop - a.offset;
    sync();
  }, [firstMonth, sync]);

  // Throttle to at most once per animation frame during scroll and resize.
  const queueSync = useCallback(() => {
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      sync();
    });
  }, [sync]);

  useEffect(() => {
    window.addEventListener("resize", queueSync);
    return () => {
      window.removeEventListener("resize", queueSync);
      cancelAnimationFrame(frame.current);
    };
  }, [queueSync]);

  const showToday = () => {
    onToday();
    setWeek(today);
    setShownDay(today);
    scrollToDay(today);
  };

  const scrollToDay = (day: Day) => {
    const box = boxRef.current;
    const place = box && placeOf(box, day);
    if (place)
      box.scrollTo({ top: place.scrollTop, behavior: reducedMotion() ? "auto" : "smooth" });
  };

  // The arrows of the preview scroll the months only when the card of the day is out of view
  const stepTo = (day: Day) => {
    setShownDay(day);
    const box = boxRef.current;
    if (box && !placeOf(box, day)?.inView) scrollToDay(day);
  };

  return (
    <div
      ref={panel}
      data-slot="cal"
      data-state={phase}
      data-no-ptr=""
      role="dialog"
      aria-modal={large ? undefined : true}
      aria-label="Calendar"
      tabIndex={-1}
      onTransitionEnd={(e) => {
        if (e.target === e.currentTarget && e.propertyName === "transform" && phase === "leave")
          onDone();
      }}
    >
      <SecondarySky />
      <div data-slot="cal-col">
        <div data-slot="cal-head">
          <h1>Calendar</h1>
          <button type="button" data-slot="cal-today" onClick={showToday}>
            Today
          </button>
          <button type="button" data-slot="cal-close" onClick={onClose}>
            Close
          </button>
        </div>
        <div data-slot="cal-view">
          <Segmented
            label="View"
            options={[
              { value: "week", label: "Week" },
              { value: "month", label: "Month" },
            ]}
            value={view}
            onChange={changeView}
          />
        </div>
        {view === "week" ? (
          <WeekOverview
            week={week}
            first={`${firstMonth}-01`}
            last={addDays(`${addMonths(months.at(-1)!, 1)}-01`, -1)}
            selected={selected}
            today={today}
            tasks={tasks}
            projects={projects}
            onWeek={setWeek}
            onPick={onPick}
          />
        ) : (
          <>
            <div data-slot="cal-wd" aria-hidden="true">
              {WEEKDAYS_SHORT.map((w) => (
                <span key={w}>{w[0]}</span>
              ))}
            </div>
            <div data-slot="sec-panel">
              <div data-slot="cal-months">
                <div ref={boxRef} data-slot="cal-scroll" onScroll={queueSync}>
                  {months.map((m) => (
                    <MonthBlock
                      key={m}
                      month={m}
                      drawn={shown.has(m)}
                      today={today}
                      shownDay={monthOf(shownDay) === m ? shownDay : null}
                      photoMap={photoMap}
                      onTap={tapDay}
                    />
                  ))}
                </div>
                <DayPreview
                  day={shownDay}
                  today={today}
                  tasks={tasks}
                  projects={projects}
                  photoMap={photoMap}
                  onStep={stepTo}
                  onOpen={onPick}
                  onPhoto={onPhoto}
                />
              </div>
            </div>
          </>
        )}
      </div>
      {large ? null : (
        <>
          <EdgeGuard side="left" />
          <EdgeGuard side="right" />
        </>
      )}
    </div>
  );
}

/**
 * Where the feed has to stand for a day: its month at the top, or lower when the screen is too short for
 * the week of the day. Counted from the grid, because distant months have no cards yet.
 */
function placeOf(box: HTMLElement, day: Day): { scrollTop: number; inView: boolean } | null {
  const block = box.querySelector<HTMLElement>(`[data-month="${monthOf(day)}"]`);
  const grid = block?.querySelector<HTMLElement>('[data-slot="cal-grid"]');
  if (!block || !grid) return null;
  const { lead, days, rows } = monthGrid(monthOf(day));
  const row = Math.floor((lead + days.indexOf(day)) / 7);
  const top = grid.offsetTop + (grid.offsetHeight * row) / rows;
  const bottom = grid.offsetTop + (grid.offsetHeight * (row + 1)) / rows;
  return {
    scrollTop: Math.max(block.offsetTop, bottom + FEED_FADE - box.clientHeight),
    inView:
      top >= box.scrollTop + FEED_FADE && bottom + FEED_FADE <= box.scrollTop + box.clientHeight,
  };
}

const MonthBlock = memo(function MonthBlock({
  month,
  drawn,
  today,
  shownDay,
  photoMap,
  onTap,
}: {
  month: Month;
  /** false — placeholder with the same number of empty rows and identical height, no buttons */
  drawn: boolean;
  today: Day;
  /** Day of the preview when inside this month, so untouched months skip re-rendering */
  shownDay: Day | null;
  photoMap: ReadonlyMap<Day, string>;
  onTap: (day: Day, shown: boolean) => void;
}) {
  const { lead, days, rows } = monthGrid(month);
  const year = month.slice(0, 4);
  const name = `${MONTHS[Number(month.slice(5, 7)) - 1]!} ${year}`;
  return (
    <div
      data-slot="cal-month"
      data-month={month}
      data-drawn={drawn ? "" : undefined}
      role="group"
      data-now={month === monthOf(today) ? "" : undefined}
      aria-label={name}
    >
      {month.endsWith("-01") ? (
        <p data-slot="cal-year" aria-hidden="true">
          {year}
        </p>
      ) : null}
      <h2>{name}</h2>
      <div data-slot="cal-grid">
        {drawn ? (
          <>
            {Array.from({ length: lead }, (_, i) => (
              <i key={`lead-${i}`} aria-hidden="true" />
            ))}
            {days.map((d) => (
              <MonthDay
                key={d}
                day={d}
                today={today}
                shown={d === shownDay}
                photoId={photoMap.get(d) ?? null}
                onTap={onTap}
              />
            ))}
          </>
        ) : (
          Array.from({ length: rows }, (_, i) => (
            <i key={i} data-slot="cal-gap" aria-hidden="true" />
          ))
        )}
      </div>
    </div>
  );
});
