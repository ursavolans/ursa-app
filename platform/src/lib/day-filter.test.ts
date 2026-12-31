import { describe, expect, test } from "bun:test";
import {
  DAY_FILTER_KEY,
  emptyDayText,
  parseDayFilter,
  readDayFilter,
  writeDayFilter,
} from "./day-filter";

function memoryStore() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
    removeItem: (k: string) => {
      map.delete(k);
    },
  };
}

describe("day-filter", () => {
  test("parses valid filters and defaults invalid values to all", () => {
    expect(parseDayFilter("tasks")).toBe("tasks");
    expect(parseDayFilter("habits")).toBe("habits");
    expect(parseDayFilter("notes")).toBe("notes");
    expect(parseDayFilter("all")).toBe("all");
    expect(parseDayFilter("bogus")).toBe("all");
    expect(parseDayFilter(null)).toBe("all");
  });

  test("persists non-default filter in storage and clears on all", () => {
    const store = memoryStore();
    writeDayFilter("habits", store);
    expect(store.getItem(DAY_FILTER_KEY)).toBe("habits");
    expect(readDayFilter(store)).toBe("habits");
    writeDayFilter("all", store);
    expect(store.getItem(DAY_FILTER_KEY)).toBeNull();
    expect(readDayFilter(store)).toBe("all");
  });

  test("a day without rows speaks about what is shown", () => {
    const [day, now] = ["2026-12-30", "2026-12-31"] as const;
    expect(emptyDayText("all", day, now).hint).toBeDefined();
    expect(emptyDayText("tasks", day, now)).toEqual(emptyDayText("all", day, now));
    expect(emptyDayText("habits", day, now)).toEqual({ text: "No habits scheduled for this day." });
    expect(emptyDayText("notes", now, now)).toEqual({ text: "No notes for today yet." });
    expect(emptyDayText("notes", day, now)).toEqual({ text: "No notes for this day." });
  });
});
