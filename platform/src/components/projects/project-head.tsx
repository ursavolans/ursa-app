// Head of the project screen: the cover (or the plate of a project without a photo) and the path of
// the stages. Target: docs/design-reference.md, "Project screen". Look: styles/project-screen.css.
import { useLayoutEffect, useRef, useState } from "react";
import { Icon, PickIcon } from "~/components/icons/icon";
import type { PickIconName } from "~/components/icons/paths";
import { useCoverTone } from "~/components/projects/use-cover-tone";
import { useStageMark } from "~/components/projects/use-stage-mark";
import type { ProjectRow } from "~/data/collections";
import { type Day } from "~/lib/dates";
import { PATH_NAMES_MAX, type PathStage, stageCaption } from "~/lib/milestones";
import { plateOf } from "~/lib/project-plate";
import { isEndedStatus, okCover, projectDeadlineText, statusOf } from "~/lib/projects";

export function ProjectCover({
  project,
  onPhoto,
  onPlate,
}: {
  project: ProjectRow;
  onPhoto: (src: string) => void;
  onPlate: () => void;
}) {
  const own = okCover(project.cover) ? project.cover : null;
  const { failed } = useCoverTone(own);
  const photo = own && !failed ? own : null;
  const title = project.title.trim() || "Untitled";
  const deadline = projectDeadlineText(project);

  return (
    <div data-slot="pj-cover" {...(photo ? {} : { "data-plate": plateOf(project.id) })}>
      {photo ? <img src={photo} alt="" /> : null}
      <button
        type="button"
        data-slot="pj-cover-tap"
        aria-label={photo ? "Open photo" : "Project settings"}
        onClick={() => (photo ? onPhoto(photo) : onPlate())}
      />
      {photo ? null : (
        <PickIcon name={(project.icon as PickIconName) || "star"} size={30} stroke={1.45} />
      )}
      <div data-slot="pj-cover-foot">
        <h1>{title}</h1>
        {deadline ? (
          <span data-slot="pj-deadline" data-overdue={deadline.overdue ? "" : undefined}>
            {deadline.text}
          </span>
        ) : null}
      </div>
    </div>
  );
}

const STATE_WORDS = { reached: "Finished", current: "Current", ahead: "Open" } as const;

/** The path on the project screen: a tap finishes an open stage (#856), except in an ended project. */
export function ProjectPath({
  project,
  path,
  onOpenDay,
}: {
  project: ProjectRow;
  path: PathStage[];
  onOpenDay: (day: Day) => void;
}) {
  const mark = useStageMark(project);
  const ended = isEndedStatus(statusOf(project));
  return <StagePath path={path} onOpenDay={onOpenDay} onFinish={ended ? undefined : mark} />;
}

export function StagePath({
  path,
  onOpenDay,
  onFinish,
}: {
  path: PathStage[];
  onOpenDay?: (day: Day) => void;
  /** Absent: a tap on an open stage only names it */
  onFinish?: (stage: PathStage) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [tight, setTight] = useState(false);
  const [tapped, setTapped] = useState<string | null>(null);
  const compact = path.length > PATH_NAMES_MAX || tight;
  const names = path.map((s) => s.title).join("\n");

  // Names that do not fit in their columns leave only the marks
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () =>
      setTight(
        [...el.querySelectorAll<HTMLElement>("[data-name]")].some(
          (name) => name.scrollWidth > name.parentElement!.clientWidth,
        ),
      );
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    void document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, [names]);

  if (!path.length) return null;
  const picked = path.find((s) => s.id === tapped);
  const caption = compact
    ? stageCaption(path, tapped)
    : picked
      ? { name: picked.title, rest: STATE_WORDS[picked.state] }
      : null;

  const named = picked ?? path.find((s) => s.state === "current");
  const tap = (stage: PathStage) => {
    const act = stage.achieved ? onOpenDay : onFinish;
    // With marks only a stage acts once its name stands under the path; the first tap brings it there
    const ready = act && (!compact || named?.id === stage.id);
    if (!ready || compact) setTapped(stage.id);
    if (!ready) return;
    if (stage.achieved) onOpenDay?.(stage.achieved);
    else onFinish?.(stage);
  };

  return (
    <div data-slot="pj-path" data-compact={compact ? "" : undefined}>
      <div ref={box} data-slot="pj-marks">
        {path.map((stage) => (
          <button
            key={stage.id}
            type="button"
            data-state={stage.state}
            aria-label={`${stage.title}, ${STATE_WORDS[stage.state].toLowerCase()}`}
            onClick={() => tap(stage)}
          >
            <i aria-hidden="true">
              {stage.state === "reached" ? <Icon name="check" size={12} stroke={2.6} /> : null}
            </i>
            <span data-name="">{stage.title}</span>
          </button>
        ))}
      </div>
      {caption ? (
        <p data-slot="pj-caption" aria-live="polite">
          {caption.name}
          {caption.rest ? <span> · {caption.rest}</span> : null}
        </p>
      ) : null}
    </div>
  );
}
