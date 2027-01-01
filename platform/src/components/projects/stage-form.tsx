// One stage: name, current, finished and its date, place in the path. The buttons of a saved stage
// ("Mark finished", "Reopen stage", #850; "Make current", #854) are saved at once,
// "Delete stage" asks and acts at once; the rest is a draft until "Save".
import { SaveErrorStrip } from "~/components/ui/state";
import { useSheetSave } from "~/components/ui/use-sheet-save";
import { useRef, useState } from "react";
import { Icon } from "~/components/icons/icon";
import { useStageCurrent, useStageMark } from "~/components/projects/use-stage-mark";
import { MonthPicker } from "~/components/today/month-picker";
import { Button } from "~/components/ui/button";
import { confirm } from "~/components/ui/confirm";
import { Field, Input } from "~/components/ui/field";
import { FormHead, SheetBody } from "~/components/ui/sheet";
import { useSheetGrow } from "~/components/ui/sheet-motion";
import type { ProjectRow } from "~/data/collections";
import { useCollection, useRecords } from "~/data/use-data";
import { monthGrid } from "~/lib/calendar";
import { type Day, monthOf, today } from "~/lib/dates";
import { draftStore } from "~/lib/drafts";
import { dayMonthYear } from "~/lib/format";
import { newId } from "~/lib/id";
import { type PathStage, stageSave } from "~/lib/milestones";

type FormDraft = {
  title: string;
  /** Place in the list, from 0 */
  index: number;
  /** Of a new stage only: a saved one is made current at once */
  current?: boolean;
  /** The chosen day of a finished stage; absent: as the stage has it */
  achieved?: Day;
};

/** Changes left by a pull down or a tap outside; restored when the stage is opened again. */
const drafts = draftStore<FormDraft>("stage-form");

export function StageForm({
  project,
  path: list,
  id,
  onDone,
  onOpenDay,
}: {
  project: ProjectRow;
  path: PathStage[];
  /** null: a new stage */
  id: string | null;
  onDone: () => void;
  onOpenDay: (day: Day) => void;
}) {
  const rows = useCollection("milestones").data ?? [];
  const milestones = useRecords("milestones");
  const projects = useRecords("projects");
  const key = id ?? `new:${project.id}`;
  const stored = list.findIndex((m) => m.id === id);
  const stage = list[stored];
  const total = stage ? list.length : list.length + 1;
  const [draft, setDraft] = useState<FormDraft>(
    () => drafts.get(key) ?? { title: stage?.title ?? "", index: stage ? stored : list.length },
  );
  // Whether a saved stage is finished or current is never a draft
  const achieved = stage && !stage.achieved ? null : (draft.achieved ?? stage?.achieved ?? null);
  const current = !achieved && (stage ? stage.state === "current" : !!draft.current);
  const change = (patch: Partial<FormDraft>) =>
    setDraft((prev) => {
      const next = { ...prev, ...patch };
      drafts.set(key, next);
      return next;
    });
  const index = Math.min(draft.index, total - 1);
  const [calendar, setCalendar] = useState(false);
  const [weeks, setWeeks] = useState(0);
  const body = useRef<HTMLDivElement>(null);
  useSheetGrow(body, [!!achieved, calendar && weeks].join());

  const mark = useStageMark(project);
  const toggle = () => {
    if (!stage) change({ achieved: achieved ? undefined : today(), current: undefined });
    else if (!mark(stage)) return;
    else if (draft.achieved) change({ achieved: undefined });
    setCalendar(false);
  };
  const choose = useStageCurrent(project);

  const done = () => {
    drafts.delete(key);
    onDone();
  };

  const sheetSave = useSheetSave();
  const [madeId] = useState(newId);
  const submit = async () => {
    if (!draft.title.trim()) return;
    const stageId = stage?.id ?? madeId;
    const write = stageSave(rows, project, stageId, {
      title: draft.title,
      achieved,
      // The first open stage is current without being chosen
      current: stage ? project.currentStageId === stage.id : current,
      index,
    });
    const patch = { ...write.stage, projectId: project.id };
    if (!(await sheetSave.run(() => milestones.saveAsync(patch, { silent: true })))) return;
    for (const other of write.others) milestones.save(other);
    // The project refers to the stage, so it waits until the server has it
    if (write.currentStageId !== undefined)
      projects.save({ id: project.id, currentStageId: write.currentStageId });
    done();
  };

  const onDelete = async () => {
    if (!stage) return;
    const yes = await confirm({
      title: "Delete stage?",
      text: stage.title,
      yes: "Delete stage",
      danger: true,
    });
    if (!yes) return;
    if (project.currentStageId === stage.id)
      projects.save({ id: project.id, currentStageId: null });
    milestones.remove(stage.id);
    done();
  };

  return (
    <>
      <FormHead
        title={stage ? `Stage ${stored + 1}` : "New stage"}
        onCancel={done}
        onSave={() => void submit()}
        disabled={!draft.title.trim() || sheetSave.busy}
      />
      <SheetBody>
        {sheetSave.failed ? <SaveErrorStrip /> : null}
        <div ref={body} data-slot="stage-form">
          <Field label="Name" className="mb-0">
            <Input
              className="mb-0"
              maxLength={200}
              autoComplete="off"
              value={draft.title}
              onChange={(e) => change({ title: e.target.value })}
              onKeyDown={(e) => {
                if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
                e.preventDefault();
                submit();
              }}
            />
          </Field>
          <div data-slot="stage-acts">
            {achieved ? (
              <>
                <button
                  type="button"
                  data-slot="stage-date"
                  aria-label="Finished date"
                  aria-expanded={calendar}
                  onClick={() => {
                    setWeeks(monthGrid(monthOf(achieved)).rows);
                    setCalendar((v) => !v);
                  }}
                >
                  {dayMonthYear(achieved)}
                </button>
                <Button variant="ghost" onClick={toggle}>
                  Reopen stage
                </Button>
              </>
            ) : (
              <>
                {stage && current ? null : (
                  <Button
                    variant="ghost"
                    onClick={() => (stage ? choose(stage) : change({ current: !current }))}
                  >
                    {current ? "Clear current" : "Make current"}
                  </Button>
                )}
                <Button variant="ghost" onClick={toggle}>
                  Mark finished
                </Button>
              </>
            )}
          </div>
          {achieved && calendar ? (
            <MonthPicker
              value={achieved}
              start={achieved}
              max={today()}
              onPick={(day) => {
                change({ achieved: day });
                setCalendar(false);
              }}
              onRows={setWeeks}
            />
          ) : null}
          <div data-slot="stage-place">
            <span>
              Position {index + 1} of {total}
            </span>
            <Button
              variant="ghost"
              aria-label="Move up"
              disabled={index === 0}
              onClick={() => change({ index: index - 1 })}
            >
              <Icon name="arrowUp" size={18} stroke={1.8} />
            </Button>
            <Button
              variant="ghost"
              aria-label="Move down"
              disabled={index === total - 1}
              onClick={() => change({ index: index + 1 })}
            >
              <Icon name="arrowDown" size={18} stroke={1.8} />
            </Button>
          </div>
          {stage?.achieved ? (
            <button
              type="button"
              data-slot="stage-day"
              onClick={() => {
                onDone();
                onOpenDay(stage.achieved!);
              }}
            >
              Open in history ›
            </button>
          ) : null}
          {stage ? (
            <button type="button" data-slot="stage-delete" onClick={() => void onDelete()}>
              Delete stage
            </button>
          ) : null}
        </div>
      </SheetBody>
    </>
  );
}
