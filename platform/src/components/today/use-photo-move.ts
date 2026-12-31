// The way of the photo of a day (#776, #819) between its small place, in the day summary or in the preview
// of the calendar, and the middle of the screen. Shared by the photo and by the empty frame that asks for
// one. The movement itself is a CSS transition between the two places. Look: styles/today.css.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

/** wait — the picture is being read, it stands in the small photo; leave — on its way back. */
type Phase = "wait" | "open" | "leave" | "closed";

/** The way back lasts 0.32 s (today.css) */
const LEAVE_MS = 340;

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Tells the styles where the small photo is, measured from the place of the large one. */
function aimAtSmallPhoto(img: HTMLElement) {
  const small =
    document.querySelector<HTMLElement>('[data-slot="cal-pv-photo"]') ??
    document.querySelector<HTMLElement>('[data-slot="sum-photo"]');
  const { offsetWidth: width, offsetHeight: height } = img;
  if (!small || !width || !height) return;
  const at = small.getBoundingClientRect();
  const side = Math.min(width, height);
  const scale = at.width / side;
  const set = (name: string, value: string) => img.style.setProperty(name, value);
  set("--dp-x", `${at.left + at.width / 2 - img.offsetLeft - width / 2}px`);
  set("--dp-y", `${at.top + at.height / 2 - img.offsetTop - height / 2}px`);
  set("--dp-scale", String(scale));
  // The small photo is a square out of the middle of the picture
  set("--dp-cut-x", `${(width - side) / 2}px`);
  set("--dp-cut-y", `${(height - side) / 2}px`);
  set("--dp-r", `${parseFloat(getComputedStyle(small).borderTopLeftRadius) / scale}px`);
}

/** `ready` — there is something to move at once; without it the screen opens in place. */
export function usePhotoMove<T extends HTMLElement>(open: boolean, ready: boolean) {
  const [phase, setPhase] = useState<Phase>("closed");
  if (open && phase === "closed") setPhase(ready ? "wait" : "open");
  if (open && phase === "leave") setPhase("open");
  if (!open && (phase === "open" || phase === "wait")) setPhase("leave");

  const largeRef = useRef<T | null>(null);
  /** Called when the large one is on the screen and has its size */
  const start = useCallback(() => {
    const el = largeRef.current;
    if (!el) return;
    aimAtSmallPhoto(el);
    // The first place has to be laid out before the way to the second one begins
    void el.getBoundingClientRect();
    setPhase((p) => (p === "wait" ? "open" : p));
  }, []);

  useLayoutEffect(() => {
    if (phase === "leave" && largeRef.current) aimAtSmallPhoto(largeRef.current);
  }, [phase]);
  useEffect(() => {
    if (phase !== "leave") return;
    const timer = window.setTimeout(
      () => setPhase((p) => (p === "leave" ? "closed" : p)),
      calm() ? 0 : LEAVE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [phase]);

  return { phase, largeRef, start };
}
