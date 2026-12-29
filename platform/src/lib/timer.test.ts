import { describe, expect, test } from "bun:test";
import {
  EMPTY_POOL,
  SLEEP_GAP_MS,
  clockText,
  completeTimedTaskPatch,
  elapsedMs,
  leftMs,
  minutesToRecord,
  nextLastActiveAt,
  parseTimer,
  pauseTimer,
  poolFromSessions,
  resumeTimer,
  startTimer,
  timerSegments,
  timerToStopForTask,
  toggleInPool,
} from "./timer";

const task = { kind: "task" as const, id: "t1", title: "Task", color: "#000", day: "2026-12-13" };

describe("timer", () => {
  test("advances by wall clock; pause stops; resume continues accumulating", () => {
    let s = startTimer(task, 1_000);
    expect(elapsedMs(s, 61_000)).toBe(60_000);
    s = pauseTimer(s, 61_000);
    expect(elapsedMs(s, 999_999)).toBe(60_000);
    expect(pauseTimer(s, 70_000)).toBe(s);
    s = resumeTimer(s, 100_000);
    expect(elapsedMs(s, 130_000)).toBe(90_000);
    expect(resumeTimer(s, 200_000)).toBe(s);
  });

  test("minutes to record", () => {
    expect(minutesToRecord(4_999)).toBe(0);
    expect(minutesToRecord(5_000)).toBe(1);
    expect(minutesToRecord(89_000)).toBe(1);
    expect(minutesToRecord(91_000)).toBe(2);
    expect(minutesToRecord(25 * 60_000)).toBe(25);
  });

  test("habit: remaining time toward goal and ring progress", () => {
    const s = startTimer({ ...task, kind: "habit", leftMin: 20 }, 0);
    expect(leftMs(s, 5 * 60_000)).toBe(15 * 60_000);
    expect(leftMs(s, 30 * 60_000)).toBe(0);
    expect(leftMs(startTimer(task, 0), 1)).toBeNull();
  });

  test("hours", () => {
    expect(clockText(0)).toBe("0:00");
    expect(clockText(65_000)).toBe("1:05");
    expect(clockText(3_723_000)).toBe("1:02:03");
  });

  test("storage: valid state restores; malformed drops timer", () => {
    const s = startTimer(task, 5);
    expect(parseTimer(JSON.stringify(s))).toEqual({ ...s, leftMin: undefined });
    expect(parseTimer("{")).toBeNull();
    expect(parseTimer(JSON.stringify({ kind: "x" }))).toBeNull();
    expect(parseTimer(null)).toBeNull();
  });

  test("completeTimedTaskPatch: marks open regular task done and is idempotent", () => {
    const at = new Date("2026-12-13T12:00:00Z");
    expect(
      completeTimedTaskPatch(
        { date: "2026-12-13", status: "open", doneAt: null },
        "2026-12-13",
        "2026-12-13",
        at,
      ),
    ).toEqual({ status: "done", doneAt: at });

    expect(
      completeTimedTaskPatch(
        { date: "2026-12-13", status: "done", doneAt: at },
        "2026-12-13",
        "2026-12-13",
        at,
      ),
    ).toBeNull();
  });

  test("completeTimedTaskPatch: marks repeating occurrence done without toggling off", () => {
    const at = new Date("2026-12-13T12:00:00Z");
    const endless = {
      date: "2026-12-10",
      status: "open",
      doneAt: null,
      repeat: { unit: "day" as const, every: 1 },
      repeatDone: ["2026-12-10"],
    };
    expect(completeTimedTaskPatch(endless, "2026-12-13", "2026-12-13", at)).toEqual({
      repeatDone: ["2026-12-10", "2026-12-13"],
      status: "open",
      doneAt: null,
    });
    // Already completed occurrence is a no-op
    expect(
      completeTimedTaskPatch(
        { ...endless, repeatDone: ["2026-12-10", "2026-12-13"] },
        "2026-12-13",
        "2026-12-13",
        at,
      ),
    ).toBeNull();

    // Final occurrence closes the series
    const final = {
      date: "2026-12-13",
      status: "open",
      doneAt: null,
      repeat: { unit: "day" as const, every: 1, count: 1 },
      repeatDone: [],
    };
    expect(completeTimedTaskPatch(final, "2026-12-13", "2026-12-13", at)).toEqual({
      repeatDone: ["2026-12-13"],
      status: "done",
      doneAt: at,
    });
  });
});

describe("parallel timers pool (study 152)", () => {
  test("starts multiple timers simultaneously, preserves last-touched focus, and migrates legacy JSON", async () => {
    const {
      EMPTY_POOL,
      focusedTimer,
      parseTimerPool,
      removeFromPool,
      startTimer,
      timerKey,
      toggleInPool,
    } = await import("./timer");

    const t1 = {
      kind: "task" as const,
      id: "t1",
      title: "Knitting",
      color: "#5588aa",
      day: "2026-12-23" as const,
    };
    const t2 = {
      kind: "task" as const,
      id: "t2",
      title: "Baking",
      color: "#cc8855",
      day: "2026-12-23" as const,
    };

    // Legacy single-timer payload migrates cleanly
    const legacy = parseTimerPool(JSON.stringify(startTimer(t1, 1_000)));
    expect(legacy.sessions).toHaveLength(1);
    expect(focusedTimer(legacy)?.id).toBe("t1");

    // Starting t2 keeps t1 running in parallel and focuses t2
    let pool = toggleInPool(EMPTY_POOL, t1, 1_000);
    pool = toggleInPool(pool, t2, 2_000);
    expect(pool.sessions).toHaveLength(2);
    expect(pool.sessions.every((s) => s.runningSince !== null)).toBe(true);
    expect(focusedTimer(pool)?.id).toBe("t2");

    // Pausing t1 keeps t1 focused (last touched) while t2 keeps running
    pool = toggleInPool(pool, t1, 3_000);
    expect(focusedTimer(pool)?.id).toBe("t1");
    expect(focusedTimer(pool)?.runningSince).toBeNull();

    // Removing t1 focuses remaining running timer t2
    pool = removeFromPool(pool, timerKey(t1));
    expect(pool.sessions).toHaveLength(1);
    expect(focusedTimer(pool)?.id).toBe("t2");
  });

  test("records running stretches without pauses (#618)", () => {
    let s = startTimer({ kind: "task", id: "t", title: "T", color: "", day: "2026-12-20" }, 1_000);
    s = pauseTimer(s, 5_000);
    s = resumeTimer(s, 9_000);
    expect(timerSegments(s, 12_000)).toEqual([
      [1_000, 5_000],
      [9_000, 12_000],
    ]);
    expect(parseTimer(JSON.stringify(s))?.segs).toEqual([[1_000, 5_000]]);
  });

  test("preserves startedAt and freezes lastActiveAt across sleep gaps (#766)", () => {
    let s = startTimer(task, 1_000);
    expect(s.startedAt).toBe(1_000);
    expect(s.lastActiveAt).toBe(1_000);
    s = pauseTimer(s, 61_000);
    expect(s.startedAt).toBe(1_000);
    expect(s.lastActiveAt).toBe(61_000);
    s = resumeTimer(s, 120_000);
    expect(s.startedAt).toBe(1_000);
    expect(s.lastActiveAt).toBe(120_000);

    // Within sleep gap: advances; across sleep gap (>= 5 min) or backwards: preserved
    expect(nextLastActiveAt(10_000, 10_000 + 60_000)).toBe(70_000);
    expect(nextLastActiveAt(10_000, 10_000 + SLEEP_GAP_MS)).toBeNull();
    expect(nextLastActiveAt(10_000, 9_000)).toBeNull();

    // Legacy localStorage payload without startedAt derives it from segs or runningSince
    const legacy = parseTimer(
      JSON.stringify({
        kind: "task",
        id: "t1",
        title: "Old",
        color: "",
        day: "2026-12-20",
        runningSince: null,
        accMs: 60_000,
        segs: [[5_000, 65_000]],
      }),
    );
    expect(legacy?.startedAt).toBe(5_000);
    expect(legacy?.lastActiveAt).toBe(5_000);
  });

  test("poolFromSessions picks preferred focus or most recently touched session (#766)", () => {
    const s1 = { ...startTimer({ ...task, id: "t1" }, 1_000), touchedAt: 1_000 };
    const s2 = { ...startTimer({ ...task, id: "t2" }, 2_000), touchedAt: 5_000 };
    const s3 = { ...startTimer({ ...task, id: "t3" }, 3_000), touchedAt: 3_000 };
    expect(poolFromSessions([]).focusedKey).toBeNull();
    expect(poolFromSessions([s1, s2, s3]).focusedKey).toBe("task:t2");
    expect(poolFromSessions([s1, s2, s3], "task:t1").focusedKey).toBe("task:t1");
    expect(poolFromSessions([s1, s2, s3], "task:gone").focusedKey).toBe("task:t2");
  });

  test("timerToStopForTask matches regular tasks and same-day repeating occurrences only (#766)", () => {
    const pool = toggleInPool(EMPTY_POOL, { ...task, id: "t1", day: "2026-12-29" }, 1_000);
    expect(timerToStopForTask(pool, "t1")?.id).toBe("t1");
    expect(timerToStopForTask(pool, "other")).toBeNull();
    expect(timerToStopForTask(pool, "t1", "2026-12-29")?.id).toBe("t1");
    expect(timerToStopForTask(pool, "t1", "2026-12-28")).toBeNull();
  });
});
