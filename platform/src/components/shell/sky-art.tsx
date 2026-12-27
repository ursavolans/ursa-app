// Sky artwork of the main screens: pure decoration behind the panel.
// Frosted Light, from back to front: still picture and aurora (landscape), shore, stars and stems
// (sky-art), then everything that lies in front of them (SkyAir): the light of the window and the cloud
// shadow of Today, the nearest stem, fireflies. The panel hides it: on the main screens it lies inside
// Pulldown and ends at the edge of the glass. The living layers are drawn by sky-life.tsx.
// Celestial Atlas: an engraved chart per screen — the Bear over the night coast on Today, the Swift on
// Projects, a star chart on Spheres; Menu shows the lake and the paper of Spheres.
// CSS picks the layers per theme and screen, and moves them with the summary panel: styles/sky-art.css.
import { type RefObject, useRef } from "react";
import { type SceneName, SkyAurora, SkyFront, SkyLife } from "~/components/shell/sky-life";

type Front = RefObject<HTMLCanvasElement | null>;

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
export function SkyAir({ screen, front }: { screen: SceneName; front: Front }) {
  return (
    <>
      {screen === "today" ? <WindowLight /> : null}
      <SkyFront screen={screen} canvas={front} />
    </>
  );
}

/** `front`: the canvas of the SkyAir that lies in the panel of the screen; Menu has no panel and shows
 *  its own */
export function SkyArt({ screen, front }: { screen: SceneName; front?: Front }) {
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
              <i data-art="coast" />
              <i data-art="paper" />
            </>
          ) : null}
          {screen === "projects" ? <i data-art="swift" /> : null}
        </div>
        <i data-art="treeline" />
        <SkyLife screen={screen} front={front ?? own} />
      </div>
      {front ? null : (
        <div data-slot="sky-air" data-screen={screen} aria-hidden="true">
          <SkyAir screen={screen} front={own} />
        </div>
      )}
    </>
  );
}
