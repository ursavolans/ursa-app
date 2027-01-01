// Timer for tasks and timed habits (Variant 2, product-spec: "remember the counter is running").
// Parallel timer pool synced across devices via PostgreSQL (ursa.timers, #766); uses wall clock
// (Date.now) so running timers stay accurate across reloads, closed tabs, and devices. Pure logic only.
import type { Day } from "./dates";
import { cleanSegments, MAX_SEGMENTS, type TimeSegment } from "./parallel-time";
import { type RepeatRule, seriesOver, toggleDay } from "./repeat";

export const TIMER_KEY = "lifeapp.timer";

/** Shorter runs are ignored on stop (accidental tap). */
export const MIN_RECORD_MS = 5_000;

/** Sleep/idle gap above which passive heartbeats stop advancing lastActiveAt (#766). */
export const SLEEP_GAP_MS = 5 * 60_000;

export type TimerItem = {
  kind: "task" | "habit";
  id: string;
  title: string;
  /** Sphere or habit color */
  color: string;
  /** Day to credit the logged minutes (start day) */
  day: Day;
  /** Habit: minutes remaining toward goal when started */
  leftMin?: number;
};

export type TimerState = TimerItem & {
  /** Minutes from this session already included in the daily habit mark. */
  creditedMin?: number;
  /** Wall-clock ms when this timer session was first started (#766). */
  startedAt?: number;
  /** Timestamp when the current segment started; null when paused */
  runningSince: number | null;
  /** Accumulated duration prior to the current segment, ms */
  accMs: number;
  /** Finished running stretches, [startMs, endMs] (#618) */
  segs?: TimeSegment[];
  /** Most recent user interaction timestamp (drives floating panel selection in parallel mode, #603). */
  touchedAt?: number;
  /** Passive device activity heartbeat ms (frozen across >= 5 min sleep gaps, #766). */
  lastActiveAt?: number;
};

export type TimerPool = {
  sessions: TimerState[];
  focusedKey: string | null;
  /** Server timestamp (ms) when this snapshot was read; keeps SSR and initial client hydration aligned. */
  syncedAt?: number;
};

export const EMPTY_POOL: TimerPool = { sessions: [], focusedKey: null };

export function timerKey(item: Pick<TimerItem, "kind" | "id">): string {
  return `${item.kind}:${item.id}`;
}

export function startTimer(item: TimerItem, now: number): TimerState {
  return {
    ...item,
    startedAt: now,
    runningSince: now,
    accMs: 0,
    touchedAt: now,
    lastActiveAt: now,
  };
}

export function elapsedMs(s: TimerState, now: number): number {
  return s.accMs + (s.runningSince === null ? 0 : Math.max(0, now - s.runningSince));
}

export function pauseTimer(s: TimerState, now: number): TimerState {
  if (s.runningSince === null) return s;
  return {
    ...s,
    accMs: elapsedMs(s, now),
    segs: timerSegments(s, now),
    runningSince: null,
    lastActiveAt: now,
  };
}

/** All running stretches up to `now`, pauses left out. */
export function timerSegments(s: TimerState, now: number): TimeSegment[] {
  const segs = s.segs ?? [];
  if (s.runningSince === null || now <= s.runningSince) return segs;
  return [...segs, [s.runningSince, now] satisfies TimeSegment].slice(-MAX_SEGMENTS);
}

export function resumeTimer(s: TimerState, now: number): TimerState {
  if (s.runningSince !== null) return s;
  return { ...s, runningSince: now, lastActiveAt: now };
}

/** Next passive lastActiveAt timestamp, or null when a sleep/idle gap occurred (#766). */
export function nextLastActiveAt(prev: number, now: number): number | null {
  if (now <= prev) return null;
  return now - prev < SLEEP_GAP_MS ? now : null;
}

/** Habit: ms remaining toward goal (clamped at 0); null for tasks. */
export function leftMs(s: TimerState, now: number): number | null {
  if (s.kind !== "habit" || s.leftMin === undefined) return null;
  return Math.max(0, s.leftMin * 60_000 - elapsedMs(s, now));
}

/** Minutes to record: 0 if under 5 seconds, otherwise rounded with a 1-minute minimum. */
export function minutesToRecord(ms: number): number {
  if (ms < MIN_RECORD_MS) return 0;
  return Math.max(1, Math.round(ms / 60_000));
}

/** «4:05», «12:00», «1:02:03». */
export function clockText(ms: number): string {
  const total = Math.floor(Math.max(0, ms) / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const sec = String(total % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
}

/** Read from localStorage: invalid or mismatched state returns null. */
export function parseTimer(raw: string | null | undefined): TimerState | null {
  if (!raw) return null;
  try {
    const o = JSON.parse(raw) as Partial<TimerState>;
    if (
      (o.kind !== "task" && o.kind !== "habit") ||
      typeof o.id !== "string" ||
      !o.id ||
      typeof o.day !== "string" ||
      typeof o.accMs !== "number" ||
      !(o.runningSince === null || typeof o.runningSince === "number")
    ) {
      return null;
    }
    const segs = cleanSegments(o.segs) ?? undefined;
    const startedAt =
      typeof o.startedAt === "number"
        ? o.startedAt
        : (segs?.[0]?.[0] ??
          o.runningSince ??
          (typeof o.touchedAt === "number" ? o.touchedAt : undefined));
    const lastActiveAt = typeof o.lastActiveAt === "number" ? o.lastActiveAt : startedAt;
    return {
      kind: o.kind,
      id: o.id,
      title: typeof o.title === "string" ? o.title : "",
      color: typeof o.color === "string" ? o.color : "",
      day: o.day as Day,
      leftMin: typeof o.leftMin === "number" ? o.leftMin : undefined,
      startedAt,
      runningSince: o.runningSince,
      accMs: Math.max(0, o.accMs),
      segs,
      touchedAt: typeof o.touchedAt === "number" ? o.touchedAt : undefined,
      lastActiveAt,
    };
  } catch {
    return null;
  }
}

/**
 * Parse a TimerPool from localStorage; accepts both the new `{ sessions, focusedKey }` format
 * and legacy single-TimerState JSON so existing active timers migrate cleanly (#603).
 */
export function parseTimerPool(raw: string | null | undefined): TimerPool {
  if (!raw) return EMPTY_POOL;
  try {
    const parsed = JSON.parse(raw) as Partial<TimerPool> & Partial<TimerState>;
    if (Array.isArray(parsed.sessions)) {
      const sessions = parsed.sessions
        .map((s) => parseTimer(JSON.stringify(s)))
        .filter((s): s is TimerState => s !== null);
      if (!sessions.length) return EMPTY_POOL;
      const focusedKey =
        typeof parsed.focusedKey === "string" &&
        sessions.some((s) => timerKey(s) === parsed.focusedKey)
          ? parsed.focusedKey
          : timerKey(sessions[sessions.length - 1]!);
      return { sessions, focusedKey };
    }
    const legacy = parseTimer(raw);
    return legacy ? { sessions: [legacy], focusedKey: timerKey(legacy) } : EMPTY_POOL;
  } catch {
    return EMPTY_POOL;
  }
}

/** Build a TimerPool from server rows, picking preferredFocus if still present or the most recently touched row. */
export function poolFromSessions(
  sessions: readonly TimerState[],
  preferredFocus?: string | null,
  syncedAt?: number,
): TimerPool {
  if (!sessions.length) return syncedAt === undefined ? EMPTY_POOL : { ...EMPTY_POOL, syncedAt };
  if (preferredFocus && sessions.some((s) => timerKey(s) === preferredFocus)) {
    return { sessions: [...sessions], focusedKey: preferredFocus, syncedAt };
  }
  let best = sessions[0]!;
  let bestTouch = best.touchedAt ?? best.startedAt ?? 0;
  for (let i = 1; i < sessions.length; i++) {
    const s = sessions[i]!;
    const touch = s.touchedAt ?? s.startedAt ?? 0;
    if (touch >= bestTouch) {
      best = s;
      bestTouch = touch;
    }
  }
  return { sessions: [...sessions], focusedKey: timerKey(best), syncedAt };
}

/**
 * Active or paused timer to auto-stop when completing a task via its row checkbox (#766).
 * Repeating tasks only stop a timer started for that same occurrence's day.
 */
export function timerToStopForTask(
  pool: TimerPool,
  taskId: string,
  repeatDay?: Day | null,
): TimerState | null {
  const match = pool.sessions.find((s) => s.kind === "task" && s.id === taskId);
  if (!match) return null;
  if (repeatDay && match.day !== repeatDay) return null;
  return match;
}

/** Focused (last-touched) timer shown on the floating panel, or null when pool is empty. */
export function focusedTimer(pool: TimerPool): TimerState | null {
  if (!pool.sessions.length) return null;
  if (pool.focusedKey) {
    const match = pool.sessions.find((s) => timerKey(s) === pool.focusedKey);
    if (match) return match;
  }
  return pool.sessions[pool.sessions.length - 1] ?? null;
}

/** Start a new timer in parallel (or toggle pause/resume if already in the pool), focusing it (study 152). */
export function toggleInPool(pool: TimerPool, item: TimerItem, now: number): TimerPool {
  const key = timerKey(item);
  const existing = pool.sessions.find((s) => timerKey(s) === key);
  if (existing) {
    const updated: TimerState = {
      ...(existing.runningSince === null ? resumeTimer(existing, now) : pauseTimer(existing, now)),
      touchedAt: now,
    };
    return {
      sessions: pool.sessions.map((s) => (timerKey(s) === key ? updated : s)),
      focusedKey: key,
    };
  }
  return {
    sessions: [...pool.sessions, startTimer(item, now)],
    focusedKey: key,
  };
}

/** Focus another active or paused timer on the floating panel without altering running states. */
export function focusInPool(pool: TimerPool, key: string, now: number): TimerPool {
  if (!pool.sessions.some((s) => timerKey(s) === key)) return pool;
  return {
    sessions: pool.sessions.map((s) => (timerKey(s) === key ? { ...s, touchedAt: now } : s)),
    focusedKey: key,
  };
}

/**
 * Remove a stopped/completed timer from the pool and select the next focused timer (study 152):
 * most recently touched remaining running timer, falling back to most recently touched paused timer.
 */
export function removeFromPool(pool: TimerPool, key: string): TimerPool {
  const remaining = pool.sessions.filter((s) => timerKey(s) !== key);
  if (!remaining.length) return EMPTY_POOL;
  const byRecency = (a: TimerState, b: TimerState) => (b.touchedAt ?? 0) - (a.touchedAt ?? 0);
  const running = remaining.filter((s) => s.runningSince !== null).sort(byRecency);
  const next = running[0] ?? [...remaining].sort(byRecency)[0]!;
  return { sessions: remaining, focusedKey: timerKey(next) };
}

/** Minimal task fields needed to build a completion patch from the floating timer pill. */
export type CompletableTask = {
  date: Day | null;
  status: string;
  doneAt: Date | null;
  repeat?: RepeatRule | null;
  repeatDone?: readonly Day[] | null;
};

export type CompleteTaskPatch = {
  status: "open" | "done";
  doneAt: Date | null;
  repeatDone?: Day[];
};

/**
 * Build an idempotent patch marking a task (or its repeating occurrence on `day`) done
 * when completing directly from the floating timer pill. Returns null if already done.
 */
export function completeTimedTaskPatch(
  task: CompletableTask,
  day: Day,
  nowDay: Day,
  at: Date,
): CompleteTaskPatch | null {
  if (task.repeat) {
    if (task.repeatDone?.includes(day)) return null;
    const repeatDone = toggleDay(task.repeatDone, day);
    const over = seriesOver({ date: task.date, repeat: task.repeat, repeatDone }, nowDay);
    return {
      repeatDone,
      status: over ? "done" : "open",
      doneAt: over ? (task.doneAt ?? at) : null,
    };
  }
  if (task.status === "done") return null;
  return { status: "done", doneAt: at };
}
