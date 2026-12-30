// Sky artwork of the main screens: pure decoration behind the panel.
// Frosted Light, from back to front: still picture and aurora (landscape), shore, stars and stems
// (sky-art), then everything that lies in front of them (SkyAir): the light of the window and the cloud
// shadow of Today, the nearest stem, fireflies. The panel hides it: on the main screens it lies inside
// Pulldown and ends at the edge of the glass. The living layers are drawn by sky-life.tsx.
// Celestial Atlas: an engraved chart per screen — the Bear over the night coast on Today, the Swift on
// Projects, a star chart on Spheres; Menu shows the lake and the paper of Spheres.
// CSS picks the layers per theme and screen, and moves them with the summary panel: styles/sky-art.css.
import { type RefObject, useRef } from "react";
import { useLargeScreen } from "~/components/shell/use-large-screen";
import { type SceneName, SkyAurora, SkyFront, SkyLife } from "~/components/shell/sky-life";

type Front = RefObject<HTMLCanvasElement | null>;

/** Star halo positions in [data-art="figure"] percentage coordinates (Celestial Atlas Today). */
const BEAR_STARS: readonly (readonly [number, number, boolean])[] = [
  [21.28, 43.5, false],
  [32.73, 36.94, true],
  [42.37, 34.87, true],
  [51.35, 36.49, false],
  [41.4, 47.81, false],
  [56.09, 47.98, false],
  [59.91, 40.46, true],
  [67.55, 38.56, false],
  [74.87, 54.2, true],
  [21.28, 47.64, true],
];

/** Light from the window high on the right and a slow cloud: only on Today (theme-d.css, #532) */
function WindowLight() {
  return (
    <>
      <div data-slot="window-light">
        <i data-slot="wl-pool" />
        <i data-slot="wl-beam" />
        <i data-slot="wl-shade" />
      </div>
      <div data-slot="cloud-shadow">
        <i data-slot="cloud-lobe" />
      </div>
    </>
  );
}

/** In front of the landscape and behind the panel (Pulldown `air`) */
export function SkyAir(props: { screen: SceneName; front: Front }) {
  return useLargeScreen() ? null : <Air {...props} />;
}

function Air({ screen, front }: { screen: SceneName; front: Front }) {
  return (
    <>
      {screen === "today" ? <WindowLight /> : null}
      <SkyFront screen={screen} canvas={front} />
    </>
  );
}

/** The landscape of a screen. On a large screen one landscape stands behind all of them: LargeSky.
 *  `front`: the canvas of the SkyAir that lies in the panel of the screen; Menu has no panel and shows
 *  its own */
export function SkyArt(props: { screen: SceneName; front?: Front }) {
  return useLargeScreen() ? null : <Scene {...props} />;
}

/** The lake of Today behind every route of a large screen (#525): the shell keeps it, a route does not
 *  move it */
export function LargeSky() {
  return useLargeScreen() ? <Scene screen="today" /> : null;
}

function Scene({ screen, front }: { screen: SceneName; front?: Front }) {
  const own = useRef<HTMLCanvasElement>(null);
  return (
    <>
      {/* Its own layer at the very back (#555) */}
      <div data-slot="landscape" data-screen={screen} aria-hidden="true">
        <SkyAurora screen={screen} />
        {screen === "projects" || screen === "spheres" ? <i data-slot="lake-reflection" /> : null}
      </div>
      <div data-slot="sky-art" data-screen={screen} data-pull="" aria-hidden="true">
        <div data-art="chart">
          <i data-art="night" />
          {screen === "today" ? (
            <>
              <div data-art="figure">
                <i data-art="marks" />
                <i data-art="bear" />
                <span data-art="foil">
                  <i />
                </span>
              </div>
              <div data-art="stars">
                {BEAR_STARS.map(([x, y, minor], i) => (
                  <i
                    key={i}
                    data-minor={minor ? "" : undefined}
                    style={{ left: `${x}%`, top: `${y}%` }}
                  />
                ))}
              </div>
              <i data-art="coast" />
              <i data-art="paper" />
            </>
          ) : null}
          {screen === "projects" ? (
            <div data-art="swift">
              <span data-art="swift-glint">
                <i />
              </span>
            </div>
          ) : null}
        </div>
        <i data-art="treeline" />
        <SkyLife screen={screen} front={front ?? own} />
      </div>
      {front ? null : (
        <div data-slot="sky-air" data-screen={screen} aria-hidden="true">
          <Air screen={screen} front={own} />
        </div>
      )}
    </>
  );
}
