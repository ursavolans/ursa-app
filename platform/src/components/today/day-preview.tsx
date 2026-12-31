// Preview of one day under the months of the Calendar (#770): the photo, mood and energy, the first note
// and the facts of the day. The arrows walk over the days with a photo, "Open day" shows the day on Today.
// Texts: lib/day-preview.ts; styles: calendar.css.
import { useMemo } from "react";
import { Icon } from "~/components/icons/icon";
import { useCollection } from "~/data/use-data";
import { type Day, weekday } from "~/lib/dates";
import { dayLogsOf } from "~/lib/day-logs";
import { photoStep, previewFacts, stateText } from "~/lib/day-preview";
import { dayFull, dayMonth, WEEKDAYS_SHORT } from "~/lib/format";
import { habitOnDay, liveHabits } from "~/lib/habits";
import type { BoardProject, BoardTask } from "~/lib/today-board";
import { DayPhotoSlot } from "./day-photo-slot";

export function DayPreview({
  day,
  today,
  tasks,
  projects,
  photoMap,
  onStep,
  onOpen,
  onPhoto,
}: {
  day: Day;
  today: Day;
  tasks: readonly BoardTask[];
  projects: ReadonlyMap<string, BoardProject>;
  photoMap: ReadonlyMap<Day, string>;
  onStep: (day: Day) => void;
  onOpen: (day: Day) => void;
  onPhoto: (day: Day) => void;
}) {
  const { data: diary } = useCollection("diary");
  const { data: logs } = useCollection("dayLogs");
  const { data: habits } = useCollection("habits");
  const { data: marks } = useCollection("habitMarks");

  const entry = (diary ?? []).find((d) => !d.deletedAt && d.day === day);
  const note = dayLogsOf(logs ?? [], day)[0]?.text;
  const facts = useMemo(() => {
    const rows = marks ?? [];
    const planned = liveHabits(habits ?? []).filter((h) => habitOnDay(h, day, rows));
    return previewFacts(day, today, tasks, projects, planned, new Map(rows.map((m) => [m.id, m])));
  }, [day, today, tasks, projects, habits, marks]);
  const photoDays = useMemo(() => [...photoMap.keys()], [photoMap]);
  const previous = photoStep(photoDays, day, -1);
  const next = photoStep(photoDays, day, 1);

  return (
    <section data-slot="cal-preview" data-d={day} aria-label="Day preview">
      <DayPhotoSlot
        key={day}
        day={day}
        place="cal-pv-photo"
        openLabel="Open photo"
        onOpen={() => onPhoto(day)}
      />
      <div data-slot="cal-pv-info">
        <h2 aria-live="polite" aria-label={dayFull(day)}>
          {dayMonth(day)} · {WEEKDAYS_SHORT[weekday(day)]}
        </h2>
        <p data-slot="cal-pv-state">{stateText(entry?.moodLabel ?? null, entry?.energy ?? null)}</p>
        {note ? <p data-slot="cal-pv-note">{note}</p> : null}
        {facts ? <p data-slot="cal-pv-facts">{facts}</p> : null}
        <div data-slot="cal-pv-actions">
          <button type="button" data-slot="cal-pv-open" onClick={() => onOpen(day)}>
            Open day
            <Icon name="chevronRight" size={14} />
          </button>
          <button
            type="button"
            data-slot="cal-pv-step"
            aria-label="Previous photo"
            disabled={!previous}
            onClick={() => previous && onStep(previous)}
          >
            <Icon name="chevronRight" size={14} className="rotate-180" />
          </button>
          <button
            type="button"
            data-slot="cal-pv-step"
            aria-label="Next photo"
            disabled={!next}
            onClick={() => next && onStep(next)}
          >
            <Icon name="chevronRight" size={14} />
          </button>
        </div>
      </div>
    </section>
  );
}
