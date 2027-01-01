import { describe, expect, test } from "bun:test";
import type { Row } from "~/data/collections";
import { newStages, sortMilestones, stagePath, stageSave, stageTitles } from "./milestones";

function milestone(id: string, options: Partial<Row<"milestones">> = {}): Row<"milestones"> {
  return {
    id,
    projectId: "demo-project",
    title: id,
    order: 1,
    achieved: null,
    createdAt: new Date("2026-12-01T10:00:00.000Z"),
    updatedAt: new Date("2026-12-01T10:00:00.000Z"),
    deletedAt: null,
    ...options,
  };
}

describe("project milestones", () => {
  test("sorted by order then createdAt; deleted and other-project rows hidden", () => {
    const rows = [
      milestone("third", { order: 3 }),
      milestone("second-later", { order: 2, createdAt: new Date("2026-12-03T10:00:00Z") }),
      milestone("second-earlier", { order: 2, createdAt: new Date("2026-12-02T10:00:00Z") }),
      milestone("deleted", { order: 0, deletedAt: new Date("2026-12-04T10:00:00Z") }),
      milestone("other-project", { projectId: "another-project" }),
    ];

    expect(sortMilestones(rows, "demo-project").map((row) => row.id)).toEqual([
      "second-earlier",
      "second-later",
      "third",
    ]);
  });

  test("path: the chosen stage is current while it is open, otherwise the first open one", () => {
    const rows = [
      milestone("Yarn", { order: 1, achieved: "2026-12-02" }),
      milestone("Body", { order: 2 }),
      milestone("Sleeves", { order: 3 }),
    ];
    const states = (currentStageId: string | null) =>
      stagePath({ id: "demo-project", currentStageId }, rows).map((s) => s.state);
    expect(states("Body")).toEqual(["reached", "current", "ahead"]);
    expect(states("Sleeves")).toEqual(["reached", "ahead", "current"]);
    expect(states("Yarn")).toEqual(["reached", "current", "ahead"]);
    expect(states(null)).toEqual(["reached", "current", "ahead"]);
  });
});

describe("saving one stage", () => {
  const rows = [
    milestone("Yarn", { order: 1 }),
    milestone("Body", { order: 2 }),
    milestone("Sleeves", { order: 3 }),
  ];
  const project = { id: "demo-project", currentStageId: "Body" };
  const draft = { title: " Body ", achieved: null, index: 1 };

  test("finishing the current stage leaves none current", () => {
    const write = stageSave(rows, project, "Body", {
      ...draft,
      achieved: "2026-12-05",
    });
    expect(write.currentStageId).toBeNull();
    expect(write.stage).toEqual({ id: "Body", title: "Body", achieved: "2026-12-05", order: 2 });
    expect(write.others).toEqual([]);
  });

  test("another stage and an open current one leave the choice", () => {
    const other = { title: "Sleeves", achieved: "2026-12-05", index: 2 };
    expect(stageSave(rows, project, "Sleeves", other).currentStageId).toBeUndefined();
    expect(stageSave(rows, project, "Body", draft).currentStageId).toBeUndefined();
  });

  test("the arrows move the stage by places", () => {
    expect(stageSave(rows, project, "Body", { ...draft, index: 0 }).others).toEqual([
      { id: "Yarn", order: 2 },
    ]);
  });
});

describe("new stages", () => {
  test("a pasted list gives one name for every line, without its marks", () => {
    expect(
      stageTitles("- Yarn\r\n\n2. Body  and neck\n- [ ] Sleeves\n☐ Collar\nPart 2: finish\n"),
    ).toEqual(["Yarn", "Body and neck", "Sleeves", "Collar", "Part 2: finish"]);
    expect(stageTitles("a".repeat(300))[0]).toHaveLength(200);
  });

  test("they stand after the last stage of their project, open", () => {
    const rows = [
      milestone("Yarn", { order: 4 }),
      milestone("gone", { order: 9, deletedAt: new Date() }),
      milestone("other", { order: 7, projectId: "another-project" }),
    ];
    const made = newStages(rows, "demo-project", ["Body", "Sleeves"]);
    expect(made.map((s) => [s.title, s.order, s.achieved])).toEqual([
      ["Body", 5, null],
      ["Sleeves", 6, null],
    ]);
    expect(newStages([], "demo-project", ["Yarn"])[0]!.order).toBe(1);
  });
});
