import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useRef, useState, useSyncExternalStore } from "react";
import { ListGate } from "~/components/cloud-notice";
import { GlassEdge } from "~/components/shell/glass-edge";
import { Pulldown } from "~/components/shell/pulldown";
import { SkyAir, SkyArt } from "~/components/shell/sky-art";
import { useLargeScreen } from "~/components/shell/use-large-screen";
import { FirstRun, NoSpheres } from "~/components/spheres/first-run";
import { SphereDash } from "~/components/spheres/sphere-dash";
import { SphereForm, type SphereFormTarget } from "~/components/spheres/sphere-form";
import { SphereHairline, SpherePeriod, useSphereSky } from "~/components/spheres/sphere-horizon";
import { SphereList } from "~/components/spheres/sphere-list";
import { timeRangeQuery } from "~/data/sphere-activity";
import { collectionQuery, useCollection, waitOnServer } from "~/data/use-data";
import { taskSpheresQuery } from "~/data/use-today-board";
import { today } from "~/lib/dates";
import { periodContaining } from "~/lib/sphere-wheel";
import { liveSpheres } from "~/lib/spheres";

// Spheres: the list, the Stars summary behind it and the first-run choice.
// On a large screen the stars stand larger above the two-column list and the panel has no handle (#877).
// Without any sphere the panel holds the first run or, once that was answered, a quiet state.
export const Route = createFileRoute("/_app/spheres/")({
  staticData: { view: "spheres" },
  loader: ({ context }) => {
    const range = periodContaining("week", today());
    return waitOnServer(
      Promise.all([
        context.queryClient.prefetchQuery(collectionQuery("spheres")),
        context.queryClient.prefetchQuery(collectionQuery("projects")),
        context.queryClient.prefetchQuery(collectionQuery("tasks")),
        context.queryClient.prefetchQuery(collectionQuery("habits")),
        context.queryClient.prefetchQuery(collectionQuery("habitMarks")),
        context.queryClient.prefetchQuery(collectionQuery("sphereRatings")),
        context.queryClient.prefetchQuery(collectionQuery("spherePeriodNotes")),
        context.queryClient.prefetchQuery(collectionQuery("settings")),
        context.queryClient.prefetchQuery(taskSpheresQuery),
        context.queryClient.prefetchQuery(timeRangeQuery(range.from, range.to)),
      ]),
    );
  },
  component: Spheres,
});

function observeTheme(change: () => void) {
  const observer = new MutationObserver(change);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-skin"] });
  return () => observer.disconnect();
}
function Spheres() {
  const { skin } = Route.useRouteContext();
  const atlas = useSyncExternalStore(
    observeTheme,
    () => document.documentElement.dataset.skin === "atlas",
    () => skin === "atlas",
  );
  const { data, isSuccess } = useCollection("spheres");
  const settingsQ = useCollection("settings");
  const { data: projectsData } = useCollection("projects");
  const spheres = data ?? [];
  const projects = projectsData ?? [];
  const sky = useSphereSky(spheres);
  const [edit, setEdit] = useState<SphereFormTarget>(null);
  /** "Choose spheres" of the quiet state */
  const [choosing, setChoosing] = useState(false);
  const front = useRef<HTMLCanvasElement>(null);
  const navigate = useNavigate();
  const large = useLargeScreen();
  // Without spheres there is nothing to show for a period: only the title stays
  const has = liveSpheres(spheres).length > 0;
  if (has && choosing) setChoosing(false);
  // Nothing is shown in place of the list until both answers are there
  const empty = isSuccess && settingsQ.isSuccess && !has;
  const answered = !!settingsQ.data?.find((x) => x.id === "main" && !x.deletedAt)?.spheresSetup;

  const stars = (
    <SphereDash rows={sky.rows} kind={sky.kind} from={sky.range.from} to={sky.range.to} />
  );
  const list = (
    <SphereList
      spheres={spheres}
      projects={projects}
      onOpen={(id) => void navigate({ to: "/spheres/$sphereId", params: { sphereId: id } })}
      onEdit={(id) => setEdit({ id })}
      onNew={() => setEdit("new")}
      beside={large}
      week={large && sky.kind === "week" ? { from: sky.range.from, rows: sky.rows } : undefined}
    />
  );

  return (
    <section aria-label="Spheres" data-main="spheres">
      <SkyArt screen="spheres" front={front} />
      <Pulldown
        screen="spheres"
        head={
          <>
            <h1>Spheres</h1>
            {has ? (
              <>
                <SpherePeriod
                  kind={sky.kind}
                  label={sky.label}
                  canNext={sky.canNext}
                  onKind={sky.setKind}
                  onShift={sky.shift}
                />
                {atlas ? <SphereHairline bands={sky.bands} /> : null}
              </>
            ) : null}
          </>
        }
        air={<SkyAir screen="spheres" front={front} />}
        glass={<GlassEdge />}
        names={{
          closed: (
            <>
              <span data-theme-name="atlas">Stars &amp; reflection</span>
              <span data-theme-name="frosted">Light &amp; balance</span>
            </>
          ),
          open: "Back to spheres",
          show: "Show sphere stars",
          hide: "Hide sphere stars",
        }}
        summary={has && !large ? stars : null}
      >
        <ListGate colls={["spheres", "settings"]} what="spheres">
          {has ? (
            large ? (
              <div data-slot="sphere-cols">
                <aside data-slot="balance" aria-labelledby="balance-title">
                  <div data-slot="balance-view">
                    <h2 id="balance-title" data-slot="part-name">
                      Light &amp; balance
                    </h2>
                    {stars}
                  </div>
                </aside>
                {list}
              </div>
            ) : (
              list
            )
          ) : !empty ? null : answered && !choosing ? (
            <NoSpheres onChoose={() => setChoosing(true)} />
          ) : (
            <FirstRun onDone={() => setChoosing(false)} />
          )}
        </ListGate>
      </Pulldown>
      <SphereForm
        target={edit}
        onOpenChange={(open) => {
          if (!open) setEdit(null);
        }}
        spheres={spheres}
        projects={projects}
      />
    </section>
  );
}
