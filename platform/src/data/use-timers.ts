// Client timer state synced with PostgreSQL via TanStack Query (#766).
// Server (ursa.timers) is the single source of truth; mutations apply optimistically and roll back
// with a retry toast on error. Pre-existing localStorage timers migrate once on first load.
import { queryOptions, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { toast } from "~/components/ui/toast";
import {
  creditHabitGoalFn,
  focusTimerFn,
  importTimersFn,
  listTimersFn,
  stopTimerFn,
  toggleTimerFn,
  touchTimerActivityFn,
} from "~/data/timer-fns";
import { collectionQuery, toastNotSaved, useRecords } from "~/data/use-data";
import { type Day, today } from "~/lib/dates";
import {
  EMPTY_POOL,
  TIMER_KEY,
  type TimerItem,
  type TimerPool,
  type TimerState,
  completeTimedTaskPatch,
  focusInPool,
  focusedTimer,
  leftMs,
  parseTimerPool,
  removeFromPool,
  timerKey,
  timerToStopForTask,
  toggleInPool,
} from "~/lib/timer";

export const TIMERS_QUERY_KEY = ["timers"] as const;
const LOAD_TIMEOUT_MS = 10_000;
const SYNC_INTERVAL_MS = 15_000;
const HEARTBEAT_MS = 60_000;
const CHANNEL_NAME = "ursa.timers";

export const timersQuery = queryOptions({
  queryKey: TIMERS_QUERY_KEY,
  queryFn: ({ signal }) =>
    listTimersFn({
      signal: AbortSignal.any([signal, AbortSignal.timeout(LOAD_TIMEOUT_MS)]),
    }),
  staleTime: 0,
  refetchOnWindowFocus: "always",
  retry: false,
  retryOnMount: false,
});

// Serialize timer mutations in tap order per browser session so quick Pause -> Resume -> Stop
// sequences never arrive out of order.
let mutationChain: Promise<unknown> = Promise.resolve();
function enqueue<T>(work: () => Promise<T>): Promise<T> {
  const run = mutationChain.then(work, work);
  mutationChain = run.catch(() => {});
  return run;
}

function broadcastSync() {
  if (typeof BroadcastChannel === "undefined") return;
  try {
    const ch = new BroadcastChannel(CHANNEL_NAME);
    ch.postMessage("sync");
    ch.close();
  } catch {
    // Private browsing or unsupported environment
  }
}

function askNotify() {
  try {
    if (typeof Notification !== "undefined" && Notification.permission === "default") {
      void Notification.requestPermission();
    }
  } catch {
    // Safe to ignore: toast and vibration remain as fallback
  }
}

function notifyGoal(s: TimerState) {
  const text = `${s.title || "Habit"}: today's goal reached ✓`;
  toast(text);
  try {
    navigator.vibrate?.([20, 60, 20]);
  } catch {
    // Vibration unavailable
  }
  try {
    if (typeof Notification !== "undefined" && Notification.permission === "granted") {
      new Notification("Ursa Life", { body: text, tag: "ursa-timer" });
    }
  } catch {
    // Outside Home Screen installation, iOS omits Notifications — toast suffices
  }
}

async function invalidateAfterStop(qc: QueryClient, kind: TimerItem["kind"], day: Day) {
  if (kind === "task") {
    await Promise.all([
      qc.invalidateQueries({ queryKey: ["day-time", day] }),
      qc.invalidateQueries({ queryKey: ["time-range"] }),
      qc.invalidateQueries({ queryKey: ["project-time"] }),
      qc.invalidateQueries({ queryKey: ["time-first"] }),
    ]);
  } else {
    await qc.invalidateQueries({ queryKey: collectionQuery("habitMarks").queryKey });
  }
}

/** Full parallel timer pool synced from the server. */
export function useTimerPool(): TimerPool {
  const { data } = useQuery(timersQuery);
  return data ?? EMPTY_POOL;
}

/** Currently focused (last-touched) running or paused timer. */
export function useTimer(): TimerState | null {
  return focusedTimer(useTimerPool());
}

/**
 * Mounted once in the app shell (TimerPill):
 * - polls active timers every 15 s while the tab is visible for side-by-side devices;
 * - listens to BroadcastChannel for instant cross-tab updates in the same browser;
 * - migrates any legacy localStorage `lifeapp.timer` entries once to the server;
 * - sends a passive 60 s activity heartbeat while any timer is running and the tab is visible.
 */
export function useTimerSync() {
  const qc = useQueryClient();
  const q = useQuery({
    ...timersQuery,
    refetchInterval: SYNC_INTERVAL_MS,
    refetchIntervalInBackground: false,
  });
  const hasRunning = (q.data?.sessions ?? []).some((s) => s.runningSince !== null);
  const migrating = useRef(false);

  // Re-arm from server time after a pause, a reload or a sync from another device.
  useEffect(() => {
    const pool = q.data;
    if (!pool) return;
    const pending: number[] = [];
    for (const session of pool.sessions) {
      const remaining = leftMs(session, pool.syncedAt ?? Date.now());
      const startedAt = session.startedAt;
      if (
        remaining === null ||
        startedAt === undefined ||
        (session.runningSince === null && remaining > 0)
      )
        continue;
      const key = timerKey(session);
      pending.push(
        window.setTimeout(() => {
          void enqueue(async () => {
            try {
              await qc.cancelQueries({ queryKey: TIMERS_QUERY_KEY });
              const result = await creditHabitGoalFn({ data: { key, startedAt } });
              qc.setQueryData(TIMERS_QUERY_KEY, result.pool);
              if (result.credited) {
                broadcastSync();
                notifyGoal(session);
              }
            } catch (e) {
              // The next successful pool refresh retries a missed crossing.
              console.error(e);
            }
          });
        }, remaining),
      );
    }
    return () => pending.forEach((id) => window.clearTimeout(id));
  }, [qc, q.data]);

  // A goal or stop observed by polling also changes the mark on this device.
  const previous = useRef<TimerPool | undefined>(undefined);
  useEffect(() => {
    const pool = q.data;
    if (!pool) return;
    const before = previous.current;
    previous.current = pool;
    if (
      before?.sessions.some(
        (s) =>
          s.kind === "habit" &&
          !pool.sessions.some(
            (next) =>
              next.id === s.id &&
              next.kind === s.kind &&
              next.startedAt === s.startedAt &&
              next.creditedMin === s.creditedMin,
          ),
      )
    ) {
      void qc.invalidateQueries({ queryKey: collectionQuery("habitMarks").queryKey });
    }
  }, [qc, q.data]);

  // Instant sync across tabs in the same browser and on window focus / app return (#766)
  useEffect(() => {
    let lastSync = 0;
    const sync = () => {
      if (document.visibilityState !== "visible") return;
      const now = Date.now();
      if (now - lastSync < 500) return;
      lastSync = now;
      void qc.invalidateQueries({ queryKey: TIMERS_QUERY_KEY });
    };
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) sync();
    };
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("focus", sync);
    window.addEventListener("pageshow", onShow);

    let ch: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      try {
        ch = new BroadcastChannel(CHANNEL_NAME);
        ch.onmessage = () => {
          void qc.invalidateQueries({ queryKey: TIMERS_QUERY_KEY });
        };
      } catch {
        ch = null;
      }
    }
    return () => {
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("focus", sync);
      window.removeEventListener("pageshow", onShow);
      ch?.close();
    };
  }, [qc]);

  // One-time migration of legacy localStorage timers after initial server load succeeds
  useEffect(() => {
    if (!q.isFetched || q.isError || migrating.current || typeof window === "undefined") return;
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(TIMER_KEY);
    } catch {
      return;
    }
    if (!raw) return;
    const legacy = parseTimerPool(raw);
    if (!legacy.sessions.length) {
      try {
        localStorage.removeItem(TIMER_KEY);
      } catch {
        // Ignore storage restrictions
      }
      return;
    }
    migrating.current = true;
    void enqueue(async () => {
      try {
        const pool = await importTimersFn({ data: { sessions: legacy.sessions } });
        qc.setQueryData(TIMERS_QUERY_KEY, pool);
        try {
          localStorage.removeItem(TIMER_KEY);
        } catch {
          // Ignore storage restrictions
        }
        broadcastSync();
      } catch (e) {
        console.error(e);
        migrating.current = false;
      }
    });
  }, [q.isFetched, q.isError, qc]);

  // Passive activity heartbeat every 60 s while a timer runs on a visible device (#766)
  useEffect(() => {
    if (!hasRunning || typeof window === "undefined") return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void touchTimerActivityFn().catch(() => {});
      }
    }, HEARTBEAT_MS);
    return () => window.clearInterval(id);
  }, [hasRunning]);
}

type StopOutcome = { ok: boolean; minutes: number; alreadyStopped: boolean };

function cleanItem(item: TimerItem): TimerItem {
  return {
    kind: item.kind,
    id: item.id,
    title: item.title,
    color: item.color,
    day: item.day,
    ...(item.leftMin !== undefined ? { leftMin: item.leftMin } : {}),
  };
}

/** Timer actions shared between rows, the task sheet, Today completion, and the floating panel. */
export function useTimerControls() {
  const qc = useQueryClient();
  const tasks = useRecords("tasks");

  const currentPool = () => qc.getQueryData<TimerPool>(TIMERS_QUERY_KEY) ?? EMPTY_POOL;

  const toggle = async (rawItem: TimerItem): Promise<boolean> => {
    const item = cleanItem(rawItem);
    const key = timerKey(item);
    const existed = currentPool().sessions.some((s) => timerKey(s) === key);
    if (!existed && item.kind === "habit") askNotify();

    return enqueue(async () => {
      await qc.cancelQueries({ queryKey: TIMERS_QUERY_KEY });
      const prev = currentPool();
      const now = Date.now();
      qc.setQueryData<TimerPool>(TIMERS_QUERY_KEY, {
        ...toggleInPool(prev, item, now),
        syncedAt: now,
      });
      try {
        const next = await toggleTimerFn({ data: item });
        qc.setQueryData(TIMERS_QUERY_KEY, next);
        broadcastSync();
        return true;
      } catch (e) {
        console.error(e);
        qc.setQueryData(TIMERS_QUERY_KEY, prev);
        toastNotSaved("timer", () => void toggle(item));
        return false;
      }
    });
  };

  const focus = async (key: string): Promise<boolean> =>
    enqueue(async () => {
      await qc.cancelQueries({ queryKey: TIMERS_QUERY_KEY });
      const prev = currentPool();
      qc.setQueryData<TimerPool>(TIMERS_QUERY_KEY, focusInPool(prev, key, Date.now()));
      try {
        const next = await focusTimerFn({ data: { key } });
        qc.setQueryData(TIMERS_QUERY_KEY, next);
        broadcastSync();
        return true;
      } catch (e) {
        console.error(e);
        qc.setQueryData(TIMERS_QUERY_KEY, prev);
        toastNotSaved("timer");
        return false;
      }
    });

  const stopSession = async (s: TimerState, opts?: { quiet?: boolean }): Promise<StopOutcome> => {
    const key = timerKey(s);
    return enqueue(async () => {
      await qc.cancelQueries({ queryKey: TIMERS_QUERY_KEY });
      const prev = currentPool();
      qc.setQueryData<TimerPool>(TIMERS_QUERY_KEY, removeFromPool(prev, key));
      try {
        const res = await stopTimerFn({
          data: { key },
        });
        qc.setQueryData(TIMERS_QUERY_KEY, res.pool);
        broadcastSync();
        await invalidateAfterStop(qc, s.kind, s.day);
        if (!opts?.quiet) {
          if (res.alreadyStopped) {
            toast("Timer already stopped on another device");
          } else if (res.minutes === 0) {
            toast("Under 5 seconds — not recorded");
          } else {
            toast(s.kind === "task" ? "Time saved · Task still open" : "Time saved");
          }
        }
        return { ok: true, minutes: res.minutes, alreadyStopped: res.alreadyStopped };
      } catch (e) {
        console.error(e);
        qc.setQueryData(TIMERS_QUERY_KEY, prev);
        toastNotSaved("timer", () => void stopSession(s, opts));
        return { ok: false, minutes: 0, alreadyStopped: false };
      }
    });
  };

  const stop = async (target?: TimerState) => {
    const s = target ?? focusedTimer(currentPool());
    if (!s) return;
    await stopSession(s);
  };

  const pauseResume = (target?: TimerState) => {
    const s = target ?? focusedTimer(currentPool());
    if (!s) return;
    void toggle(s);
  };

  /** The check of the floating panel: stop focused timer, log minutes, and mark task done. */
  const complete = async () => {
    const s = focusedTimer(currentPool());
    if (!s || s.kind !== "task") return;
    const stopped = await stopSession(s, { quiet: true });
    if (!stopped.ok) return;
    try {
      const list = await qc.fetchQuery(collectionQuery("tasks"));
      const task = list.find((t) => t.id === s.id && !t.deletedAt);
      if (task) {
        const patch = completeTimedTaskPatch(task, s.day, today(), new Date());
        if (patch) tasks.save({ id: task.id, ...patch });
      }
      toast(stopped.minutes ? "Task completed · Time saved" : "Task completed");
    } catch (e) {
      console.error(e);
      toast("Could not complete task");
    }
  };

  /** Auto-stop a task's timer when its row checkbox marks it done (#766). */
  const stopForTask = async (taskId: string, repeatDay?: Day | null) => {
    const match = timerToStopForTask(currentPool(), taskId, repeatDay);
    if (!match) return;
    const stopped = await stopSession(match, { quiet: true });
    if (stopped.ok && !stopped.alreadyStopped && stopped.minutes > 0) {
      toast("Task completed · Time saved");
    }
  };

  return {
    toggle,
    pauseResume,
    focus,
    stop,
    complete,
    stopForTask,
  };
}
