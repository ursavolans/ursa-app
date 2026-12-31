// The last line of Today under the filter "Habits" (#840): the way to All habits and a new habit.
import { Link } from "@tanstack/react-router";
import { Icon } from "~/components/icons/icon";

export function HabitsEnd({ onNew }: { onNew: () => void }) {
  return (
    <div data-slot="habits-end">
      <Link to="/habits">
        <Icon name="repeat" size={16} stroke={1.55} />
        All habits ›
      </Link>
      <button type="button" aria-label="New habit" onClick={onNew}>
        + Habit
      </button>
    </div>
  );
}
