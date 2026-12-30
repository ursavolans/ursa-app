// The day of a task in its row on a large screen: the day with a month to choose another one, and
// "→ Today" (docs/design-spec.md, 2.4). Look: styles/large-screen.css.
import { Popover } from "radix-ui";
import { useState } from "react";
import { Icon } from "~/components/icons/icon";
import { MonthPicker } from "~/components/today/month-picker";
import type { Day } from "~/lib/dates";
import { dayDateLine } from "~/lib/format";

export function TaskDay({
  day,
  now,
  toToday,
  onDay,
  onSeries,
}: {
  day: Day | null;
  now: Day;
  /** The task may be moved to today with one tap */
  toToday: boolean;
  onDay: (day: Day) => void;
  /** A repeating task: its sheet asks whether one day or the series moves */
  onSeries?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const label = !day ? "No date" : day === now ? "Today" : dayDateLine(day);
  const face = (
    <>
      <Icon name="calendar" size={16} stroke={1.55} />
      {label}
    </>
  );

  return (
    <div data-slot="task-day">
      {onSeries ? (
        <button
          type="button"
          aria-label={`Day: ${label}`}
          aria-haspopup="dialog"
          onClick={onSeries}
        >
          {face}
        </button>
      ) : (
        <Popover.Root open={open} onOpenChange={setOpen}>
          <Popover.Trigger asChild>
            <button type="button" aria-label={`Day: ${label}`}>
              {face}
            </button>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content
              aria-label="Day of the task"
              align="end"
              data-slot="menu"
              className="z-10 w-menu-w animate-menu-in rounded-menu px-sp-6 pb-sp-6 outline-none"
            >
              <MonthPicker
                value={day}
                start={now}
                onPick={(picked) => {
                  setOpen(false);
                  onDay(picked);
                }}
                onRows={() => {}}
              />
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      )}
      {toToday ? (
        <button type="button" data-main-act="" onClick={() => onDay(now)}>
          → Today
        </button>
      ) : null}
    </div>
  );
}
