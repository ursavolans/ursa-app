import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { currentPart, LARGE_SCREEN, projectLine, todayCaption, openAndDone } from "./large-screen";
import type { BoardProject, BoardTask } from "./today-board";

const DAY = "2026-12-30";
const task = (over: Partial<BoardTask> & Pick<BoardTask, "id">): BoardTask => ({
  title: over.id,
  note: "",
  date: DAY,
  dayPart: "any",
  status: "open",
  order: 0,
  projectId: null,
  deletedAt: null,
  createdAt: "2026-12-01T10:00:00Z",
  sphereIds: [],
  ...over,
});
const none: ReadonlyMap<string, BoardProject> = new Map();

test("the script and the styles agree on what a large screen is", () => {
  const css = readFileSync(join(import.meta.dir, "../styles/large-screen.css"), "utf8");
  expect(css).toContain(`@media ${LARGE_SCREEN} {`);
});

test("Today tells how many tasks are left and names the first of them by the parts of the day", () => {
  const tasks = [
    task({ id: "a", title: "Call a friend", dayPart: "evening", order: 1 }),
    task({ id: "b", title: "Water seedlings", dayPart: "morning", order: 5 }),
    task({ id: "c", title: "Pay the bill", dayPart: "morning", order: 1, status: "done" }),
    task({ id: "d", title: "Another day", date: "2026-12-31" }),
  ];
  expect(todayCaption(tasks, none, DAY)).toBe("2 left · Water seedlings");
});

test("a repeating task counts by the mark of the day", () => {
  const series = {
    repeat: { unit: "day", every: 1 },
    date: "2026-12-01",
  } satisfies Partial<BoardTask>;
  const open = task({ id: "a", title: "Stretch", ...series, repeatDone: ["2026-12-29"] });
  expect(todayCaption([open], none, DAY)).toBe("1 left · Stretch");
  expect(todayCaption([{ ...open, repeatDone: [DAY] }], none, DAY)).toBe("All done");
});

test("nothing left, and tasks of a frozen project", () => {
  expect(todayCaption([], none, DAY)).toBe("Nothing planned for this day.");
  const frozen = new Map([["p", { id: "p", title: "Later", status: "frozen", deletedAt: null }]]);
  expect(todayCaption([task({ id: "a", projectId: "p" })], frozen, DAY)).toBe(
    "Nothing planned for this day.",
  );
});

test("the current part of the day belongs to today, and the night to the evening before it", () => {
  // Finland is two hours ahead of UTC in winter
  const at = (iso: string) => currentPart(DAY, Date.parse(iso));
  expect(at("2026-12-30T01:59:00Z")).toBeNull();
  expect(at("2026-12-30T02:00:00Z")).toBe("morning");
  expect(at("2026-12-30T10:00:00Z")).toBe("day");
  expect(at("2026-12-30T16:00:00Z")).toBe("evening");
  expect(at("2026-12-31T01:59:00Z")).toBe("evening");
  expect(at("2026-12-31T12:00:00Z")).toBeNull();
});

const project = { id: "p", nextTaskId: null, deadline: null, status: "active" } as const;

test("a project names its next step or asks for what is missing", () => {
  const tasks = [
    task({ id: "a", title: "Water seedlings", projectId: "p" }),
    task({ id: "b", projectId: "p", status: "done" }),
  ];
  const line = (nextTaskId: string | null, rows = tasks) =>
    projectLine({ ...project, nextTaskId }, rows, DAY).text;
  expect(line("a")).toBe("Next · Water seedlings");
  expect(line("b")).toBe("Choose the next step");
  expect(line(null)).toBe("Choose the next step");
  // Finished, removed and other projects' tasks are not open tasks of this one
  const gone = task({ id: "c", projectId: "p", deletedAt: "2026-12-29T10:00:00Z" });
  expect(line(null, [tasks[1]!, gone, task({ id: "d", projectId: "q" })])).toBe("Add a task");
});

test("a deadline takes the place of the next step when it has passed or is a week away", () => {
  const tasks = [task({ id: "a", title: "Water seedlings", projectId: "p" })];
  const line = (deadline: string) =>
    projectLine({ ...project, nextTaskId: "a", deadline }, tasks, "2027-01-10");
  expect(line("2027-01-09")).toEqual({ text: "Was due 9 Jan", late: true });
  expect(line("2027-01-10")).toEqual({ text: "Due today", late: false });
  expect(line("2027-01-15")).toEqual({ text: "5 d left · 15 Jan", late: false });
  expect(line("2027-01-17")).toEqual({ text: "7 d left · 17 Jan", late: false });
  expect(line("2027-01-18")).toEqual({ text: "Next · Water seedlings", late: false });
  expect(line("2027-03-01")).toEqual({ text: "Next · Water seedlings", late: false });
});

test("a finished next step stands among the finished tasks, and nothing takes its place", () => {
  const rows = [
    task({ id: "a" }),
    task({ id: "b", status: "done" }),
    task({ id: "c" }),
    task({ id: "d", status: "done" }),
  ];
  const ids = (next: BoardTask | null) => {
    const found = openAndDone(next, rows);
    return [found.next?.id ?? null, found.open.map((t) => t.id), found.done.map((t) => t.id)];
  };
  expect(ids(task({ id: "n" }))).toEqual(["n", ["a", "c"], ["b", "d"]]);
  expect(ids(task({ id: "n", status: "done" }))).toEqual([null, ["a", "c"], ["n", "b", "d"]]);
  expect(ids(null)).toEqual([null, ["a", "c"], ["b", "d"]]);
});
