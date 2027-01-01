// Stages of a project in one row between the cover and the tabs (#861): how many are finished, the current
// one and a bar of segments. The row opens the list in place: a circle finishes a stage or opens it again,
// a name opens its form in a sheet, and new names are typed in the list itself (#870). An ended project only
// shows its stages.
// Target: docs/design-reference.md, "Stages". Look: styles/project-stages.css.
import { useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "~/components/icons/icon";
import { useProjectStatus } from "~/components/projects/project-status-menu";
import { StageForm } from "~/components/projects/stage-form";
import { StageField } from "~/components/projects/stage-input";
import { useStageMark } from "~/components/projects/use-stage-mark";
import { SheetFrame } from "~/components/ui/sheet";
import { toast } from "~/components/ui/toast";
import type { ProjectRow } from "~/data/collections";
import { OFFLINE_TEXT, useCloud } from "~/data/use-data";
import type { Day } from "~/lib/dates";
import { dayMonthThisYear } from "~/lib/format";
import type { PathStage } from "~/lib/milestones";
import { isEndedStatus, statusOf } from "~/lib/projects";

type Target = { id: string };

export function ProjectStages({
  project,
  path: stages,
  listAt,
  onOpenDay,
}: {
  project: ProjectRow;
  path: PathStage[];
  /** Where the open list stands on a large screen; without it, in the card of the row */
  listAt?: HTMLElement | null;
  onOpenDay: (day: Day) => void;
}) {
  const ended = isEndedStatus(statusOf(project));
  // Nothing is going on in an ended project
  const path = stages.map((s) =>
    ended && s.state === "current" ? { ...s, state: "ahead" as const } : s,
  );
  const cloud = useCloud(["projects", "milestones"]);
  const mark = useStageMark(project);
  const setStatus = useProjectStatus();
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState<Target | null>(null);
  const [typing, setTyping] = useState(false);
  const online = (act: () => void) => (cloud.ok ? act() : toast(OFFLINE_TEXT));

  const reached = path.filter((s) => s.state === "reached").length;
  const all = reached === path.length;
  const name = path.find((s) => s.state === "current")?.title || "Untitled";
  const newStage = (text: string) => (
    <button
      type="button"
      data-slot="stage-new"
      onClick={() =>
        online(() => {
          setOpen(true);
          setTyping(true);
        })
      }
    >
      {text}
    </button>
  );

  const list = (
    <div data-slot="stage-list">
      {path.map((stage) => (
        <StageRow
          key={stage.id}
          stage={stage}
          ended={ended}
          onMark={mark}
          onEdit={() => online(() => setTarget({ id: stage.id }))}
          onOpenDay={onOpenDay}
        />
      ))}
      {ended ? null : typing ? (
        <StageField project={project} onClose={() => setTyping(false)} />
      ) : (
        newStage("+ New stage")
      )}
      {all && path.length && !ended ? (
        <button type="button" data-slot="stage-complete" onClick={() => setStatus(project, "done")}>
          Complete project
        </button>
      ) : null}
    </div>
  );

  return (
    <>
      {path.length || typing ? (
        // One frame with and without stages, so that the field keeps the caret when the first one is there
        <div data-slot="pj-stages">
          {path.length ? (
            <button
              type="button"
              data-slot="stages-row"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              <span>
                <small>
                  Stages · {reached} of {path.length}
                </small>
                <b>{all ? "All finished" : ended ? "Not all finished" : name}</b>
              </span>
              <Icon name="chevronDown" size={16} stroke={1.6} />
              <span data-slot="stages-bar" aria-hidden="true">
                {path.map((s) => (
                  <i key={s.id} data-state={s.state} />
                ))}
              </span>
            </button>
          ) : null}
          {open ? (listAt ? createPortal(list, listAt) : list) : null}
        </div>
      ) : ended ? null : (
        newStage("+ Add stages")
      )}
      <StageSheet
        project={project}
        path={path}
        target={target}
        onClose={() => setTarget(null)}
        onOpenDay={onOpenDay}
      />
    </>
  );
}

function StageRow({
  stage,
  ended,
  onMark,
  onEdit,
  onOpenDay,
}: {
  stage: PathStage;
  ended: boolean;
  onMark: (stage: PathStage) => void;
  onEdit: () => void;
  onOpenDay: (day: Day) => void;
}) {
  const { achieved, state } = stage;
  const title = stage.title || "Untitled";
  return (
    <div data-slot="stage-row" data-stage={stage.id} data-state={state}>
      <button
        type="button"
        role="checkbox"
        aria-checked={state === "reached"}
        aria-label={`${title}, finished`}
        disabled={ended}
        data-slot="stage-check"
        onClick={() => onMark(stage)}
      >
        <i aria-hidden="true">
          {state === "reached" ? <Icon name="check" size={12} stroke={2.6} /> : null}
        </i>
      </button>
      <button
        type="button"
        data-slot="stage-open"
        disabled={ended && !achieved}
        onClick={() => (ended && achieved ? onOpenDay(achieved) : onEdit())}
      >
        <b>{title}</b>
        <small>
          {achieved ? dayMonthThisYear(achieved) : state === "current" ? "Current" : ""}
        </small>
        {ended && !achieved ? null : <Icon name="chevronRight" size={14} stroke={1.55} />}
      </button>
    </div>
  );
}

function StageSheet({
  project,
  path,
  target,
  onClose,
  onOpenDay,
}: {
  project: ProjectRow;
  path: PathStage[];
  target: Target | null;
  onClose: () => void;
  onOpenDay: (day: Day) => void;
}) {
  // What the sheet shows, also while it leaves after the stage was deleted
  const [shown, setShown] = useState<{ target: Target; path: PathStage[]; n: number } | null>(null);
  if (
    target &&
    (target !== shown?.target || path !== shown.path) &&
    path.some((s) => s.id === target.id)
  )
    setShown({ target, path, n: (shown?.n ?? 0) + (target === shown?.target ? 0 : 1) });
  return (
    <SheetFrame
      open={target !== null}
      onOpenChange={(open) => !open && onClose()}
      // "Undo" of a mark can stand beside the sheet; a tap on it is not a tap away from the sheet
      onPointerDownOutside={(e) => {
        const at = e.detail.originalEvent.target;
        if (at instanceof Element && at.closest('[data-slot="toast"]')) e.preventDefault();
      }}
      split
    >
      {shown ? (
        <StageForm
          key={shown.n}
          project={project}
          path={shown.path}
          id={shown.target.id}
          onDone={onClose}
          onOpenDay={onOpenDay}
        />
      ) : null}
    </SheetFrame>
  );
}
