// Gentle pre-renewal subscription reminders on Today (#477).
// Renders nothing unless an active or trial subscription falls inside its reminder window.
import { Icon } from "~/components/icons/icon";
import { useCollection } from "~/data/use-data";
import type { Day } from "~/lib/dates";
import { dueSubscriptionReminders, formatMoney, renewalCountdownLabel } from "~/lib/subscriptions";

export function DueSubscriptions({
  day,
  currentDay,
  onOpen,
}: {
  day: Day;
  currentDay: Day;
  onOpen: (id: string) => void;
}) {
  const { data } = useCollection("subscriptions");
  const due = dueSubscriptionReminders(data ?? [], day, currentDay);
  if (!due.length) return null;

  return (
    <section data-slot="sub-due" aria-label="Upcoming renewals">
      <h2 data-slot="part-name">Renewals</h2>
      {due.map((sub) => (
        <button
          key={sub.id}
          type="button"
          data-slot="sub-due-row"
          data-trial={sub.status === "trial" ? "" : undefined}
          onClick={() => onOpen(sub.id)}
        >
          <span data-slot="sub-due-ic" aria-hidden="true">
            <Icon name="menuSubscriptions" size={16} stroke={1.6} />
          </span>
          <span data-slot="sub-due-body">
            <span data-slot="sub-due-title">
              <b>{sub.name}</b>
              {sub.status === "trial" ? <span data-slot="sub-trial-badge">Trial</span> : null}
            </span>
            <small>
              {formatMoney(sub.amount, sub.currency)} ·{" "}
              {renewalCountdownLabel(sub.nextRenewal, day, sub.status)}
            </small>
          </span>
          <i aria-hidden="true">›</i>
        </button>
      ))}
    </section>
  );
}
