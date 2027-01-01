// All habits from Menu.
import { createFileRoute } from "@tanstack/react-router";
import { Habits } from "~/components/habits/habits-screen";
import { collectionQuery, waitOnServer } from "~/data/use-data";

export const Route = createFileRoute("/_app/habits/")({
  staticData: { view: "habits" },
  loader: ({ context }) =>
    waitOnServer(
      Promise.all([
        context.queryClient.prefetchQuery(collectionQuery("habits")),
        context.queryClient.prefetchQuery(collectionQuery("habitMarks")),
        context.queryClient.prefetchQuery(collectionQuery("projects")),
        context.queryClient.prefetchQuery(collectionQuery("spheres")),
      ]),
    ),
  component: Habits,
});
