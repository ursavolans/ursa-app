// App shell (P5.1, #189): phone-width column, sections, bottom bar, pull-to-refresh.
// Reference: the prototype shell.
// Active screen lives in the URL, so reloads stay on the same screen (#55),
// while launching from Home Screen opens "Сегодня" (Today, start_url = "/").
import { useQuery } from "@tanstack/react-query";
import { Outlet, createFileRoute, useMatches } from "@tanstack/react-router";
import { Suspense, lazy, useEffect, useState } from "react";
import { NavDock } from "~/components/shell/nav";
import { PullRefresh } from "~/components/shell/pull-refresh";
import { LargeSky } from "~/components/shell/sky-art";
import { TimerPill } from "~/components/shell/timer";
import { useAppVersion } from "~/components/shell/use-app-version";
import { useLargeScreen } from "~/components/shell/use-large-screen";
import { currentAccountQuery } from "~/data/session-fns";
import { collectionQuery, useOffline, waitOnServer } from "~/data/use-data";
import { timersQuery } from "~/data/use-timers";
import { applyCloudShadow, readCloudShadow } from "~/lib/skin";

export const Route = createFileRoute("/_app")({
  loader: ({ context }) =>
    waitOnServer(
      Promise.all([
        context.queryClient.prefetchQuery(collectionQuery("spheres")),
        context.queryClient.prefetchQuery(collectionQuery("settings")),
        context.queryClient.prefetchQuery(timersQuery),
        context.queryClient.prefetchQuery(currentAccountQuery),
      ]),
    ),
  component: Shell,
});

/** Active section from route: project screen has its own route, while bottom bar highlights Projects. */
function useView(): string {
  const matches = useMatches();
  return matches.at(-1)?.staticData?.view ?? "today";
}

// Pull-to-refresh, except on the three main screens: there a pull opens the summary
// (components/shell/pulldown.tsx) and data refreshes by itself.
const PULL_VIEWS = new Set([
  "notes",
  "ideas",
  "shopping",
  "subscriptions",
  "search",
  "habits",
  "habit",
  "goals",
  "project",
  "sphere",
  "agents",
  "friends",
  "data",
]);

// The list and the summary of a large screen (#525), which a phone does not load
const LargeShell = lazy(() =>
  import("~/components/shell/large-shell").catch((e: unknown) => {
    // Without them the screen itself still works
    console.error("large-shell:", e);
    return { default: () => null };
  }),
);

function Shell() {
  const view = useView();
  const large = useLargeScreen();
  useQuery(currentAccountQuery);
  // Skip section entrance animation on initial load after SSR (#86):
  // enables after the first navigation to another section and stays enabled afterward.
  const [prev, setPrev] = useState(view);
  const [moved, setMoved] = useState(false);
  if (prev !== view) {
    setPrev(view);
    setMoved(true);
  }

  useEffect(() => {
    applyCloudShadow(readCloudShadow());
  }, []);

  useAppVersion();

  // Without a connection "+", checkboxes and Save are dimmed (styles in settings-pages.css)
  const offline = useOffline();
  useEffect(() => {
    document.documentElement.toggleAttribute("data-offline", offline);
    return () => document.documentElement.removeAttribute("data-offline");
  }, [offline]);

  return (
    <>
      <PullRefresh enabled={PULL_VIEWS.has(view)} />
      <LargeSky />
      <main data-slot="app">
        <div key={view} data-slot="view" {...(moved ? { "data-enter": "" } : {})}>
          <Outlet />
        </div>
      </main>
      {large ? (
        <Suspense fallback={null}>
          <LargeShell />
        </Suspense>
      ) : null}
      <TimerPill />
      <NavDock />
    </>
  );
}

declare module "@tanstack/react-router" {
  interface StaticDataRouteOption {
    /** App section key used for entrance animation and pull-to-refresh */
    view?:
      | "today"
      | "menu"
      | "notes"
      | "ideas"
      | "shopping"
      | "subscriptions"
      | "search"
      | "habits"
      | "habit"
      | "projects"
      | "goals"
      | "project"
      | "spheres"
      | "sphere"
      | "agents"
      | "friends"
      | "data";
  }
}
