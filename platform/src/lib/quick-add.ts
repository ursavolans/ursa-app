// Quick add (#494, #706): records built from the one-field sheet behind the round button next to the
// bottom bar, and the places they go to. A task goes to a day or to Inbox (no date), always without
// a project and a sphere; a note goes to today's day notes.
import type { Draft } from "~/data/collections";
import type { Day } from "./dates";
import { taskDraft } from "./task-save";

/** Longest title a task record accepts; longer text keeps the rest in the task note. */
export const QUICK_TITLE_MAX = 200;

/** Where a tap in Quick add saves the text, in the order of the row. */
export type QuickPlace = "day" | "inbox" | "note" | "idea";

/** The light place of the row: what is new belongs to the open screen. */
export function quickMainPlace(pathname: string): QuickPlace {
  return pathname === "/" ? "day" : pathname === "/ideas" ? "idea" : "inbox";
}

/** Day of the first place: a later day shown on Today, otherwise today, where an open task of a past day would be carried over anyway. */
export function quickDay(shown: Day | null, now: Day): Day {
  return shown && shown > now ? shown : now;
}

/** Splits entered text into a task title (first line) and a note (remaining lines or overflow). */
export function splitQuickText(text: string): { title: string; note: string } {
  const trimmed = text.trim();
  const nl = trimmed.indexOf("\n");
  let title = nl === -1 ? trimmed : trimmed.slice(0, nl).trim();
  let note = nl === -1 ? "" : trimmed.slice(nl + 1).trim();
  if (title.length > QUICK_TITLE_MAX) {
    note = [title.slice(QUICK_TITLE_MAX).trim(), note].filter(Boolean).join("\n");
    title = title.slice(0, QUICK_TITLE_MAX).trim();
  }
  return { title, note };
}

/** New open task outside any project, "any time" part; without a date it waits in Inbox. */
export function quickTaskDraft({
  text,
  id,
  tasks,
  date,
  day,
}: {
  text: string;
  id: string;
  tasks: Parameters<typeof taskDraft>[0]["tasks"];
  date: Day | null;
  /** Today, used only as the anchor taskDraft expects. */
  day: Day;
}): Draft<"tasks"> {
  const { title, note } = splitQuickText(text);
  return taskDraft({
    editing: null,
    form: { title, note, part: "any", time: null, date, projectId: null, repeat: null },
    id,
    tasks,
    day,
  });
}

/** Non-empty trimmed lines in Quick add input (two or more reveal "One per line"). */
export function quickTaskLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

/**
 * Builds one task (first line = title, rest = note) or, when `splitLines` is enabled with
 * 2+ non-empty lines, one task per line with sequential order values.
 */
export function quickTaskDrafts({
  text,
  splitLines,
  makeId,
  tasks,
  date,
  day,
}: {
  text: string;
  splitLines: boolean;
  makeId: () => string;
  tasks: Parameters<typeof taskDraft>[0]["tasks"];
  date: Day | null;
  day: Day;
}): Draft<"tasks">[] {
  const lines = quickTaskLines(text);
  if (!splitLines || lines.length < 2) {
    return [quickTaskDraft({ text, id: makeId(), tasks, date, day })];
  }
  const acc = [...tasks];
  const drafts: Draft<"tasks">[] = [];
  for (const line of lines) {
    const draft = quickTaskDraft({ text: line, id: makeId(), tasks: acc, date, day });
    drafts.push(draft);
    acc.push({
      id: draft.id,
      date: draft.date ?? null,
      dayPart: draft.dayPart ?? "any",
      order: draft.order ?? null,
      deletedAt: null,
    });
  }
  return drafts;
}

/** New day note for `day` at `time` ("HH:MM"). */
export function quickNoteDraft({
  text,
  id,
  day,
  time,
}: {
  text: string;
  id: string;
  day: Day;
  time: string;
}): Draft<"dayLogs"> {
  return { id, day, time, text: text.trim() };
}
