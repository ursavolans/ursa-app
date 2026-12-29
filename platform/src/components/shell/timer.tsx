// Timers of tasks and timed habits (#521, #603, #655, #766). Every task can have its own, synced
// across devices via PostgreSQL (data/use-timers.ts). The triangle of a row becomes a small pill
// with the running time; the floating panel above the bottom bar shows the timer touched last with
// Pause, Stop and "done", on every screen.
import { useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Icon } from "~/components/icons/icon";
import { Sheet } from "~/components/ui/sheet";
import { useTimer, useTimerControls, useTimerPool, useTimerSync } from "~/data/use-timers";
import { showToday } from "~/lib/show-today";
import {
  type TimerItem,
  type TimerState,
  clockText,
  elapsedMs,
  leftMs,
  timerKey,
} from "~/lib/timer";

export { useTimer, useTimerControls, useTimerPool };

/** Clock ticker updating while any relevant timer is actively running. Uses server `syncedAt` on
    initial render so SSR and client hydration never disagree on elapsed seconds (#766). */
function useNow(running: boolean, syncedAt?: number): number {
  const [tick, setTick] = useState<number | null>(null);
  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => setTick(Date.now()), 500);
    return () => window.clearInterval(t);
  }, [running]);
  if (!running) return syncedAt ?? 0;
  return Math.max(tick ?? 0, syncedAt ?? 0);
}

// ── Row button ──

/** Whole minutes on the clock of a task or habit; null when it has no timer. */
export function useTimedMinutes(kind: TimerItem["kind"], id: string): number | null {
  const pool = useTimerPool();
  const s = pool.sessions.find((x) => x.kind === kind && x.id === id);
  const now = useNow(!!s && s.runningSince !== null, pool.syncedAt);
  return s ? Math.floor(elapsedMs(s, now) / 60_000) : null;
}

/** Clock of one timer, ticking while it runs; `two` keeps two digits for the minutes: "00:42". */
export function useTimerClock(s: TimerState | null, two = false): string {
  const pool = useTimerPool();
  const now = useNow(!!s && s.runningSince !== null, pool.syncedAt);
  const text = s ? clockText(elapsedMs(s, now)) : "";
  return two && text.length === 4 ? `0${text}` : text;
}

/** Triangle in the row of a task or a timed habit. With a timer it becomes a pill with the time
    that has passed; a tap pauses and resumes it (#521, #603). */
export function RowTimerButton({ item }: { item: TimerItem }) {
  const timerPool = useTimerPool();
  const { toggle } = useTimerControls();
  const key = timerKey(item);
  const s = timerPool.sessions.find((x) => timerKey(x) === key);
  const running = !!s && s.runningSince !== null;
  const now = useNow(running, timerPool.syncedAt);
  const clock = s ? clockText(elapsedMs(s, now)) : "";
  const stop = (e: { stopPropagation: () => void }) => e.stopPropagation();

  return (
    <button
      type="button"
      data-slot="row-timer"
      data-state={s ? (running ? "running" : "paused") : "idle"}
      aria-label={
        s ? `${running ? "Pause" : "Resume"} timer: ${clock}` : `Timer: ${item.title || "Untitled"}`
      }
      style={item.kind === "habit" ? { ["--tc" as string]: item.color } : undefined}
      onClick={(e) => {
        e.stopPropagation();
        void toggle(item);
      }}
      onPointerDown={stop}
      onKeyDown={stop}
    >
      {s ? (
        <>
          <Icon name={running ? "pause" : "play"} size={12} stroke={2.4} />
          <span data-slot="row-timer-clock">{clock}</span>
        </>
      ) : (
        <Icon name="play" size={20} stroke={1.55} />
      )}
    </button>
  );
}

// ── Floating panel above the bottom bar ──

/** It fades out for so long before it goes */
const LEAVE_MS = 200;

export function TimerPill() {
  useTimerSync();
  const pool = useTimerPool();
  const { sessions } = pool;
  const s = useTimer();
  const { pauseResume, stop, complete, finish, focus } = useTimerControls();
  const navigate = useNavigate();
  const [choosing, setChoosing] = useState(false);
  const now = useNow(
    sessions.some((x) => x.runningSince !== null),
    pool.syncedAt,
  );

  // Auto-finish any running habit timer in the pool that reached its daily goal.
  const finishedHabit = sessions.find((x) => leftMs(x, now) === 0);
  useEffect(() => {
    if (finishedHabit) void finish(finishedHabit);
  }, [finishedHabit, finish]);

  // Flag <html> for bottom spacing so toasts clear the panel (including on initial mount)
  useEffect(() => {
    if (s) document.documentElement.dataset.timing = "";
    else delete document.documentElement.dataset.timing;
  }, [s]);

  // The last timer stays on the panel while it fades out
  const [last, setLast] = useState(s);
  if (s && s !== last) setLast(s);
  useEffect(() => {
    if (s || !last) return;
    const t = window.setTimeout(() => setLast(null), LEAVE_MS);
    return () => window.clearTimeout(t);
  }, [s, last]);

  const on = s ?? last;
  if (!on) return null;
  const running = on.runningSince !== null;
  const several = sessions.length > 1;
  const name = on.title || "Untitled";

  return (
    <>
      <div
        data-slot="timer-pill"
        data-state={running ? "running" : "paused"}
        data-leaving={s ? undefined : ""}
        inert={!s}
        role="region"
        aria-label="Timer"
      >
        <button
          type="button"
          data-slot="timer-go"
          aria-label={several ? `Choose a timer: ${name}` : `Show on Today: ${name}`}
          onClick={() => {
            if (several) return setChoosing(true);
            showToday(on.id);
            void navigate({ to: "/" });
          }}
        >
          <b>
            <span data-slot="timer-clock">{clockText(elapsedMs(on, now))}</span>
            {several ? <Icon name="chevronUp" size={13} stroke={1.55} /> : null}
          </b>
          <span data-slot="timer-title">{name}</span>
        </button>
        <button
          type="button"
          data-slot="timer-btn"
          aria-label={running ? "Pause" : "Resume"}
          onClick={() => pauseResume(on)}
        >
          <Icon name={running ? "pause" : "play"} size={20} stroke={1.55} />
        </button>
        <button
          type="button"
          data-slot="timer-btn"
          aria-label="Stop and save"
          onClick={() => void stop(on)}
        >
          <Icon name="stop" size={19} />
        </button>
        {on.kind === "task" ? (
          <button
            type="button"
            data-slot="timer-btn"
            data-kind="complete"
            aria-label="Complete task"
            onClick={() => void complete()}
          >
            <Icon name="check" size={21} stroke={1.55} />
          </button>
        ) : null}
      </div>

      <Sheet open={choosing && several} onOpenChange={setChoosing} title="Timers">
        <p data-slot="timers-hint">Choose the timer to show on the panel.</p>
        <div role="radiogroup" aria-label="Timers">
          {sessions.map((x) => {
            const shown = timerKey(x) === timerKey(on);
            return (
              <button
                key={timerKey(x)}
                type="button"
                role="radio"
                aria-checked={shown}
                data-slot="timers-row"
                onClick={() => {
                  void focus(timerKey(x));
                  setChoosing(false);
                }}
              >
                <span>{x.title || "Untitled"}</span>
                <small>
                  {x.runningSince === null ? "Paused" : "Running"} · {clockText(elapsedMs(x, now))}
                </small>
                {shown ? <Icon name="check" size={18} stroke={1.55} /> : null}
              </button>
            );
          })}
        </div>
      </Sheet>
    </>
  );
}
