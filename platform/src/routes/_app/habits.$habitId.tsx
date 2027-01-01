// A habit from elsewhere opens beside All habits on large screens and on its own page on phones.
import { createFileRoute } from "@tanstack/react-router";
import { Habits } from "~/components/habits/habits-screen";
import { useLargeScreen } from "~/components/shell/use-large-screen";
import { HabitPage } from "~/components/habits/habit-page";
import { collectionQuery } from "~/data/use-data";

export const Route = createFileRoute("/_app/habits/$habitId")({
  staticData: { view: "habit" },
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.prefetchQuery(collectionQuery("habits")),
      context.queryClient.prefetchQuery(collectionQuery("habitMarks")),
      context.queryClient.prefetchQuery(collectionQuery("projects")),
      context.queryClient.prefetchQuery(collectionQuery("spheres")),
    ]),
  component: HabitRoute,
});

function HabitRoute() {
  const { habitId } = Route.useParams();
  return useLargeScreen() ? (
    <Habits key={habitId} initialId={habitId} />
  ) : (
    <HabitPage habitId={habitId} />
  );
}
