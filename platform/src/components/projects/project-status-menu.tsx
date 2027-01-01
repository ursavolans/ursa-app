// Status of a project: the word on the cover opens a menu with all five (#861), a tap saves with "Undo".
// The change itself is shared with the shelves. Target: docs/design-reference.md, "Project status".
import { Icon } from "~/components/icons/icon";
import {
  Menu,
  MenuContent,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "~/components/ui/menu";
import { toast } from "~/components/ui/toast";
import type { ProjectRow, ProjectStatus } from "~/data/collections";
import { requestAutoshiftAgain } from "~/data/use-autoshift";
import { OFFLINE_TEXT, useCloud, useRecords } from "~/data/use-data";
import { dayOf } from "~/lib/dates";
import { dayMonth } from "~/lib/format";
import { PROJECT_STATUSES, closedAtForStatus, projectScreenYear, statusOf } from "~/lib/projects";

const OPTIONS: { key: ProjectStatus; text: (year: number) => string }[] = [
  { key: "active", text: (year) => `On your ${year} list` },
  { key: "frozen", text: () => "Paused, easy to resume" },
  { key: "done", text: (year) => `Stays in your ${year} record` },
  { key: "closed", text: () => "Ended unfinished" },
  { key: "cancelled", text: () => "Dropped, notes are kept" },
];

export function useProjectStatus() {
  const projects = useRecords("projects");
  const cloud = useCloud(["projects"]);
  /** true: done, or nothing to change */
  return (project: ProjectRow, next: ProjectStatus): boolean => {
    if (!cloud.ok) {
      toast(OFFLINE_TEXT);
      return false;
    }
    const was = { status: statusOf(project), closedAt: project.closedAt ?? null };
    if (next === was.status) return true;
    projects.save({ id: project.id, status: next, closedAt: closedAtForStatus(next, project) });
    if (next === "active") requestAutoshiftAgain();
    const word = PROJECT_STATUSES[next].t.toLowerCase();
    toast(`${project.title.trim() || "Project"}: Marked ${word}`, {
      action: {
        label: "Undo",
        run: () => {
          projects.save({ id: project.id, ...was });
          if (was.status === "active") requestAutoshiftAgain();
        },
      },
    });
    return true;
  };
}

export function ProjectStatusMenu({ project }: { project: ProjectRow }) {
  const setStatus = useProjectStatus();
  const status = statusOf(project);
  const year = projectScreenYear(project);
  const { t, icon } = PROJECT_STATUSES[status];
  const since = project.closedAt ? ` · ${dayMonth(dayOf(project.closedAt))}` : "";

  return (
    <Menu>
      <MenuTrigger asChild>
        <button type="button" data-slot="pj-status" aria-label={`Status: ${t}${since}`}>
          <Icon name={icon} size={15} stroke={1.9} />
          <span>
            {t}
            {since}
          </span>
          <Icon name="chevronDown" size={12} stroke={1.8} />
        </button>
      </MenuTrigger>
      <MenuContent label="Project status">
        <MenuRadioGroup
          value={status}
          onValueChange={(next) => void setStatus(project, next as ProjectStatus)}
        >
          {OPTIONS.map(({ key, text }) => (
            <MenuRadioItem key={key} value={key} data-status={key}>
              <Icon name={PROJECT_STATUSES[key].icon} size={19} stroke={1.9} />
              <span>
                {PROJECT_STATUSES[key].t}
                <small>{text(year)}</small>
              </span>
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  );
}
