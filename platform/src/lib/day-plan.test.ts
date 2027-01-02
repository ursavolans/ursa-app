import { describe, expect, test } from "bun:test";
import { dayOf } from "./dates";
import { isInactiveTask, planDays, type PlanProject, type PlanTask } from "./day-plan";

const today = "2026-12-08";
const projects: PlanProject[] = [
  { id: "p-active", deletedAt: null, status: "active" },
  { id: "p-frozen", deletedAt: null, status: "frozen" },
];

function task(extra: Partial<PlanTask> & { date?: string | null }): PlanTask {
  return {
    deletedAt: null,
    status: "open",
    date: "2026-12-10",
    projectId: null,
    ...extra,
  };
}

describe("plan dots (#67, #896)", () => {
  test("repeating task (#84) never lights a dot — neither on series start nor occurrences", () => {
    const tasks = [
      task({ date: "2026-12-10", repeat: { unit: "day", every: 1 } }),
      task({ date: "2026-12-12" }),
    ];
    expect([...planDays(tasks, projects, today)]).toEqual(["2026-12-12"]);
  });

  test("task in inactive project does not light a dot", () => {
    expect(
      isInactiveTask(task({ projectId: "p-frozen" }), new Map(projects.map((p) => [p.id, p]))),
    ).toBe(true);
    expect([
      ...planDays([task({ date: "2026-12-10", projectId: "p-frozen" })], projects, today),
    ]).toEqual([]);
    expect([
      ...planDays([task({ date: "2026-12-10", projectId: "p-active" })], projects, today),
    ]).toEqual(["2026-12-10"]);
  });
});

describe("plan dots by day", () => {
  const of = (patch: Record<string, unknown>) => ({
    deletedAt: null,
    status: "open",
    date: "2026-12-20",
    ...patch,
  });
  const days = (tasks: ReturnType<typeof of>[]) => [...planDays(tasks, [], "2026-12-12")].sort();

  test("past days and today never show a dot, whether tasks are open or done (#896)", () => {
    expect(
      days([
        of({ status: "done", date: "2026-12-10" }),
        of({ status: "open", date: "2026-12-11" }),
        of({ status: "done", date: "2026-12-12" }),
        of({ status: "open", date: "2026-12-12" }),
      ]),
    ).toEqual([]);
  });

  test("future days count open tasks only", () => {
    expect(days([of({ date: "2026-12-20" }), of({ status: "done", date: "2026-12-21" })])).toEqual([
      "2026-12-20",
    ]);
  });

  test("cancelled, deleted, repeating and undated tasks give no dot on future days", () => {
    expect(
      days([
        of({ status: "cancelled" }),
        of({ deletedAt: new Date() }),
        of({ repeat: { freq: "day" } }),
        of({ date: null }),
      ]),
    ).toEqual([]);
  });

  test("respects the 04:00 Finland day boundary", () => {
    const tasks = [task({ date: "2027-01-02" })];
    // 03:59 in Finland (UTC+2 in January): still 2027-01-01, so 2027-01-02 is a future day
    const beforeBoundary = dayOf("2027-01-02T01:59:00Z");
    expect(beforeBoundary).toBe("2027-01-01");
    expect([...planDays(tasks, [], beforeBoundary)]).toEqual(["2027-01-02"]);

    // 04:00 in Finland: now 2027-01-02, so 2027-01-02 is today and has no dot
    const atBoundary = dayOf("2027-01-02T02:00:00Z");
    expect(atBoundary).toBe("2027-01-02");
    expect([...planDays(tasks, [], atBoundary)]).toEqual([]);
  });
});
