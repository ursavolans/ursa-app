// Active and paused task/habit timers in PostgreSQL (#766) — server-only.
// Scoped strictly to currentUserId() (#526): a timer id is unique only within its user.
// Stopping a timer deletes the row via `DELETE ... RETURNING` and logs minutes in the same
// transaction so concurrent or stale stops from two devices record elapsed time at most once.
import { and, asc, eq, gt, isNotNull, lt } from "drizzle-orm";
import { appDb } from "~/db/client";
import { habitMarks, habits, tasks, timeEntries, timers } from "~/db/schema";
import type { Day } from "~/lib/dates";
import { habitMarkId, habitPlanOn, markPatch } from "~/lib/habits";
import { cleanSegments, segmentsAfterEdit } from "~/lib/parallel-time";
import { spentAfter } from "~/lib/task-save";
import {
  SLEEP_GAP_MS,
  type TimerItem,
  type TimerPool,
  type TimerState,
  elapsedMs,
  minutesToRecord,
  pauseTimer,
  poolFromSessions,
  removeFromPool,
  timerKey,
  timerSegments,
} from "~/lib/timer";
import { currentUserId } from "~/server/auth-context";

type Db = Pick<ReturnType<typeof appDb>, "select" | "insert" | "update" | "delete">;

export type StopTimerResult =
  | {
      ok: true;
      alreadyStopped: true;
      minutes: 0;
      pool: TimerPool;
    }
  | {
      ok: true;
      alreadyStopped: false;
      kind: TimerItem["kind"];
      itemId: string;
      day: Day;
      minutes: number;
      pool: TimerPool;
    };

/** One timer row of one user. */
function ownTimer(userId: string, key: string) {
  return and(eq(timers.userId, userId), eq(timers.id, key));
}

function rowToTimer(row: typeof timers.$inferSelect): TimerState {
  return {
    kind: row.kind,
    id: row.itemId,
    title: row.title,
    color: row.color,
    day: row.day as Day,
    leftMin: row.leftMin ?? undefined,
    creditedMin: row.creditedMin,
    startedAt: row.startedAt,
    runningSince: row.runningSince,
    accMs: row.accMs,
    segs: cleanSegments(row.segs) ?? undefined,
    touchedAt: row.touchedAt,
    lastActiveAt: row.lastActiveAt,
  };
}

/** All active and paused timers ordered by initial start time. */
export async function listTimers(
  exec: Db = appDb(),
  userId = currentUserId(),
): Promise<TimerState[]> {
  const rows = await exec
    .select()
    .from(timers)
    .where(eq(timers.userId, userId))
    .orderBy(asc(timers.startedAt), asc(timers.id));
  return rows.map(rowToTimer);
}

/** Current server timer pool with last-touched focus selected. */
export async function listTimerPool(exec: Db = appDb(), now = Date.now()): Promise<TimerPool> {
  return poolFromSessions(await listTimers(exec), null, now);
}

/**
 * Start a new timer in parallel, or pause/resume an existing one.
 * Runs in a transaction so concurrent toggles never drop segments.
 */
export async function toggleTimer(item: TimerItem, now = Date.now()): Promise<TimerPool> {
  const userId = currentUserId();
  const key = timerKey(item);
  const stamp = new Date(now);
  return appDb().transaction(async (tx) => {
    const [existing] = await tx.select().from(timers).where(ownTimer(userId, key)).for("update");
    if (!existing) {
      await tx.insert(timers).values({
        id: key,
        userId,
        kind: item.kind,
        itemId: item.id,
        title: item.title,
        color: item.color,
        day: item.day,
        leftMin: item.leftMin ?? null,
        startedAt: now,
        runningSince: now,
        accMs: 0,
        segs: null,
        touchedAt: now,
        lastActiveAt: now,
        createdAt: stamp,
        updatedAt: stamp,
      });
    } else if (existing.runningSince !== null) {
      const paused = pauseTimer(rowToTimer(existing), now);
      await tx
        .update(timers)
        .set({
          title: item.title || existing.title,
          color: item.color || existing.color,
          accMs: paused.accMs,
          segs: paused.segs ?? null,
          runningSince: null,
          touchedAt: now,
          lastActiveAt: now,
          updatedAt: stamp,
        })
        .where(ownTimer(userId, key));
    } else {
      await tx
        .update(timers)
        .set({
          title: item.title || existing.title,
          color: item.color || existing.color,
          runningSince: now,
          touchedAt: now,
          lastActiveAt: now,
          updatedAt: stamp,
        })
        .where(ownTimer(userId, key));
    }
    return poolFromSessions(await listTimers(tx, userId), key, now);
  });
}

/** Select another active or paused timer for the floating panel without changing running states. */
export async function focusTimer(key: string, now = Date.now()): Promise<TimerPool> {
  const userId = currentUserId();
  const stamp = new Date(now);
  return appDb().transaction(async (tx) => {
    const [updated] = await tx
      .update(timers)
      .set({ touchedAt: now, updatedAt: stamp })
      .where(ownTimer(userId, key))
      .returning({ id: timers.id });
    return poolFromSessions(await listTimers(tx, userId), updated ? key : null, now);
  });
}

/** With no explicit amount, credit only the missing part of the current goal. */
async function recordHabitMinutes(
  tx: Db,
  userId: string,
  state: TimerState,
  stamp: Date,
  toCredit?: number,
) {
  const [habit] = await tx
    .select()
    .from(habits)
    .where(and(eq(habits.id, state.id), eq(habits.userId, userId)));
  if (!habit) return { creditedMin: 0, leftMin: null };
  const [current] = await tx
    .select()
    .from(habitMarks)
    .where(and(eq(habitMarks.habitId, state.id), eq(habitMarks.day, state.day)))
    .for("update");
  const curVal = current && !current.deletedAt ? current.value : 0;
  const plan = habitPlanOn(habit, state.day);
  const minutes =
    toCredit ??
    (plan.kind === "time" && plan.dir === "build" ? Math.max(0, plan.goal - curVal) : 0);
  if (!minutes || (toCredit === undefined && elapsedMs(state, stamp.getTime()) < minutes * 60_000))
    return { creditedMin: 0, leftMin: minutes || null };
  const patch = markPatch(plan, curVal + minutes);
  const markId = current?.id ?? habitMarkId(state.id, state.day);
  await tx
    .insert(habitMarks)
    .values({
      id: markId,
      habitId: state.id,
      userId,
      day: state.day,
      value: patch.value,
      slip: patch.slip,
      createdAt: stamp,
      updatedAt: stamp,
      deletedAt: null,
    })
    .onConflictDoUpdate({
      target: habitMarks.id,
      set: { value: patch.value, slip: patch.slip, updatedAt: stamp, deletedAt: null },
    });
  return { creditedMin: minutes, leftMin: null };
}

/** Serialize threshold crossings with pauses and stops. A delayed request cannot affect a new session. */
export async function creditHabitGoal(key: string, startedAt: number, at = Date.now()) {
  const userId = currentUserId();
  return appDb().transaction(async (tx) => {
    const [row] = await tx.select().from(timers).where(ownTimer(userId, key)).for("update");
    let credited = false;
    if (row?.kind === "habit" && row.startedAt === startedAt && row.leftMin !== null) {
      const state = rowToTimer(row);
      const stamp = new Date(at);
      const credit = await recordHabitMinutes(tx, userId, state, stamp);
      credited = credit.creditedMin > 0;
      await tx
        .update(timers)
        .set({ ...credit, updatedAt: stamp })
        .where(ownTimer(userId, key));
    }
    return { credited, pool: poolFromSessions(await listTimers(tx, userId), null, at) };
  });
}

/**
 * Atomically remove a timer and record its elapsed minutes to `time_entries` or `habit_marks`.
 * If another device already stopped it, returns `alreadyStopped: true` without logging again.
 */
export async function stopTimer(key: string, opts?: { at?: number }): Promise<StopTimerResult> {
  const userId = currentUserId();
  const at = opts?.at ?? Date.now();
  const stamp = new Date(at);
  return appDb().transaction(async (tx) => {
    const [deleted] = await tx.delete(timers).where(ownTimer(userId, key)).returning();
    if (!deleted) {
      return {
        ok: true,
        alreadyStopped: true,
        minutes: 0,
        pool: poolFromSessions(await listTimers(tx, userId), null, at),
      };
    }

    const state = rowToTimer(deleted);
    const ms = elapsedMs(state, at);
    const minutes = minutesToRecord(ms);

    if (minutes > 0) {
      if (state.kind === "task") {
        const [taskRow] = await tx
          .select({ id: tasks.id })
          .from(tasks)
          .where(and(eq(tasks.id, state.id), eq(tasks.userId, userId)));
        if (taskRow) {
          const [current] = await tx
            .select({
              minutes: timeEntries.minutes,
              segments: timeEntries.segments,
              deletedAt: timeEntries.deletedAt,
            })
            .from(timeEntries)
            .where(and(eq(timeEntries.taskId, state.id), eq(timeEntries.day, state.day)))
            .for("update");
          const curMin = current && !current.deletedAt ? current.minutes : 0;
          const nextMin = spentAfter(curMin, minutes);
          const kept =
            current && !current.deletedAt
              ? (segmentsAfterEdit(current.segments, nextMin) ?? [])
              : [];
          const segments = cleanSegments([...kept, ...timerSegments(state, at)]);
          await tx
            .insert(timeEntries)
            .values({
              taskId: state.id,
              userId,
              day: state.day,
              minutes: nextMin,
              segments,
              createdAt: stamp,
              updatedAt: stamp,
              deletedAt: null,
            })
            .onConflictDoUpdate({
              target: [timeEntries.taskId, timeEntries.day],
              set: { minutes: nextMin, segments, updatedAt: stamp, deletedAt: null },
            });
        }
      } else {
        const remaining = minutes - (state.creditedMin ?? 0);
        if (remaining > 0) await recordHabitMinutes(tx, userId, state, stamp, remaining);
      }
    }

    const remaining = await listTimers(tx, userId);
    const nextFocus = removeFromPool(
      { sessions: [...remaining, state], focusedKey: key },
      key,
    ).focusedKey;
    if (nextFocus && remaining.length > 1) {
      const chosen = remaining.find((s) => timerKey(s) === nextFocus);
      const maxTouch = Math.max(...remaining.map((s) => s.touchedAt ?? 0));
      if (chosen && (chosen.touchedAt ?? 0) < maxTouch) {
        const bumped = Math.max(at, maxTouch + 1);
        await tx
          .update(timers)
          .set({ touchedAt: bumped, updatedAt: stamp })
          .where(ownTimer(userId, nextFocus));
        const finalSessions = await listTimers(tx, userId);
        return {
          ok: true,
          alreadyStopped: false,
          kind: state.kind,
          itemId: state.id,
          day: state.day,
          minutes,
          pool: poolFromSessions(finalSessions, nextFocus, at),
        };
      }
    }

    return {
      ok: true,
      alreadyStopped: false,
      kind: state.kind,
      itemId: state.id,
      day: state.day,
      minutes,
      pool: poolFromSessions(remaining, nextFocus, at),
    };
  });
}

/**
 * One-time migration of legacy localStorage sessions to PostgreSQL.
 * Existing server rows win (`ON CONFLICT DO NOTHING`) so stale devices never overwrite live state.
 */
export async function importTimers(
  legacy: readonly TimerState[],
  now = Date.now(),
): Promise<TimerPool> {
  const userId = currentUserId();
  const stamp = new Date(now);
  return appDb().transaction(async (tx) => {
    for (const s of legacy) {
      const key = timerKey(s);
      const segs = cleanSegments(s.segs);
      const startedAt = s.startedAt ?? segs?.[0]?.[0] ?? s.runningSince ?? s.touchedAt ?? now;
      const touchedAt = s.touchedAt ?? startedAt;
      const lastActiveAt = s.lastActiveAt ?? touchedAt;
      await tx
        .insert(timers)
        .values({
          id: key,
          userId,
          kind: s.kind,
          itemId: s.id,
          title: s.title,
          color: s.color,
          day: s.day,
          leftMin: s.leftMin ?? null,
          startedAt,
          runningSince: s.runningSince,
          accMs: Math.max(0, Math.round(s.accMs)),
          segs,
          touchedAt,
          lastActiveAt,
          createdAt: stamp,
          updatedAt: stamp,
        })
        .onConflictDoNothing({ target: [timers.userId, timers.id] });
    }
    return poolFromSessions(await listTimers(tx, userId), null, now);
  });
}

/**
 * Passive activity heartbeat for running timers (#766).
 * Only advances `last_active_at` when the previous heartbeat was within `SLEEP_GAP_MS` so waking
 * a sleeping device hours later never erases the sleep anchor used by Stage 2 (#767).
 */
export async function touchTimerActivity(now = Date.now()): Promise<number> {
  const updated = await appDb()
    .update(timers)
    .set({ lastActiveAt: now })
    .where(
      and(
        eq(timers.userId, currentUserId()),
        isNotNull(timers.runningSince),
        lt(timers.lastActiveAt, now),
        gt(timers.lastActiveAt, now - SLEEP_GAP_MS),
      ),
    )
    .returning({ id: timers.id });
  return updated.length;
}
