// Server-backed timer pool tests (#766). Requires Postgres and DATABASE_URL.
// Fictitious records only, with test-766-… IDs; deleted after the test.
import { afterAll, describe, expect, test } from "bun:test";
import { and, eq, like } from "drizzle-orm";
import type { Draft } from "~/data/collections";
import { appDb } from "~/db/client";
import { habitMarks, habits, tasks, timeEntries, timers } from "~/db/schema";
import { SLEEP_GAP_MS, startTimer, timerKey } from "~/lib/timer";
import { type AuthSession, runWithSession } from "./auth-context";
import { saveRecord } from "./records";
import { wipeAll } from "./snapshot";
import {
  creditHabitGoal,
  focusTimer,
  importTimers,
  listTimerPool,
  stopTimer,
  toggleTimer,
  touchTimerActivity,
} from "./timers";

const hasDb = !!process.env.DATABASE_URL;
const P = `test-766-${Date.now().toString(36)}`;
const DAY = "2026-12-29" as const;

async function makeTask(suffix: string, title: string) {
  const id = `${P}-task-${suffix}`;
  const draft: Draft<"tasks"> = {
    id,
    title,
    note: "",
    projectId: null,
    date: DAY,
    dayPart: "day",
    status: "open",
    repeat: null,
    repeatDone: [],
    repeatSkip: [],
  };
  const res = await saveRecord("tasks", draft, null, new Date("2026-12-29T10:00:00Z"));
  if (!res.ok) throw new Error("failed to create test task");
  return id;
}

async function makeHabit(suffix: string, title: string, goal: number) {
  const id = `${P}-habit-${suffix}`;
  const draft: Draft<"habits"> = {
    id,
    title,
    kind: "time",
    dir: "build",
    goal,
    unit: "min",
    weekdays: [0, 1, 2, 3, 4, 5, 6],
    dayPart: "any",
    color: "#4CC38A",
    icon: "leaf",
    projectId: null,
    archived: false,
    sphereIds: [],
  };
  const res = await saveRecord("habits", draft, null, new Date("2026-12-29T10:00:00Z"));
  if (!res.ok) throw new Error("failed to create test habit");
  return id;
}

describe.skipIf(!hasDb)("server-synced timers (#766)", () => {
  afterAll(async () => {
    await appDb()
      .delete(timers)
      .where(like(timers.itemId, `${P}%`));
    await appDb()
      .delete(timeEntries)
      .where(like(timeEntries.taskId, `${P}%`));
    await appDb()
      .delete(habitMarks)
      .where(like(habitMarks.habitId, `${P}%`));
    await appDb()
      .delete(tasks)
      .where(like(tasks.id, `${P}%`));
    await appDb()
      .delete(habits)
      .where(like(habits.id, `${P}%`));
  });

  test("parallel timers toggle, focus, and prefer running timer after stop", async () => {
    const t1 = await makeTask("a", "Fictitious dishes");
    const t2 = await makeTask("b", "Fictitious lecture");
    const t3 = await makeTask("c", "Fictitious tea");
    const item1 = {
      kind: "task" as const,
      id: t1,
      title: "Fictitious dishes",
      color: "",
      day: DAY,
    };
    const item2 = {
      kind: "task" as const,
      id: t2,
      title: "Fictitious lecture",
      color: "",
      day: DAY,
    };
    const item3 = { kind: "task" as const, id: t3, title: "Fictitious tea", color: "", day: DAY };

    // Start t1 and t2 in parallel
    let pool = await toggleTimer(item1, 10_000);
    expect(pool.focusedKey).toBe(timerKey(item1));
    pool = await toggleTimer(item2, 20_000);
    expect(pool.focusedKey).toBe(timerKey(item2));
    expect(pool.sessions.filter((s) => s.id.startsWith(P))).toHaveLength(2);

    // Pause t1: accumulates 30s segment and focuses t1
    pool = await toggleTimer(item1, 40_000);
    const paused1 = pool.sessions.find((s) => s.id === t1);
    expect(paused1?.runningSince).toBeNull();
    expect(paused1?.accMs).toBe(30_000);
    expect(paused1?.segs).toEqual([[10_000, 40_000]]);
    expect(paused1?.startedAt).toBe(10_000);
    expect(pool.focusedKey).toBe(timerKey(item1));

    // Start t3 then stop t3: next focus prefers remaining running t2 over paused t1
    await toggleTimer(item3, 50_000);
    const stopped3 = await stopTimer(timerKey(item3), { at: 52_000 });
    expect(stopped3.alreadyStopped).toBe(false);
    expect(stopped3.minutes).toBe(0);
    expect(stopped3.pool.focusedKey).toBe(timerKey(item2));
    // Reloading from server preserves t2 focus
    expect((await listTimerPool()).focusedKey).toBe(timerKey(item2));

    // Explicit focus switches panel back to paused t1
    pool = await focusTimer(timerKey(item1), 60_000);
    expect(pool.focusedKey).toBe(timerKey(item1));

    // Clean up t1 and t2
    await stopTimer(timerKey(item1), { at: 61_000 });
    await stopTimer(timerKey(item2), { at: 80_000 });
  });

  test("atomic stop records task time once even when two devices stop the same timer", async () => {
    const id = await makeTask("atomic", "Fictitious report");
    const item = { kind: "task" as const, id, title: "Fictitious report", color: "", day: DAY };
    const start = 1_767_000_000_000;
    await toggleTimer(item, start);

    // Concurrent stop calls from two devices
    const [r1, r2] = await Promise.all([
      stopTimer(timerKey(item), { at: start + 15 * 60_000 }),
      stopTimer(timerKey(item), { at: start + 20 * 60_000 }),
    ]);

    const winners = [r1, r2].filter((r) => !r.alreadyStopped);
    const losers = [r1, r2].filter((r) => r.alreadyStopped);
    expect(winners).toHaveLength(1);
    expect(losers).toHaveLength(1);
    expect(losers[0]?.minutes).toBe(0);

    const [entry] = await appDb()
      .select()
      .from(timeEntries)
      .where(and(eq(timeEntries.taskId, id), eq(timeEntries.day, DAY)));
    expect(entry?.minutes).toBe(winners[0]?.minutes);
    expect(entry?.segments).toHaveLength(1);
  });

  test("goal credit survives two devices, pauses and a concurrent stop without double counting", async () => {
    const id = await makeHabit("walk", "Fictitious walk", 10);
    const item = { kind: "habit" as const, id, title: "Walk", color: "", day: DAY, leftMin: 10 };
    const key = timerKey(item);
    const minute = 60_000;
    const start = 1_767_000_100_000;
    const value = async () =>
      (await appDb().select().from(habitMarks).where(eq(habitMarks.habitId, id)))[0]?.value;
    await toggleTimer(item, start - 5 * minute);
    await stopTimer(key, { at: start - minute });
    expect(await value()).toBe(4);
    await toggleTimer({ ...item, leftMin: 6 }, start);
    expect((await creditHabitGoal(key, start, start + 6 * minute - 1)).credited).toBe(false);
    expect(await value()).toBe(4);
    const results = await Promise.all(
      [1, 2].map(() => creditHabitGoal(key, start, start + 6 * minute)),
    );
    expect(results.filter((r) => r.credited)).toHaveLength(1);
    expect(await value()).toBe(10);
    for (const result of results)
      expect(result.pool.sessions.find((s) => s.id === id)).toMatchObject({
        creditedMin: 6,
        runningSince: start,
      });
    await toggleTimer(item, start + 7 * minute);
    await toggleTimer(item, start + 10 * minute);
    const stops = await Promise.all([1, 2].map(() => stopTimer(key, { at: start + 14 * minute })));
    expect(stops.map((r) => r.minutes).sort((a, b) => a - b)).toEqual([0, 11]);
    expect(await value()).toBe(15);
  });

  test("late goal requests cannot credit a replacement timer and a direct stop keeps overtime", async () => {
    const id = await makeHabit("late", "Fictitious ride", 10);
    const item = { kind: "habit" as const, id, title: "Ride", color: "", day: DAY, leftMin: 10 };
    const key = timerKey(item);
    const start = 1_767_000_100_000;
    await toggleTimer(item, start);
    await stopTimer(key, { at: start + 1000 });
    await toggleTimer(item, start + 2000);
    expect((await creditHabitGoal(key, start, start + 15 * 60_000)).credited).toBe(false);
    await stopTimer(key, { at: start + 2000 + 15 * 60_000 });
    const [mark] = await appDb().select().from(habitMarks).where(eq(habitMarks.habitId, id));
    expect(mark?.value).toBe(15);
  });

  test("passive activity heartbeat advances within sleep gap and freezes across sleep gap", async () => {
    const id = await makeTask("sleep", "Fictitious reading");
    const item = { kind: "task" as const, id, title: "Fictitious reading", color: "", day: DAY };
    const t0 = 1_767_000_200_000;
    await toggleTimer(item, t0);

    // 60 s later: continuous activity updates lastActiveAt
    await touchTimerActivity(t0 + 60_000);
    let [row] = await appDb()
      .select()
      .from(timers)
      .where(eq(timers.id, timerKey(item)));
    expect(row?.lastActiveAt).toBe(t0 + 60_000);

    // 2 hours later (device woke from sleep): gap >= SLEEP_GAP_MS leaves lastActiveAt frozen
    await touchTimerActivity(t0 + 60_000 + SLEEP_GAP_MS + 3_600_000);
    [row] = await appDb()
      .select()
      .from(timers)
      .where(eq(timers.id, timerKey(item)));
    expect(row?.lastActiveAt).toBe(t0 + 60_000);

    await stopTimer(timerKey(item), { at: t0 + 61_000 });
  });

  test("timers of one user are invisible and untouchable for another (#526)", async () => {
    const friend: AuthSession = {
      userId: `${P}-friend`,
      role: "friend",
      email: null,
      name: "Anna",
    };
    const id = await makeTask("private", "Fictitious private task");
    const item = {
      kind: "task" as const,
      id,
      title: "Fictitious private task",
      color: "",
      day: DAY,
    };
    const key = timerKey(item);
    const t0 = 1_767_000_300_000;
    await toggleTimer(item, t0);

    await runWithSession(friend, async () => {
      expect((await listTimerPool()).sessions).toHaveLength(0);
      expect((await focusTimer(key, t0 + 1_000)).sessions).toHaveLength(0);
      expect((await stopTimer(key, { at: t0 + 60_000 })).alreadyStopped).toBe(true);
      expect(await touchTimerActivity(t0 + 60_000)).toBe(0);
      // The same key makes a separate timer; stopping it never writes time to a foreign task.
      const own = await toggleTimer(item, t0 + 60_000);
      expect(own.sessions).toHaveLength(1);
      expect(own.sessions[0]?.startedAt).toBe(t0 + 60_000);
      const stopped = await stopTimer(key, { at: t0 + 20 * 60_000 });
      expect(stopped.alreadyStopped).toBe(false);
      expect(await appDb().select().from(timeEntries).where(eq(timeEntries.taskId, id))).toEqual(
        [],
      );
      await importTimers([startTimer(item, t0)], t0 + 60_000);
      await wipeAll();
      expect((await listTimerPool()).sessions).toHaveLength(0);
    });

    // The owner's timer survived all of it, still running from its own start
    const mine = (await listTimerPool()).sessions.find((s) => s.id === id);
    expect(mine?.runningSince).toBe(t0);
    expect(mine?.lastActiveAt).toBe(t0);
    await stopTimer(key, { at: t0 + 10 * 60_000 });
    const [entry] = await appDb().select().from(timeEntries).where(eq(timeEntries.taskId, id));
    expect(entry?.minutes).toBe(10);
    expect(entry?.userId).toBe("owner");
  });

  test("importTimers migrates legacy sessions once without overwriting server state", async () => {
    const id = await makeTask("legacy", "Fictitious legacy");
    const item = { kind: "task" as const, id, title: "Fictitious legacy", color: "", day: DAY };
    const legacySession = { ...startTimer(item, 50_000), accMs: 90_000 };

    // First import creates row
    await importTimers([legacySession], 100_000);
    let [row] = await appDb()
      .select()
      .from(timers)
      .where(eq(timers.id, timerKey(item)));
    expect(row?.accMs).toBe(90_000);
    expect(row?.startedAt).toBe(50_000);

    // Second import with stale data does not overwrite existing row
    await importTimers([{ ...legacySession, accMs: 5_000 }], 120_000);
    [row] = await appDb()
      .select()
      .from(timers)
      .where(eq(timers.id, timerKey(item)));
    expect(row?.accMs).toBe(90_000);

    await stopTimer(timerKey(item), { at: 121_000 });
  });
});
