import { createFileRoute, redirect } from "@tanstack/react-router";
import { GoalsScreen } from "~/components/goals/goals-screen";
import { collectionQuery, waitOnServer } from "~/data/use-data";

// Goals of one year (#816), opened by their row on the board of the year
export const Route = createFileRoute("/_app/projects/goals/$year")({
  staticData: { view: "goals" },
  beforeLoad: ({ params }) => {
    if (!/^2\d{3}$/.test(params.year)) throw redirect({ to: "/projects" });
  },
  loader: ({ context }) =>
    waitOnServer(
      Promise.all([
        context.queryClient.prefetchQuery(collectionQuery("goals")),
        context.queryClient.prefetchQuery(collectionQuery("projects")),
        context.queryClient.prefetchQuery(collectionQuery("spheres")),
      ]),
    ),
  component: GoalsRoute,
});

function GoalsRoute() {
  const { year } = Route.useParams();
  return <GoalsScreen year={Number(year)} />;
}
