// Subscriptions (#477): per-currency monthly average summary, upcoming renewals sorted by date,
// highlighted active Trials, and folded Paused list. Opened from Menu on the secondary glass panel.
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ListGate } from "~/components/cloud-notice";
import { Icon } from "~/components/icons/icon";
import { SecondaryScroll, SecondarySky } from "~/components/shell/secondary-sky";
import {
  SubscriptionSheet,
  type SubscriptionSheetTarget,
} from "~/components/subscriptions/subscription-sheet";
import { Round } from "~/components/ui/button";
import type { Row } from "~/data/collections";
import { useCollection, useOffline } from "~/data/use-data";
import { type Day, diffDays, today } from "~/lib/dates";
import { dayMonth, dayMonthYear } from "~/lib/format";
import {
  CYCLE_SHORT,
  formatMoney,
  monthlyTotalsByCurrency,
  renewalCountdownLabel,
  splitSubscriptions,
} from "~/lib/subscriptions";

type Sub = Row<"subscriptions">;

export function SubscriptionsScreen() {
  const { data } = useCollection("subscriptions");
  const offline = useOffline();
  const rows = data ?? [];
  const now = today();
  const totals = monthlyTotalsByCurrency(rows);
  const { upcoming, paused, activeCount, trialCount } = splitSubscriptions(rows);
  const [sheet, setSheet] = useState<SubscriptionSheetTarget>(null);
  const [pausedOpen, setPausedOpen] = useState(false);

  const summaryBits = [
    activeCount > 0 ? `${activeCount} active` : null,
    trialCount > 0 ? `${trialCount} ${trialCount === 1 ? "trial" : "trials"}` : null,
    paused.length > 0 ? `${paused.length} paused` : null,
  ].filter(Boolean);

  return (
    <section aria-label="Subscriptions" data-sec-page="subscriptions">
      <SecondarySky />
      <div data-slot="sec-head">
        <Round asChild aria-label="Back">
          <Link to="/menu">
            <Icon name="back" size={20} stroke={1.9} />
          </Link>
        </Round>
        <h1>Subscriptions</h1>
        <Round asChild aria-label="Search">
          <Link to="/search">
            <Icon name="search" size={21} />
          </Link>
        </Round>
      </div>
      <div data-slot="sec-panel">
        <SecondaryScroll>
          <ListGate colls={["subscriptions"]} what="subscriptions">
            {data && !upcoming.length && !paused.length ? (
              <div data-slot="notes-empty">
                <p>No subscriptions yet</p>
                <small>Track recurring services and trials so renewals never surprise you.</small>
                <button
                  type="button"
                  data-slot="sub-new"
                  disabled={offline}
                  onClick={() => setSheet({ mode: "new" })}
                >
                  + Subscription
                </button>
              </div>
            ) : (
              <>
                <div data-slot="sub-summary" aria-label="Monthly average">
                  <span data-slot="sub-sum-eyebrow">Monthly average</span>
                  <div data-slot="sub-sum-amounts">
                    {totals.length > 0 ? (
                      totals.map((t, i) => (
                        <span key={t.currency} data-slot="sub-sum-num">
                          {i > 0 ? <em aria-hidden="true"> · </em> : null}
                          {formatMoney(t.monthly, t.currency)}
                        </span>
                      ))
                    ) : (
                      <span data-slot="sub-sum-empty">No active spend</span>
                    )}
                  </div>
                  {summaryBits.length > 0 ? (
                    <small data-slot="sub-sum-meta">{summaryBits.join(" · ")}</small>
                  ) : null}
                </div>

                <div data-slot="sub-list-head">
                  <h2>Upcoming</h2>
                  <button
                    type="button"
                    data-slot="sub-new"
                    disabled={offline}
                    onClick={() => setSheet({ mode: "new" })}
                  >
                    + Subscription
                  </button>
                </div>

                {upcoming.length > 0 ? (
                  <div data-slot="sub-list">
                    {upcoming.map((sub) => (
                      <SubscriptionRow
                        key={sub.id}
                        sub={sub}
                        now={now}
                        onOpen={() => setSheet({ mode: "edit", id: sub.id })}
                      />
                    ))}
                  </div>
                ) : (
                  <p data-slot="sub-none-upcoming">No active or trial subscriptions.</p>
                )}

                {paused.length > 0 ? (
                  <section data-slot="habit-archive" aria-label="Paused">
                    <button
                      type="button"
                      aria-expanded={pausedOpen}
                      onClick={() => setPausedOpen((o) => !o)}
                    >
                      Paused · {paused.length}
                      <Icon
                        name={pausedOpen ? "chevronUp" : "chevronDown"}
                        size={16}
                        stroke={1.55}
                      />
                    </button>
                    <div
                      data-slot="habit-ended"
                      data-open={pausedOpen ? "" : undefined}
                      inert={!pausedOpen}
                    >
                      <div>
                        {paused.map((sub) => (
                          <SubscriptionRow
                            key={sub.id}
                            sub={sub}
                            now={now}
                            muted
                            onOpen={() => setSheet({ mode: "edit", id: sub.id })}
                          />
                        ))}
                      </div>
                    </div>
                  </section>
                ) : null}
              </>
            )}
          </ListGate>
        </SecondaryScroll>
      </div>
      <SubscriptionSheet target={sheet} onOpenChange={(o) => !o && setSheet(null)} />
    </section>
  );
}

function SubscriptionRow({
  sub,
  now,
  muted = false,
  onOpen,
}: {
  sub: Sub;
  now: Day;
  muted?: boolean;
  onOpen: () => void;
}) {
  const delta = diffDays(now, sub.nextRenewal);
  const soon = !muted && sub.remindDays > 0 && delta <= sub.remindDays;
  const exactDate =
    sub.nextRenewal.slice(0, 4) === now.slice(0, 4)
      ? dayMonth(sub.nextRenewal)
      : dayMonthYear(sub.nextRenewal);
  const countdown = muted ? "Paused" : renewalCountdownLabel(sub.nextRenewal, now, sub.status);
  const showDateBeside = !muted && delta <= 14;
  const metaParts = [
    countdown,
    showDateBeside ? exactDate : null,
    sub.paymentMethod || null,
    sub.note ? sub.note.replace(/\s+/g, " ") : null,
  ].filter(Boolean);

  return (
    <button
      type="button"
      data-slot="sub-row"
      data-trial={sub.status === "trial" ? "" : undefined}
      data-soon={soon ? "" : undefined}
      data-muted={muted ? "" : undefined}
      onClick={onOpen}
    >
      <span data-slot="sub-row-main">
        <span data-slot="sub-row-title">
          <b>{sub.name}</b>
          {sub.status === "trial" ? <span data-slot="sub-trial-badge">Trial</span> : null}
        </span>
        <small>{metaParts.join(" · ")}</small>
      </span>
      <span data-slot="sub-row-price">
        <strong>{formatMoney(sub.amount, sub.currency)}</strong>
        <em>{CYCLE_SHORT[sub.cycle]}</em>
      </span>
    </button>
  );
}
