// The application loads a new version by itself (#744, docs/design-spec.md 2.5): installed on the
// Home Screen it stays in memory for days, and only a reload brings what was deployed meanwhile.
// It asks on the return and reloads at a quiet moment; a missed one comes with the next change of
// screen or the next return. Rules without a screen: lib/app-version.ts.
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useEffect } from "react";
import {
  APP_VERSION,
  forgetTriedVersion,
  keepTriedVersion,
  leaveForUpdate,
  triedVersion,
  versionOf,
  versionStep,
} from "~/lib/app-version";
import { packDrafts } from "~/lib/drafts";
import { isWriting } from "~/lib/writes";

const LIMIT_MS = 10_000;
/** A phone often has no connection in the first moment after the return */
const REPEAT_MS = 3_000;

/** Something lies over the screen, or a message is still to be read. */
const covered = () =>
  !!document.querySelector(
    '[data-slot="sheet"], [data-slot="cal"], [role="dialog"], [role="alertdialog"], [role="menu"], [data-slot="toast"][data-on]',
  );

const TEXT_FIELDS =
  'textarea, input:not([type="hidden"], [type="file"], [type="checkbox"], [type="radio"], [type="range"])';

const typed = () =>
  [...document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(TEXT_FIELDS)].some(
    (field) => field.value !== "",
  );

async function serverVersion(signal: AbortSignal): Promise<string | null> {
  try {
    const res = await fetch("/version", {
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
      signal: AbortSignal.any([signal, AbortSignal.timeout(LIMIT_MS)]),
    });
    return res.ok ? versionOf(await res.text()) : null;
  } catch {
    return null;
  }
}

/** False when the reload has to wait: it could repeat without end or lose a draft. */
function load(version: string): boolean {
  if (!keepTriedVersion(version)) return false;
  if (!packDrafts()) {
    forgetTriedVersion();
    return false;
  }
  leaveForUpdate();
  window.location.reload();
  return true;
}

export function useAppVersion() {
  const router = useRouter();
  const queries = useQueryClient();

  useEffect(() => {
    let missed = false;
    let touched = false;
    let asking: AbortController | undefined;
    let repeat = 0;

    const quiet = () =>
      !touched &&
      !covered() &&
      !typed() &&
      !isWriting() &&
      queries.isMutating() === 0 &&
      // Code of a screen that is cut off makes the router reload as well, and it does so only once
      router.state.status === "idle";
    const stop = () => {
      asking?.abort();
      window.clearTimeout(repeat);
    };
    const ask = async (again: boolean) => {
      stop();
      const own = (asking = new AbortController());
      const answer = await serverVersion(own.signal);
      if (own.signal.aborted) return;
      if (answer === null) {
        if (again) repeat = window.setTimeout(() => void ask(false), REPEAT_MS);
        return;
      }
      const step = versionStep({
        running: APP_VERSION,
        answer,
        tried: triedVersion(),
        quiet: quiet(),
      });
      missed = step === "wait" || (step === "load" && !load(answer));
    };

    const onVisibility = () => {
      stop();
      touched = false;
      if (document.visibilityState === "visible") void ask(true);
    };
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) onVisibility();
    };
    const onTouch = () => {
      touched = true;
    };
    // The address is the new one by now, so the reload opens the screen that was chosen. The server
    // is asked again: without a connection a reload would end on an error page.
    const leaveRouter = router.subscribe("onResolved", ({ pathChanged }) => {
      if (!missed || !pathChanged) return;
      touched = false;
      void ask(false);
    });

    const touches = ["pointerdown", "wheel", "keydown"] as const;
    for (const type of touches)
      window.addEventListener(type, onTouch, { capture: true, passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pageshow", onShow);
    return () => {
      stop();
      leaveRouter();
      for (const type of touches) window.removeEventListener(type, onTouch, { capture: true });
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pageshow", onShow);
    };
  }, [router, queries]);
}
