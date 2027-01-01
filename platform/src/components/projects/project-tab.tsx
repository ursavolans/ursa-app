// "Project" tab: status card, vision, pinned note, next step, tasks, habits, two buttons.
// Target: docs/design-reference.md, "Project screen". Look: styles/project-screen.css.
import { ProjectGoals } from "~/components/goals/project-goals";
import {
  PinnedSection,
  ProjectHabits,
  type ProjectSections,
  ProjectStatusCard,
  ProjectTaskRow,
  VisionSection,
} from "~/components/projects/project-sections";
import { Button } from "~/components/ui/button";
import { isEndedStatus, statusOf } from "~/lib/projects";
import type { BoardTask } from "~/lib/today-board";

export function ProjectTab(props: ProjectSections) {
  const { project, next, tasks, hasStages, onStages, onNewTask } = props;
  const status = statusOf(project);
  const ended = isEndedStatus(status);
  const row = (task: BoardTask) => (
    <ProjectTaskRow
      key={task.id}
      task={task}
      active={status === "active"}
      onTask={props.onTask}
      onToggleTask={props.onToggleTask}
      onTaskDay={props.onTaskDay}
    />
  );

  return (
    <div data-slot="pj-tab">
      <ProjectStatusCard project={project} onRestore={props.onRestore} />
      <ProjectGoals projectId={project.id} />
      <VisionSection project={project} onVision={props.onVision} />
      <PinnedSection {...props} />

      {ended ? null : (
        <>
          <h2 data-slot="pj-label">Next step</h2>
          <div data-slot="pjslot" data-list="">
            {next ? row(next) : <p>Choose the next step</p>}
          </div>
        </>
      )}

      {tasks.length ? (
        <>
          <h2 data-slot="pj-label">Tasks</h2>
          <div data-slot="pj-tasks" data-list="">
            {tasks.map(row)}
          </div>
        </>
      ) : null}

      <ProjectHabits projectId={project.id} />

      {ended ? null : (
        <div data-slot="pj-foot">
          <Button variant="ghost" onClick={onStages}>
            {hasStages ? "Edit stages" : "+ Add stages"}
          </Button>
          <Button onClick={onNewTask}>+ Add task</Button>
        </div>
      )}
    </div>
  );
}
