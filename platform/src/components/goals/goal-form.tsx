// The form of one goal (#804): name, why, year, spheres, the projects that lead to it, and how it
// ended. "→ Project" saves the goal first and gives way to "New project". Look: styles/goals.css.
import { Link } from "@tanstack/react-router";
import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "~/components/icons/icon";
import { FormLabel, SphereChips } from "~/components/projects/project-form-parts";
import { Button } from "~/components/ui/button";
import { GrowText, Input } from "~/components/ui/field";
import { Segmented } from "~/components/ui/segmented";
import { FormHead, SheetBody } from "~/components/ui/sheet";
import { useSheetGrow } from "~/components/ui/sheet-motion";
import { SaveErrorStrip } from "~/components/ui/state";
import { toast } from "~/components/ui/toast";
import { useSheetSave } from "~/components/ui/use-sheet-save";
import type { ProjectRow, Row } from "~/data/collections";
import { useCollection, useRecords } from "~/data/use-data";
import { draftStore } from "~/lib/drafts";
import {
  goalNextYear,
  goalOutcome,
  goalProjects,
  type GoalStatus,
  goalYear,
  moveGoalYears,
} from "~/lib/goals";
import { newId } from "~/lib/id";
import { currentYear, isEndedStatus, liveProjects, projectInYear, statusOf } from "~/lib/projects";

export type GoalTarget = { mode: "new"; year: number } | { mode: "edit"; id: string };
/** The goal as it was just saved. */
export type GrowingGoal = {
  id: string;
  title: string;
  why: string;
  year: number;
  sphereIds: string[];
};

type Form = {
  id: string;
  title: string;
  why: string;
  year: number;
  sphereIds: string[];
  projectIds: string[];
};
/** Left by a pull down or a tap outside; laid over the goal when it is opened again. */
const drafts = draftStore<{ base: number; form: Form }>("goal");

export function GoalForm({
  target,
  projects,
  spheres,
  onProject,
  onClose,
}: {
  target: GoalTarget;
  projects: ProjectRow[];
  spheres: Row<"spheres">[];
  onProject: (goal: GrowingGoal) => void;
  onClose: () => void;
}) {
  const rows = useCollection("goals").data ?? [];
  const goals = useRecords("goals");
  const sheetSave = useSheetSave();
  const cy = currentYear();
  const found = target.mode === "edit" ? rows.find((g) => g.id === target.id) : undefined;
  // A deleted goal stays in the sheet while it slides away
  const [known, setKnown] = useState(found);
  if (found && found !== known) setKnown(found);
  const editing = found ?? known;

  const key = target.mode === "edit" ? target.id : `new:${target.year}`;
  const base = editing?.updatedAt.getTime() ?? 0;
  const [form, setForm] = useState<Form>(() => {
    const kept = drafts.get(key);
    if (kept?.base === base) return kept.form;
    return {
      id: editing?.id ?? newId(),
      title: editing?.title ?? "",
      why: editing?.why ?? "",
      year: editing ? goalYear(editing) : target.mode === "new" ? target.year : cy,
      sphereIds: (editing?.sphereIds ?? []).filter((id) => spheres.some((s) => s.id === id)),
      projectIds: editing?.projectIds ?? [],
    };
  });
  const change = (patch: Partial<Form>) =>
    setForm((prev) => {
      const next = { ...prev, ...patch };
      drafts.set(key, { base, form: next });
      return next;
    });

  const [linking, setLinking] = useState(false);
  const [ending, setEnding] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  useSheetGrow(body, [linking, ending, form.projectIds.length].join());

  // A new goal starts with its name; an existing one opens for reading
  const nameRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (target.mode !== "new") return;
    const t = window.setTimeout(() => nameRef.current?.focus(), 350);
    return () => window.clearTimeout(t);
  }, [target.mode]);
  const nameId = useId();
  const whyId = useId();

  const years = [...new Set([cy, cy + 1, form.year])].sort((a, b) => a - b);
  const earlier = moveGoalYears(editing?.years ?? [form.year], form.year).slice(0, -1);
  const linked = goalProjects(form, projects);
  const free = liveProjects(projects)
    .filter((p) => !form.projectIds.includes(p.id) && !isEndedStatus(statusOf(p)))
    .sort((a, b) => Number(projectInYear(b, form.year)) - Number(projectInYear(a, form.year)));

  const title = form.title.trim();
  const off = !title || sheetSave.busy;
  const status: GoalStatus = editing?.status ?? "open";
  const next = editing && status === "open" ? goalNextYear(editing, cy) : null;

  const close = () => {
    drafts.delete(key);
    onClose();
  };
  const save = (patch: { status?: GoalStatus; closedAt?: Date | null; years?: number[] } = {}) =>
    sheetSave.run(() =>
      goals.saveAsync(
        {
          id: form.id,
          title,
          why: form.why.trim(),
          years: moveGoalYears(editing?.years ?? [form.year], form.year),
          sphereIds: form.sphereIds,
          projectIds: form.projectIds,
          ...(editing
            ? {}
            : { order: 1 + Math.max(0, ...rows.map((g) => (g.deletedAt ? 0 : (g.order ?? 0)))) }),
          ...patch,
        },
        { silent: true },
      ),
    );

  const submit = async () => {
    if (!off && (await save())) close();
  };
  const toProject = async () => {
    if (off || !(await save())) return;
    close();
    onProject({
      id: form.id,
      title,
      why: form.why.trim(),
      year: form.year,
      sphereIds: form.sphereIds,
    });
  };
  /** The outcome is written at once, together with what stands in the form. */
  const end = async (patch: Parameters<typeof save>[0], message: string) => {
    if (!editing || off) return;
    const was = { status: editing.status, closedAt: editing.closedAt, years: editing.years };
    if (!(await save(patch))) return;
    close();
    toast(message, {
      action: { label: "Undo", run: () => goals.save({ id: editing.id, ...was }) },
    });
  };
  const onDelete = () => {
    if (!editing) return;
    const { deletedAt: _d, createdAt: _c, updatedAt: _u, ...was } = editing;
    close();
    goals.remove(editing.id);
    toast("Goal deleted", {
      action: {
        label: "Undo",
        run: () => {
          goals.save({ ...was, id: newId() });
          toast("Restored");
        },
      },
    });
  };

  return (
    <>
      <FormHead
        title={editing ? "Goal" : "New goal"}
        onCancel={close}
        onSave={() => void submit()}
        disabled={off}
      />
      <SheetBody className="pt-0">
        {sheetSave.failed ? <SaveErrorStrip /> : null}
        <div ref={body} data-slot="pf" data-goal-form="">
          <FormLabel htmlFor={nameId}>What do you want?</FormLabel>
          <Input
            id={nameId}
            ref={nameRef}
            className="mb-0"
            maxLength={200}
            autoComplete="off"
            placeholder="A goal in a few words"
            value={form.title}
            onChange={(e) => change({ title: e.target.value })}
          />
          <FormLabel htmlFor={whyId}>Why</FormLabel>
          <GrowText
            id={whyId}
            className="pf-vision"
            placeholder="Why it matters to you (optional)"
            maxLength={10_000}
            value={form.why}
            onChange={(e) => change({ why: e.target.value })}
          />
          <FormLabel>Year</FormLabel>
          <Segmented
            label="Year"
            value={String(form.year)}
            onChange={(year) => change({ year: Number(year) })}
            options={years.map((y) => ({ value: String(y), label: y }))}
          />
          {earlier.length ? <p data-slot="pf-also">Also in {earlier.join(", ")}</p> : null}
          <SphereChips
            spheres={spheres}
            chosen={form.sphereIds}
            onChange={(sphereIds) => change({ sphereIds })}
          />

          <FormLabel>Projects</FormLabel>
          {linked.length ? (
            <ul data-slot="pf-rows">
              {linked.map((p) => {
                const name = p.title.trim() || "Untitled";
                return (
                  <li key={p.id}>
                    <span>
                      <Link
                        to="/projects/$projectId"
                        params={{ projectId: p.id }}
                        onClick={() => onClose()}
                      >
                        {name}
                      </Link>
                    </span>
                    <button
                      type="button"
                      aria-label={`Unlink ${name}`}
                      onClick={() =>
                        change({ projectIds: form.projectIds.filter((id) => id !== p.id) })
                      }
                    >
                      <Icon name="close" size={16} stroke={1.6} />
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : null}
          <div data-slot="goal-acts">
            <Button variant="ghost" disabled={off} onClick={() => void toProject()}>
              → Project
            </Button>
            <Button
              variant="ghost"
              disabled={!free.length}
              aria-expanded={linking}
              onClick={() => setLinking((v) => !v)}
            >
              Link existing
            </Button>
          </div>
          {linking && free.length ? (
            <div data-slot="pf-options" role="group" aria-label="Projects to link">
              {free.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    change({ projectIds: [...form.projectIds, p.id] });
                    setLinking(false);
                  }}
                >
                  <span>{p.title.trim() || "Untitled"}</span>
                </button>
              ))}
            </div>
          ) : null}

          {editing ? (
            <>
              <button
                type="button"
                data-slot="pf-more"
                aria-expanded={ending}
                onClick={() => setEnding((v) => !v)}
              >
                <b>Outcome</b>
                <span>{goalOutcome(editing) || "Open"}</span>
                <Icon name={ending ? "chevronUp" : "chevronDown"} size={14} stroke={1.55} />
              </button>
              {ending ? (
                <div data-slot="pf-options" role="group" aria-label="Outcome">
                  {status === "open" ? (
                    <>
                      <button
                        type="button"
                        disabled={off}
                        onClick={() =>
                          void end({ status: "reached", closedAt: new Date() }, "Goal reached")
                        }
                      >
                        Reached
                      </button>
                      {next ? (
                        <button
                          type="button"
                          disabled={off}
                          onClick={() =>
                            void end({ years: [...editing.years, next] }, `Continued into ${next}`)
                          }
                        >
                          Continue into {next}
                        </button>
                      ) : null}
                      <button
                        type="button"
                        disabled={off}
                        onClick={() =>
                          void end({ status: "let_go", closedAt: new Date() }, "Goal let go")
                        }
                      >
                        Let go
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled={off}
                      onClick={() => void end({ status: "open", closedAt: null }, "Goal reopened")}
                    >
                      Reopen
                    </button>
                  )}
                </div>
              ) : null}
              <button type="button" data-slot="pf-delete" onClick={onDelete}>
                Delete goal
              </button>
            </>
          ) : null}
        </div>
      </SheetBody>
    </>
  );
}
