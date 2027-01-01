// The field for the names of new stages with its button "Add" (#870): Enter takes one name and the field is
// ready for the next, a pasted list gives one stage for every line. Used in "New project" and in the list
// of the stages of a project (StageField), where every name is saved at once.
// Target: docs/design-reference.md, "Stages" and "New project". Look: styles/project-stages.css,
// project-sheets.css.
import { useEffect, useRef, useState } from "react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/field";
import { toast } from "~/components/ui/toast";
import type { ProjectRow } from "~/data/collections";
import { OFFLINE_TEXT, useCloud, useCollection, useRecords } from "~/data/use-data";
import { newId } from "~/lib/id";
import { STAGE_TITLE_MAX, newStages, stageTitles } from "~/lib/milestones";

export function StageInput({
  value,
  onText,
  onTitles,
  onLeave,
}: {
  value: string;
  onText: (text: string) => void;
  /** One name, or those of a pasted list */
  onTitles: (titles: string[]) => void;
  /** The field stands open by itself: it takes the caret, and leaving it is told; Escape drops the name */
  onLeave?: (dropped: boolean) => void;
}) {
  const dropped = useRef(false);
  const enter = () => {
    if (value.trim()) onTitles([value.trim()]);
  };
  return (
    <div data-slot="pf-addrow">
      <Input
        className="mb-0"
        aria-label="Add a stage"
        placeholder="Add a stage"
        autoComplete="off"
        autoFocus={!!onLeave}
        maxLength={STAGE_TITLE_MAX}
        value={value}
        onChange={(e) => onText(e.target.value)}
        onPaste={(e) => {
          const titles = stageTitles(e.clipboardData.getData("text"));
          if (titles.length < 2) return;
          e.preventDefault();
          onTitles(value.trim() ? [value.trim(), ...titles] : titles);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape" && onLeave) {
            dropped.current = true;
            e.currentTarget.blur();
          }
          if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
          e.preventDefault();
          enter();
        }}
        onBlur={() => onLeave?.(dropped.current)}
      />
      <Button
        variant="ghost"
        disabled={!value.trim()}
        // The caret and the keyboard stay in the field
        onMouseDown={(e) => e.preventDefault()}
        onClick={enter}
      >
        Add
      </Button>
    </div>
  );
}

/** In the list of a project: every name is saved at once; an empty field closes when it is left. */
export function StageField({ project, onClose }: { project: ProjectRow; onClose: () => void }) {
  const rows = useCollection("milestones").data ?? [];
  const milestones = useRecords("milestones");
  const cloud = useCloud(["projects", "milestones"]);
  const [text, setText] = useState("");

  const add = (titles: string[]): boolean => {
    if (!cloud.ok) {
      toast(OFFLINE_TEXT);
      return false;
    }
    const made = newStages(rows, project.id, titles).map((stage) => ({ id: newId(), ...stage }));
    for (const stage of made) milestones.save(stage);
    if (made.length > 1)
      toast(`${made.length} stages added`, {
        action: { label: "Undo", run: () => made.forEach(({ id }) => milestones.remove(id)) },
      });
    setText("");
    return true;
  };

  // The list grows above the field: it must not go down behind the keyboard
  const box = useRef<HTMLDivElement>(null);
  const count = rows.length;
  useEffect(() => {
    const view = window.visualViewport;
    const bottom = box.current?.getBoundingClientRect().bottom ?? 0;
    if (view && bottom > view.offsetTop + view.height)
      box.current?.scrollIntoView({ block: "center" });
  }, [count]);

  return (
    <div ref={box} data-slot="stage-field">
      <StageInput
        value={text}
        onText={setText}
        onTitles={add}
        onLeave={(dropped) => {
          // Without a connection the typed name stays in the field
          if (dropped || !text.trim() || add([text.trim()])) onClose();
        }}
      />
    </div>
  );
}
