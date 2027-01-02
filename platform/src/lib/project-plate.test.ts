import { describe, expect, test } from "bun:test";
import { PLATES, pickUnusedPlate, plateOf } from "./project-plate";

describe("plate of a project", () => {
  test("is always the same for one project", () => {
    expect(plateOf("seed-project-garden")).toBe(plateOf("seed-project-garden"));
  });

  test("returns the chosen plate when valid and falls back otherwise", () => {
    expect(plateOf("seed-project-garden", 1)).toBe(1);
    expect(plateOf("seed-project-garden", 4)).toBe(4);
    expect(plateOf("seed-project-garden", null)).toBe(plateOf("seed-project-garden"));
    expect(plateOf("seed-project-garden", 0)).toBe(plateOf("seed-project-garden"));
    expect(plateOf("seed-project-garden", 5)).toBe(plateOf("seed-project-garden"));
  });

  test("uses every drawing about equally", () => {
    const seen = new Map<number, number>();
    for (let i = 0; i < 400; i++) {
      const n = plateOf(`project-${i}`);
      seen.set(n, (seen.get(n) ?? 0) + 1);
    }
    expect([...seen.keys()].sort()).toEqual([1, 2, 3, 4]);
    for (const n of seen.values()) expect(n).toBeGreaterThan((400 / PLATES) * 0.6);
  });

  test("picks a drawing unused in the same year, ignoring photos, deleted and other years", () => {
    const existing = [
      { id: "p1", plate: 1, year: 2027, years: [2027], cover: null, deletedAt: null },
      { id: "p2", plate: 2, year: 2027, years: [2027], cover: null, deletedAt: null },
      { id: "p3", plate: 3, year: 2027, years: [2027], cover: null, deletedAt: null },
      // Photo cover does not occupy a built-in drawing
      {
        id: "p4",
        plate: 4,
        year: 2027,
        years: [2027],
        cover: "data:image/jpeg;base64,abc",
        deletedAt: null,
      },
      // Deleted project does not occupy a drawing
      { id: "p5", plate: 4, year: 2027, years: [2027], cover: null, deletedAt: new Date() },
      // Another year does not occupy a drawing in 2027
      { id: "p6", plate: 4, year: 2026, years: [2026], cover: null, deletedAt: null },
    ];
    expect(pickUnusedPlate(2027, existing, "new-project-id")).toBe(4);
  });

  test("falls back to id-derived drawing when all four drawings are used in the year", () => {
    const existing = [1, 2, 3, 4].map((plate) => ({
      id: `p-${plate}`,
      plate,
      year: 2027,
      years: [2027],
      cover: null,
      deletedAt: null,
    }));
    expect(pickUnusedPlate(2027, existing, "new-project-id")).toBe(plateOf("new-project-id"));
  });
});
