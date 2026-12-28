// Today header: the day in a large title and the date line that opens the month calendar (#110).
// From another day "Today" in the bottom bar returns to today, so the header has no button for it.
// Groupings live under the panel handle (group-modes.tsx), Inbox at the end of the list (#706),
// Settings in the Menu header.
import { Icon } from "~/components/icons/icon";
import type { Day } from "~/lib/dates";
import { dayDateLine, dayTitle } from "~/lib/format";

export function TodayHeader({
  selected,
  today,
  calendarOpen,
  onOpenCalendar,
}: {
  selected: Day;
  today: Day;
  calendarOpen: boolean;
  onOpenCalendar: () => void;
}) {
  const date = dayDateLine(selected);

  return (
    <div data-slot="today-head">
      <h1>{dayTitle(selected, today)}</h1>
      <button
        type="button"
        data-slot="date-btn"
        aria-label={`${date}, open calendar`}
        aria-haspopup="dialog"
        aria-expanded={calendarOpen}
        onClick={onOpenCalendar}
      >
        {date}
        <Icon name="chevronDown" size={12} stroke={1.6} />
      </button>
    </div>
  );
}
