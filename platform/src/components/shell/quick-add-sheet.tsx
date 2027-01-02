// Quick add (#494, #655, #706, #893), opened by the round button of the bottom bar on every screen:
// a small centered window with one field and four places in a row, a tap on a place saves there. A
// task goes to the shown day or to Inbox (no date), always without a project and a sphere; a note
// to the notes of today; an idea to the Idea catcher (#625). The light place depends on the screen.
// Closing keeps the text until the next opening. Rules: lib/quick-add.ts. Look: styles/sheets.css.
import { SaveErrorStrip } from "~/components/ui/state";
import { useSheetSave } from "~/components/ui/use-sheet-save";
import { useBlocker, useLocation } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "~/components/icons/icon";
import type { UiIconName } from "~/components/icons/paths";
import { Button } from "~/components/ui/button";
import { GrowText } from "~/components/ui/field";
import { SheetBody, SheetHead } from "~/components/ui/sheet";
import { useSheetGrow } from "~/components/ui/sheet-motion";
import { toast } from "~/components/ui/toast";
import { WindowFrame } from "~/components/ui/window";
import { useCollection, useOffline, useRecords } from "~/data/use-data";
import { clockTime, type Day, today } from "~/lib/dates";
import { draftStore } from "~/lib/drafts";
import { dayDateLine } from "~/lib/format";
import { newId } from "~/lib/id";
import { quickIdeaDrafts } from "~/lib/ideas";
import {
  quickDay,
  quickMainPlace,
  quickNoteDraft,
  type QuickPlace,
  quickTaskDrafts,
  quickTaskLines,
} from "~/lib/quick-add";
import { peekShownDay } from "~/lib/show-today";

/** The text of the closed sheet */
const drafts = draftStore<string>("quick-add");

export function QuickAddSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [text, setText] = useState(() => drafts.get("text") ?? "");
  const changeText = (next: string) => {
    if (next) drafts.set("text", next);
    else drafts.delete("text");
    setText(next);
  };
  // "Back" of the system closes the window first; the screen behind it stays
  const closeOnBack = useCallback(
    ({ action }: { action: string }) => {
      if (action !== "BACK") return false;
      onOpenChange(false);
      return true;
    },
    [onOpenChange],
  );
  useBlocker({ shouldBlockFn: closeOnBack, enableBeforeUnload: false, disabled: !open });
  return (
    <WindowFrame open={open} onOpenChange={onOpenChange}>
      <SheetHead title="Quick add" />
      <SheetBody className="pt-0">
        <QuickAddForm text={text} onText={changeText} onClose={() => onOpenChange(false)} />
      </SheetBody>
    </WindowFrame>
  );
}

function QuickAddForm({
  text,
  onText,
  onClose,
}: {
  text: string;
  onText: (text: string) => void;
  onClose: () => void;
}) {
  // Off every time the sheet opens
  const [split, setSplit] = useState(false);
  const tasksQ = useCollection("tasks");
  const tasks = useRecords("tasks");
  const logs = useRecords("dayLogs");
  const ideas = useRecords("ideas");
  const main = quickMainPlace(useLocation({ select: (l) => l.pathname }));
  const now = today();
  const day = quickDay(peekShownDay(), now);
  const dayName = day === now ? "Today" : dayDateLine(day);
  const form = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const empty = !text.trim();
  const count = quickTaskLines(text).length;
  const lines = count >= 2;
  useSheetGrow(form, String(lines));

  // The keyboard opens once the window has come in; the caret goes to the end of a kept text
  useEffect(() => {
    const t = window.setTimeout(() => {
      const el = field.current;
      el?.focus();
      el?.setSelectionRange(el.value.length, el.value.length);
    }, 200);
    return () => window.clearTimeout(t);
  }, []);

  const saved = (message: string) => {
    toast(message);
    onText("");
    onClose();
  };
  const sheetSave = useSheetSave();
  const offline = useOffline();
  const off = empty || offline || sheetSave.busy;
  // One set of ids belongs to one text, so that trying again, here or at another place for tasks,
  // cannot make it twice
  const made = useRef<Record<string, string[]>>({});
  const idsOf = (kind: "task" | "note" | "idea") => {
    const ids = (made.current[`${kind}:${split}:${text}`] ??= []);
    let i = 0;
    return () => (ids[i++] ??= newId());
  };
  const saveTask = async (date: Day | null) => {
    const drafts = quickTaskDrafts({
      text,
      splitLines: split,
      makeId: idsOf("task"),
      tasks: tasksQ.data ?? [],
      date,
      day: now,
    });
    const ok = await sheetSave.run(async () =>
      (await Promise.all(drafts.map((d) => tasks.saveAsync(d, { silent: true })))).every(Boolean),
    );
    const what = drafts.length > 1 ? `${drafts.length} tasks` : "Task";
    if (ok) saved(`${what} saved · ${date ? dayName : "Inbox"}`);
  };
  const saveNote = async () => {
    const draft = quickNoteDraft({ text, id: idsOf("note")(), day: now, time: clockTime() });
    if (await sheetSave.run(() => logs.saveAsync(draft, { silent: true }))) {
      saved("Note saved · Today");
    }
  };
  const saveIdea = async () => {
    const drafts = quickIdeaDrafts({
      text,
      splitLines: split,
      makeId: idsOf("idea"),
      day: now,
    });
    const ok = await sheetSave.run(async () =>
      (await Promise.all(drafts.map((d) => ideas.saveAsync(d, { silent: true })))).every(Boolean),
    );
    if (ok) saved(`${drafts.length > 1 ? `${drafts.length} ideas` : "Idea"} saved · Idea catcher`);
  };
  const save = (place: QuickPlace) => {
    if (off) return;
    if (place === "note") void saveNote();
    else if (place === "idea") void saveIdea();
    else void saveTask(place === "day" ? day : null);
  };
  const places: { place: QuickPlace; icon: UiIconName; name: string; label: string }[] = [
    { place: "day", icon: "sun", name: dayName, label: `Save task: ${dayName}` },
    { place: "inbox", icon: "tray", name: "Inbox", label: "Save task: Inbox" },
    { place: "note", icon: "note", name: "Note", label: "Save note" },
    { place: "idea", icon: "menuIdeas", name: "Idea", label: "Save idea" },
  ];

  return (
    <div ref={form} data-slot="quick-add">
      {sheetSave.failed ? <SaveErrorStrip /> : null}
      <GrowText
        ref={field}
        className="qa-field"
        maxLength={2000}
        aria-label="Text"
        placeholder="What’s on your mind?"
        value={text}
        onChange={(e) => {
          onText(e.target.value);
          if (quickTaskLines(e.target.value).length < 2) setSplit(false);
        }}
        onKeyDown={(e) => {
          // Cmd/Ctrl+Enter saves to the light place; plain Enter keeps adding lines.
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            save(main);
          }
        }}
      />
      {lines ? (
        <button
          type="button"
          role="switch"
          aria-checked={split}
          data-slot="quick-split"
          className="animate-part-in"
          onClick={() => setSplit((on) => !on)}
        >
          <span data-slot="sw" />
          One per line
        </button>
      ) : null}
      {lines ? (
        <p data-slot="quick-hint">
          {split
            ? `${count} tasks or ideas. A note keeps the lines together.`
            : "The first line is the title. The rest goes under it."}
        </p>
      ) : null}
      <div data-slot="quick-places" data-date={day !== now ? "" : undefined}>
        {places.map(({ place, icon, name, label }) => {
          const inner = (
            <>
              <Icon name={icon} size={18} stroke={1.55} />
              {name}
            </>
          );
          return (
            <button
              key={place}
              type="button"
              data-slot="quick-place"
              data-place={place}
              aria-label={label}
              disabled={off}
              onClick={() => save(place)}
            >
              {place === main ? (
                <Button asChild>
                  <span>{inner}</span>
                </Button>
              ) : (
                <span data-slot="quick-plain">{inner}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
