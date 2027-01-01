// Head of the project screen: the cover with its icon (#874), or the plate of a project without
// a photo, with its status. Target: docs/design-reference.md, "Project screen".
// Look: styles/project-screen.css.
import { PickIcon } from "~/components/icons/icon";
import type { PickIconName } from "~/components/icons/paths";
import { ProjectStatusMenu } from "~/components/projects/project-status-menu";
import { useCornerTone } from "~/components/projects/use-cover-tone";
import type { ProjectRow } from "~/data/collections";
import { plateOf } from "~/lib/project-plate";
import { okCover, projectDeadlineText } from "~/lib/projects";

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
  const { light, busy, failed } = useCornerTone(own, "head");
  const photo = own && !failed ? own : null;
  const title = project.title.trim() || "Untitled";
  const deadline = projectDeadlineText(project);

  return (
    <div
      data-slot="pj-cover"
      {...(photo
        ? { "data-photo-icon": light ? "light" : "dark", "data-photo-busy": busy ? "" : undefined }
        : { "data-plate": plateOf(project.id, project.plate) })}
    >
      {photo ? <img src={photo} alt="" /> : null}
      <button
        type="button"
        data-slot="pj-cover-tap"
        aria-label={photo ? "Open photo" : "Project settings"}
        onClick={() => (photo ? onPhoto(photo) : onPlate())}
      />
      <PickIcon name={(project.icon as PickIconName) || "star"} size={30} stroke={1.45} />
      <ProjectStatusMenu project={project} />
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
