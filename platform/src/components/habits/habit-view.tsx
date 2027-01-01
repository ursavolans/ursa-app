// One habit: its head (tile, name, caption, "···"), the year and the month, the sheet of a day and the
// habit form. The page of a habit shows it under Back; a large screen shows it beside a list of habits
// (HabitSide, #878). Target: docs/design-reference.md, "Habit page" and "Large screens". Look:
// styles/habit-page.css, the side in styles/large-screen.css.
import { type ReactNode, useMemo, useState } from "react";
import { HabitCalendar } from "~/components/habits/habit-calendar";
import { HabitDaySheet, type HabitDayTarget } from "~/components/habits/habit-day-sheet";
import { HabitMenu } from "~/components/habits/habit-menu";
import { HabitTile, habitTint } from "~/components/habits/habit-tile";
import { Icon } from "~/components/icons/icon";
import { HabitSheet } from "~/components/today/entry-sheet";
import type { HabitSheetTarget } from "~/components/today/habit-sheet";
import { Round } from "~/components/ui/button";
import { useCollection } from "~/data/use-data";
import { useTodayActions } from "~/data/use-today-board";
import { today } from "~/lib/dates";
import { habitArchivedText, habitPageText } from "~/lib/habits";

/** A long caption breaks at the dots, not inside "Every day" */
const whole = (text: string) => text.replace(/(?<!·) (?!·)/g, "\u00a0");

/** The parts of one habit, for the page and for the side of a large screen. */
export function useHabitView(habitId: string, Heading: "h1" | "h2" = "h1") {
  const habitsQ = useCollection("habits");
  const marksQ = useCollection("habitMarks");
  const spheresQ = useCollection("spheres");
  const now = today();
  const { setMark } = useTodayActions(now);
  const [sheet, setSheet] = useState<HabitSheetTarget>(null);
  const [target, setTarget] = useState<HabitDayTarget>(null);

  const found = (habitsQ.data ?? []).find((h) => h.id === habitId && !h.deletedAt);
  // A deleted habit stays in view while it closes
  const [known, setKnown] = useState(found);
  if (found && found !== known) setKnown(found);
  const habit = found ?? (known?.id === habitId ? known : undefined);
  const marks = useMemo(
    () => new Map((marksQ.data ?? []).filter((m) => m.habitId === habitId).map((m) => [m.id, m])),
    [marksQ.data, habitId],
  );
  const spheres = (habit?.sphereIds ?? []).flatMap((id) => {
    const s = (spheresQ.data ?? []).find((x) => x.id === id && !x.deletedAt);
    return s ? [s] : [];
  });

  const heading = habit ? (
    <div data-slot="habit-title">
      <HabitTile icon={habit.icon} size={24} />
      <div>
        <Heading>{habit.title.trim() || "Untitled"}</Heading>
        <p>
          {spheres[0] ? <i style={{ background: spheres[0].color }} aria-hidden="true" /> : null}
          <span>
            {[
              spheres.map((s) => s.title.trim() || "Untitled").join(", "),
              whole(habitPageText(habit)),
              habit.archived ? whole(habitArchivedText(habit)) : "",
            ]
              .filter(Boolean)
              .join(" · ")}
          </span>
        </p>
      </div>
    </div>
  ) : null;

  const more = habit ? (
    <HabitMenu
      className="mr-sp-3"
      habit={habit}
      onEdit={() => setSheet({ mode: "edit", habitId, day: now })}
    >
      <Round aria-label="More">
        <Icon name="more" size={20} />
      </Round>
    </HabitMenu>
  ) : null;

  const calendar = habit ? (
    <HabitCalendar
      key={habitId}
      habit={habit}
      marks={marks}
      todayDay={now}
      onDay={(day) => setTarget({ habit, day })}
    />
  ) : null;

  const sheets = (
    <>
      <HabitSheet target={sheet} onOpenChange={(o) => !o && setSheet(null)} />
      <HabitDaySheet
        target={target}
        marks={marks}
        onSave={setMark}
        onOpenChange={(o) => !o && setTarget(null)}
      />
    </>
  );

  return {
    habit,
    found,
    loaded: Boolean(habitsQ.data),
    tint: habit ? habitTint(habit.color) : undefined,
    heading,
    more,
    calendar,
    sheets,
  };
}

/** The chosen habit beside a list of habits, on a large screen (#878). */
function HabitSide({ habitId }: { habitId: string }) {
  const view = useHabitView(habitId, "h2");
  if (!view.habit) return null;
  return (
    <section
      data-slot="habit-side"
      data-id={habitId}
      data-tint=""
      style={view.tint}
      aria-label={view.habit.title.trim() || "Untitled"}
    >
      <div data-slot="habit-side-head">
        {view.heading}
        {view.more}
      </div>
      {view.calendar}
      {view.sheets}
    </section>
  );
}

/** The habit that stands beside a list: the chosen one while the list has it, otherwise the first. */
export function shownHabit(ids: readonly string[], chosen: string | null | undefined) {
  return chosen && ids.includes(chosen) ? chosen : (ids[0] ?? null);
}

/** Keep the list at full width when there is no selection. */
export function HabitPair({ id, children }: { id: string | null; children: ReactNode }) {
  if (!id) return <>{children}</>;
  return (
    <div data-slot="habit-pair">
      <div>{children}</div>
      <HabitSide key={id} habitId={id} />
    </div>
  );
}
