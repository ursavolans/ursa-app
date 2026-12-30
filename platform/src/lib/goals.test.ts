import { expect, test } from "bun:test";
import {
  type GoalLike,
  goalNextYear,
  goalOutcome,
  goalProjects,
  goalProjectsText,
  goalProjectText,
  goalsOfProject,
  goalsOfYear,
  goalStateIn,
  moveGoalYears,
} from "./goals";

const goal = (id: string, over: Partial<GoalLike> = {}): GoalLike => ({
  id,
  title: `Dummy ${id}`,
  why: "",
  years: [2027],
  status: "open",
  closedAt: null,
  projectIds: [],
  sphereIds: [],
  order: null,
  createdAt: "2026-12-30T10:00:00.000Z",
  deletedAt: null,
  ...over,
});
const project = (id: string, status = "active", deletedAt: string | null = null) => ({
  id,
  title: `Dummy ${id}`,
  status,
  deletedAt,
});

test("a board shows its own goals, the open ones first", () => {
  const goals = [
    goal("done", { status: "reached", order: 1 }),
    goal("second", { order: 3 }),
    goal("first", { order: 2 }),
    goal("other", { years: [2026] }),
    goal("deleted", { deletedAt: "2026-12-30T11:00:00.000Z" }),
  ];
  expect(goalsOfYear(goals, 2027).map((g) => g.id)).toEqual(["first", "second", "done"]);
});

test("a goal carried on stays on the earlier board as continued", () => {
  const g = goal("a", { years: [2027, 2028], status: "reached", closedAt: "2028-11-03T10:00:00Z" });
  expect(goalStateIn(g, 2027)).toBe("continued");
  expect(goalOutcome(g, 2027)).toBe("Continued into 2028");
  expect(goalStateIn(g, 2028)).toBe("reached");
  expect(goalOutcome(g)).toBe("Reached · 3 Nov");
  expect(goalOutcome(goal("b"))).toBe("");
  expect(goalOutcome(goal("c", { status: "let_go" }))).toBe("Let go");
});

test("a goal goes on only once its year has come", () => {
  expect(goalNextYear(goal("a"), 2026)).toBeNull();
  expect(goalNextYear(goal("a"), 2027)).toBe(2028);
  expect(goalNextYear(goal("a", { years: [2024] }), 2027)).toBe(2027);
});

test("moving a goal to another year keeps the boards before it", () => {
  expect(moveGoalYears([2026], 2027)).toEqual([2027]);
  expect(moveGoalYears([2026, 2027], 2028)).toEqual([2026, 2028]);
  expect(moveGoalYears([2026, 2027], 2026)).toEqual([2026]);
  expect(moveGoalYears([2026, 2027], 2027)).toEqual([2026, 2027]);
});

test("linked projects: deleted ones do not count, completed ones are named", () => {
  const projects = [project("p1", "done"), project("p2"), project("p3", "active", "2026-12-30")];
  const linked = goalProjects({ projectIds: ["p2", "p1", "p3", "gone"] }, projects);
  expect(linked.map((p) => p.id)).toEqual(["p2", "p1"]);
  expect(goalProjectsText(linked)).toBe("2 projects · 1 completed");
  expect(goalProjectsText([project("p2")])).toBe("1 project");
  expect(goalProjectsText([])).toBe("No project yet");
});

test("a project finds its goals, the latest year first", () => {
  const goals = [
    goal("old", { years: [2026], projectIds: ["p"] }),
    goal("new", { projectIds: ["q", "p"] }),
    goal("none"),
  ];
  expect(goalsOfProject(goals, "p").map((g) => g.id)).toEqual(["new", "old"]);
});

test("a project takes the name and the why; a long name is cut at a word and kept whole", () => {
  expect(goalProjectText({ title: " Dummy lake ", why: "To rest" })).toEqual({
    title: "Dummy lake",
    vision: "To rest",
  });
  const title = "Dummy word ".repeat(10).trim();
  const long = goalProjectText({ title, why: "Because" });
  expect(long.title.length).toBeLessThanOrEqual(80);
  expect(title.startsWith(`${long.title} `)).toBe(true);
  expect(long.vision).toBe(`${title}\n\nBecause`);
});
