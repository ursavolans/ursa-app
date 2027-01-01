// What is saved at once about a stage, with "Undo": finished or opened again (#850), shared by the circle
// in the list "Stages", the path of the project (#856) and the buttons of one stage; made current or not (#854), the buttons only.
// Target: docs/design-reference.md, "Stages".
import { toast } from "~/components/ui/toast";
import type { ProjectRow } from "~/data/collections";
import { OFFLINE_TEXT, useCloud, useRecords } from "~/data/use-data";
import { today } from "~/lib/dates";
import type { PathStage } from "~/lib/milestones";

export function useStageMark(project: ProjectRow) {
  const milestones = useRecords("milestones");
  const projects = useRecords("projects");
  const cloud = useCloud(["projects", "milestones"]);

  /** false: nothing was changed, there is no connection */
  return (stage: Pick<PathStage, "id" | "title" | "achieved">): boolean => {
    if (!cloud.ok) {
      toast(OFFLINE_TEXT);
      return false;
    }
    const { id, achieved } = stage;
    const wasCurrent = project.currentStageId === id;
    const write = async () => {
      const ok = await milestones.saveAsync({ id, achieved: achieved ? null : today() });
      // A finished stage is never left as the current one
      if (ok && !achieved && wasCurrent) projects.save({ id: project.id, currentStageId: null });
    };
    const written = write();
    toast(`${stage.title || "Untitled"} ${achieved ? "reopened" : "finished"}`, {
      action: {
        label: "Undo",
        run: () => {
          milestones.save({ id, achieved });
          // After the write above, or that one would win
          if (!achieved && wasCurrent)
            void written.then(() => projects.save({ id: project.id, currentStageId: id }));
        },
      },
    });
    return true;
  };
}

export function useStageCurrent(project: ProjectRow) {
  const projects = useRecords("projects");
  const cloud = useCloud(["projects", "milestones"]);

  return (stage: Pick<PathStage, "id" | "title">) => {
    if (!cloud.ok) return void toast(OFFLINE_TEXT);
    const before = project.currentStageId ?? null;
    const on = before !== stage.id;
    const put = (currentStageId: string | null) =>
      projects.save({ id: project.id, currentStageId });
    put(on ? stage.id : null);
    toast(`${stage.title || "Untitled"} ${on ? "is current" : "is no longer current"}`, {
      action: { label: "Undo", run: () => put(before) },
    });
  };
}
