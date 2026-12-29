import { describe, expect, test } from "bun:test";
import { addMonths, calendarMonths, earliestDay, monthDays, monthGrid } from "./calendar";
import { today as ursaToday } from "./dates";

describe("months (#110)", () => {
  test("addMonths steps forward and backward across year boundaries", () => {
    expect(addMonths("2026-12", 1)).toBe("2027-01");
    expect(addMonths("2026-12", 12)).toBe("2027-12");
    expect(addMonths("2027-01", -1)).toBe("2026-12");
    expect(addMonths("2026-03", -15)).toBe("2024-12");
    expect(addMonths("2026-05", 0)).toBe("2026-05");
  });

  test("month days: 31, 30, ordinary and leap February", () => {
    expect(monthDays("2026-12")).toHaveLength(31);
    expect(monthDays("2026-11")).toHaveLength(30);
    expect(monthDays("2026-02")).toHaveLength(28);
    expect(monthDays("2028-02")).toHaveLength(29);
    expect(monthDays("2026-12")[0]).toBe("2026-12-01");
    expect(monthDays("2026-12").at(-1)).toBe("2026-12-31");
  });
});

describe("Monday-first month grid (#110)", () => {
  test("December 2026 starts on Tuesday — 1 leading empty cell, 5 rows", () => {
    expect(monthGrid("2026-12")).toMatchObject({ lead: 1, rows: 5 });
  });

  test("1st on Monday — no leading empty cells", () => {
    // June 1, 2026 is Monday
    expect(monthGrid("2026-06").lead).toBe(0);
  });

  test("1st on Sunday — 6 leading empty cells and 6 rows", () => {
    // November 1, 2026 is Sunday
    expect(monthGrid("2026-11")).toMatchObject({ lead: 6, rows: 6 });
  });

  test("February starting on Monday in non-leap year has 4 rows", () => {
    // February 1, 2027 is Monday
    expect(monthGrid("2027-02")).toMatchObject({ lead: 0, rows: 4 });
  });
});

describe("calendar strip range (#110)", () => {
  const today = "2026-12-11";

  test("earliest day ignores empty and malformed values", () => {
    expect(earliestDay(["2026-12-10", null, "2025-03-02", undefined, "", "2025-13-01"])).toBe(
      "2025-03-02",
    );
    expect(earliestDay([null, undefined])).toBeNull();
  });

  test("whole years: two before and two after the present one", () => {
    for (const earliest of [null, "2026-09-20", "2025-03-02"]) {
      const months = calendarMonths({ earliest, today, selected: today });
      expect(months[0]).toBe("2024-01");
      expect(months.at(-1)).toBe("2028-12");
      expect(months).toHaveLength(60);
    }
  });

  test("an earlier record brings its whole year", () => {
    const months = calendarMonths({ earliest: "2022-05-07", today, selected: today });
    expect(months[0]).toBe("2022-01");
    expect(months.at(-1)).toBe("2028-12");
  });

  test("selected day outside the range keeps its year in the feed", () => {
    expect(calendarMonths({ earliest: null, today, selected: "2023-07-01" })[0]).toBe("2023-01");
    expect(calendarMonths({ earliest: null, today, selected: "2030-02-14" }).at(-1)).toBe(
      "2030-12",
    );
  });

  test("the year changes at 04:00: Jan 1 at 01:30 Finland time still counts as the old one", () => {
    const now = ursaToday(new Date("2027-01-01T01:30:00+02:00"));
    expect(now).toBe("2026-12-31");
    expect(calendarMonths({ earliest: null, today: now, selected: now }).at(-1)).toBe("2028-12");
  });
});
