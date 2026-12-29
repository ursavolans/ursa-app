// Friends route (#526): owner-only invite links and friend access management; Back returns to Settings.
import { createFileRoute } from "@tanstack/react-router";
import { FriendsScreen } from "~/components/settings/friends-screen";

export const Route = createFileRoute("/_app/friends")({
  staticData: { view: "friends" },
  component: FriendsScreen,
});
