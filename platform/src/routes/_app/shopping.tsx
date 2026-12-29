// Shopping (#72), opened from Menu. The screen is components/shopping/shopping-screen.tsx.
import { createFileRoute } from "@tanstack/react-router";
import { ShoppingScreen } from "~/components/shopping/shopping-screen";
import { collectionQuery, waitOnServer } from "~/data/use-data";

export const Route = createFileRoute("/_app/shopping")({
  staticData: { view: "shopping" },
  loader: ({ context }) =>
    waitOnServer(context.queryClient.prefetchQuery(collectionQuery("shoppingItems"))),
  component: ShoppingScreen,
});
