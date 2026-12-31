// A narrow strip at the edge of the screen that keeps the finger for the page (#817). iOS takes a swipe from
// the edge for "Back" or "Forward" and would leave the screen; a touch whose default is prevented from the
// start stays with the page. That also takes away its tap, so the strip hands the tap on to what lies under
// it. A scroll cannot begin on the strip: put it only where the edge has a swipe of its own.
import { useRouter } from "@tanstack/react-router";
import { useCallback, useSyncExternalStore } from "react";

/** Further than this, in px, it is no longer a tap */
const TAP = 10;

const never = () => () => {};

/** There is a screen that a swipe from the left edge would return to. The server does not know it. */
export function useHasBack() {
  const { history } = useRouter();
  return useSyncExternalStore(
    never,
    () => history.canGoBack(),
    () => false,
  );
}

export function EdgeGuard({ side }: { side: "left" | "right" }) {
  const ref = useCallback((strip: HTMLElement | null) => {
    if (!strip) return;
    let from: { x: number; y: number } | null = null;
    const start = (e: TouchEvent) => {
      const t = e.touches[0]!;
      from = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
      if (e.cancelable) e.preventDefault();
    };
    const move = (e: TouchEvent) => {
      const t = e.touches[0]!;
      if (from && Math.hypot(t.clientX - from.x, t.clientY - from.y) > TAP) from = null;
    };
    const end = (e: TouchEvent) => {
      const tap = from;
      from = null;
      if (!tap || e.type !== "touchend") return;
      // After the listeners of the screen: a finger that stopped a movement does not tap
      setTimeout(() => {
        if (e.defaultPrevented) return;
        const under = document.elementsFromPoint(tap.x, tap.y).find((el) => el !== strip);
        under?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
      });
    };
    strip.addEventListener("touchstart", start, { passive: false });
    strip.addEventListener("touchmove", move, { passive: true });
    strip.addEventListener("touchend", end);
    strip.addEventListener("touchcancel", end);
    return () => {
      strip.removeEventListener("touchstart", start);
      strip.removeEventListener("touchmove", move);
      strip.removeEventListener("touchend", end);
      strip.removeEventListener("touchcancel", end);
    };
  }, []);
  return <i ref={ref} data-slot="edge-guard" data-side={side} aria-hidden="true" />;
}
