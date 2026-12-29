// Subscriptions (#477), opened from Menu. The screen is components/subscriptions/subscriptions-screen.tsx.
import { createFileRoute } from "@tanstack/react-router";
import { SubscriptionsScreen } from "~/components/subscriptions/subscriptions-screen";
import { collectionQuery, waitOnServer } from "~/data/use-data";

export const Route = createFileRoute("/_app/subscriptions")({
  staticData: { view: "subscriptions" },
  loader: ({ context }) =>
    waitOnServer(context.queryClient.prefetchQuery(collectionQuery("subscriptions"))),
  component: SubscriptionsScreen,
});
