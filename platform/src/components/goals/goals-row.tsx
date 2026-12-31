// Goals on the board of a year (#816): one row under the projects in focus, however many goals there are. It
// names the open ones and leads to their screen. A past year without goals shows nothing.
// Look: rows of styles/projects-list.css, goals.css.
import { Link } from "@tanstack/react-router";
import { Icon } from "~/components/icons/icon";
import { type GoalLike, goalsLine } from "~/lib/goals";
import { currentYear } from "~/lib/projects";

export function GoalsRow({
  goals,
  year,
  draw,
}: {
  goals: readonly GoalLike[];
  year: number;
  /** The order of the names, drawn once for an opening of the screen */
  draw: number;
}) {
  const line = goalsLine(goals, year, draw);
  if (line === null && year < currentYear()) return null;
  return (
    <section data-slot="goals-row">
      <Link to="/projects/goals/$year" params={{ year: String(year) }} data-slot="prow">
        <span data-slot="prow-icon" aria-hidden="true">
          <Icon name="flag" size={19} stroke={1.5} />
        </span>
        <span data-slot="prow-mid">
          <b data-slot="prow-title">Goals</b>
          <span data-slot="prow-sub">{line ?? `What do you want from ${year}?`}</span>
        </span>
        <Icon name="chevronRight" size={18} stroke={1.7} />
      </Link>
    </section>
  );
}
