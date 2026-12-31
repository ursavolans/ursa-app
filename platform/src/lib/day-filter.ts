// What the list of Today shows (All / Tasks / Habits / Notes, #840): persisted in sessionStorage.
import type { Day } from "./dates";

export type DayFilter = "all" | "tasks" | "habits" | "notes";

export const DAY_FILTERS: readonly { value: DayFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "tasks", label: "Tasks" },
  { value: "habits", label: "Habits" },
  { value: "notes", label: "Notes" },
];

export const DAY_FILTER_KEY = "ursa.today-filter";

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function browserStore(): Store | null {
  try {
    if (typeof sessionStorage === "undefined") return null;
    return sessionStorage;
  } catch {
    return null;
  }
}

export function parseDayFilter(raw: string | null | undefined): DayFilter {
  if (raw === "tasks" || raw === "habits" || raw === "notes" || raw === "all") return raw;
  return "all";
}

export function readDayFilter(store: Store | null = browserStore()): DayFilter {
  if (!store) return "all";
  try {
    return parseDayFilter(store.getItem(DAY_FILTER_KEY));
  } catch {
    return "all";
  }
}

export function writeDayFilter(filter: DayFilter, store: Store | null = browserStore()): void {
  if (!store) return;
  try {
    if (filter === "all") store.removeItem(DAY_FILTER_KEY);
    else store.setItem(DAY_FILTER_KEY, filter);
  } catch {
    // private browsing, etc.
  }
}

/** Text of a day without rows; the hint leads on where there is something to do. */
export function emptyDayText(
  filter: DayFilter,
  day: Day,
  now: Day,
): { text: string; hint?: string } {
  if (filter === "habits") return { text: "No habits scheduled for this day." };
  if (filter === "notes")
    return { text: day === now ? "No notes for today yet." : "No notes for this day." };
  return {
    text: "Nothing planned for this day.",
    hint: "Add a task with +, or pull one from Inbox.",
  };
}
