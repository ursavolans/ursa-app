import { describe, expect, test } from "bun:test";
import { doneText, photoStep, previewFacts, stateText } from "./day-preview";
import type { HabitMarkRecord, HabitRecord } from "./habits";
import type { BoardTask } from "./today-board";

const TODAY = "2026-12-29";
const task = (id: string, date: string, status = "open") =>
  ({ id, date, status, itemKind: "task", dayPart: "any", deletedAt: null }) as BoardTask;
const habit = { id: "h", kind: "check", dir: "build", goal: 1 } as unknown as HabitRecord;
const marks = (day: string) =>
  new Map([
    [
      `h_${day}`,
      { id: `h_${day}`, habitId: "h", day, value: 1, deletedAt: null } as HabitMarkRecord,
    ],
  ]);
const facts = (day: string, tasks: BoardTask[], m = new Map<string, HabitMarkRecord>()) =>
  previewFacts(day, TODAY, tasks, new Map(), [habit], m);

describe("facts of a day (#770)", () => {
  test("a past day tells what was done", () => {
    const day = "2026-12-20";
    const tasks = [task("a", day, "done"), task("b", day, "done"), task("c", day)];
    expect(facts(day, tasks, marks(day))).toBe("2 tasks · 1 habit");
    expect(facts(day, tasks)).toBe("2 tasks");
    expect(facts(day, [])).toBe("");
    expect(doneText(day, TODAY, tasks, [], new Map())).toBe("2 tasks");
  });
  test("today tells the plan and the habits kept", () => {
    const tasks = [task("a", TODAY, "done"), task("b", TODAY)];
    expect(facts(TODAY, tasks, marks(TODAY))).toBe("1 of 2 done · 1 habit");
  });
  test("a later day tells the plan", () => {
    expect(facts("2026-12-30", [task("a", "2026-12-30")])).toBe("1 task");
    expect(facts("2026-12-30", [])).toBe("Nothing planned");
  });
});

test("mood and energy, or the one that is set", () => {
  expect(stateText("Calm", 7)).toBe("Calm · 7 / 10");
  expect(stateText("Calm", null)).toBe("Calm");
  expect(stateText(null, 7)).toBe("Energy 7 / 10");
  expect(stateText(null, null)).toBe("No mood yet");
});

describe("arrows walk over the days with a photo", () => {
  const days = ["2026-12-20", "2026-11-28", "2026-12-05"];
  test("to the neighbour, also from a day without a photo and into another month", () => {
    expect(photoStep(days, "2026-12-05", 1)).toBe("2026-12-20");
    expect(photoStep(days, "2026-12-10", -1)).toBe("2026-12-05");
    expect(photoStep(days, "2026-12-05", -1)).toBe("2026-11-28");
  });
  test("past the last one they start over", () => {
    expect(photoStep(days, "2026-12-20", 1)).toBe("2026-11-28");
    expect(photoStep(days, "2026-11-28", -1)).toBe("2026-12-20");
  });
  test("nowhere to go", () => {
    expect(photoStep([], TODAY, 1)).toBeNull();
    expect(photoStep([TODAY], TODAY, 1)).toBeNull();
  });
});
