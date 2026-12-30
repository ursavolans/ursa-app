// Whether the large layout applies (#525): the window is large enough and the theme is Frosted Light.
// Celestial Atlas keeps the phone column until its large screen is drawn. The server does not know the
// window: it renders the phone, styles/large-screen.css already lays that out on the surface.
import { useSyncExternalStore } from "react";
import { LARGE_SCREEN } from "~/lib/large-screen";

export const isLargeScreen = () =>
  matchMedia(LARGE_SCREEN).matches && document.documentElement.dataset.skin !== "atlas";

function onChange(run: () => void) {
  const query = matchMedia(LARGE_SCREEN);
  const skin = new MutationObserver(run);
  query.addEventListener("change", run);
  skin.observe(document.documentElement, { attributes: true, attributeFilter: ["data-skin"] });
  return () => {
    query.removeEventListener("change", run);
    skin.disconnect();
  };
}

export const useLargeScreen = () => useSyncExternalStore(onChange, isLargeScreen, () => false);
