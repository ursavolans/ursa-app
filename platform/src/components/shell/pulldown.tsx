// Summary behind the list on Today, Projects and Spheres (#740). The panel is a native scroll area: the
// track covers the screen and has two snap points, scrolled to its end the panel stands closed, at its
// start the summary is open. The browser itself moves the panel, throws it and brings it back past an
// end; a list that stands at its top hands its pull over to the track. A tap on the handle does the same.
// A screen always opens with the summary closed (#722).
// What lies behind the panel is inside the track as well: `pull-clip` goes with the panel and ends at its
// edge, `pull-still` sticks to the screen, so nothing has to follow the panel by a script. What fades or
// moves on the way does it by the scroll timeline --panel. Where the browser has none (Safari before 26,
// Firefox), and with Reduce Motion, everything with data-pull gets the progress 0–1 as --pull and --way.
// Look and geometry: styles/pulldown.css, frame of the screens: styles/main-screens.css.
import { useQueryClient } from "@tanstack/react-query";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useVariant } from "~/components/settings/use-variant";

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Reduce Motion takes every CSS animation away (app.css), those on a scroll timeline as well */
const onTimeline = () => CSS.supports("animation-timeline: scroll()") && !reduced();
/** So long without a scroll and without a finger, in ms, and the panel stands: the event `scrollend` says
 *  it sooner, but not every browser has it */
const STANDS = typeof window !== "undefined" && "onscrollend" in window ? 400 : 140;

/** The panel still comes in with its screen, or waits for the first frame of it. Its shift (glass-enter,
 *  theme-d.css) makes the scroll range longer, and snap would pull the closed panel to that end (#829) */
const entering = (panel: HTMLElement) =>
  panel.getAnimations().some((a) => "animationName" in a && a.animationName === "glass-enter");

const px = (value: string) => parseFloat(value) || 0;

export function Pulldown({
  screen,
  whole = false,
  head,
  air,
  summary,
  names,
  bar,
  glass,
  children,
}: {
  whole?: boolean;
  screen: "today" | "projects" | "spheres";
  /** Header of the screen: it stands over the summary and goes under a panel that rises past its place */
  head: ReactNode;
  /** What lies in front of the landscape and ends at the edge of the panel */
  air: ReactNode;
  /** What lies behind the panel; without it there is no handle */
  summary: ReactNode;
  names: { closed: ReactNode; open: ReactNode; show: string; hide: string };
  /** Row under the handle that does not scroll */
  bar?: ReactNode;
  /** Layers of the panel itself, back to front */
  glass?: ReactNode;
  children: ReactNode;
}) {
  const qc = useQueryClient();
  const summaryId = useId();
  const trackRef = useRef<HTMLDivElement>(null);
  const stillRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const glassRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  /** Full way of the panel in px, the end it goes to, whether it moves and whether a finger is on it */
  const span = useRef(0);
  const goal = useRef<0 | 1>(0);
  const moving = useRef(false);
  const finger = useRef(false);
  /** A tap sent the panel to its goal and it is not there yet */
  const sent = useRef(false);
  /** Marks the panel as moving, until it stands */
  const start = useRef<() => void>(undefined);
  const [open, setOpen] = useState(false);
  const [summaryGlass] = useVariant("summaryGlass");
  const behind = summaryGlass === "behind";
  const has = summary != null;

  /** While the summary is open the list does not scroll: a finger on it moves the panel. It changes only
   *  between two gestures. */
  const hold = useCallback((on: boolean) => {
    trackRef.current?.toggleAttribute("data-held", on);
  }, []);

  /** What a script still does while the panel moves: the bent edge of the glass and the marks for styles */
  const follow = useCallback(() => {
    const track = trackRef.current;
    const panel = panelRef.current;
    const list = scrollRef.current;
    const main = track?.closest("[data-main]");
    if (!track || !panel || !list || !main) return;
    const y = span.current - track.scrollTop;
    const p = span.current ? Math.max(0, Math.min(1, y / span.current)) : 0;
    // The end of the rows, not of the scroll height: a short list is as high as its room
    const last = list.lastElementChild?.getBoundingClientRect().bottom ?? 0;
    const below = last - list.getBoundingClientRect().top;
    main.toggleAttribute("data-pulled", y > 0.5);
    main.toggleAttribute(
      "data-more",
      !(whole && p > 0.05) && below > list.clientHeight - Math.max(0, y) - 6,
    );
    panel.toggleAttribute("data-scrolled", list.scrollTop > 2);
    glassRef.current?.style.setProperty("--pull-y", `${y.toFixed(1)}px`);
    if (y <= 0.5 && !finger.current) hold(false);
    if (onTimeline()) return;
    for (const el of document.querySelectorAll<HTMLElement>("[data-pull]")) {
      el.style.setProperty("--pull", p.toFixed(4));
      el.style.setProperty("--way", p.toFixed(4));
    }
  }, [hold, whole]);

  /** The sizes changed: a standing panel keeps its end, a moving one is measured when it stands */
  const fit = useCallback(() => {
    const track = trackRef.current;
    const panel = panelRef.current;
    const list = scrollRef.current;
    const main = track?.closest<HTMLElement>("[data-main]");
    if (!track || !panel || !list || !main || moving.current) return;
    // The window of an iPhone home-screen app is shorter than its screen: ask the bar where it stands
    const dock = document.querySelector('[data-slot="navdock"]');
    if (dock) {
      const under = main.getBoundingClientRect().bottom - dock.getBoundingClientRect().top;
      // On a large screen the surface ends above the bar (#525)
      main.style.setProperty("--under-dock", `${Math.max(0, Math.round(under))}px`);
    }
    // To the end of the summary, but the handle and its row stay above the bottom bar
    const room = list.offsetHeight;
    const box = boxRef.current;
    const inner = innerRef.current;
    const still = stillRef.current;
    let next = box ? room : 0;
    if (box && inner && still && !whole) {
      const top = panel.offsetTop - span.current - px(getComputedStyle(still).top);
      const above = top - box.offsetTop;
      const long = inner.offsetHeight > above + room;
      box.style.maxHeight = `calc(${above + room}px + var(--under))`;
      box.toggleAttribute("data-long", long);
      next = long ? room : Math.max(0, inner.offsetHeight - above);
    }
    const spanChanged = next !== span.current;
    if (spanChanged) {
      span.current = next;
      track.style.setProperty("--span", `${next}px`);
    }
    const max = track.scrollHeight - track.clientHeight;
    const ready = Math.abs(max - span.current) <= 1 && !entering(panel);
    // Hold the end only while the first layout is still settling, or when the span itself changes.
    // After that a hold, a pull past the end, or a tap must be able to move the panel (#791).
    if (!finger.current && (spanChanged || !track.hasAttribute("data-ready"))) {
      track.scrollTop = goal.current ? 0 : span.current;
    }
    track.toggleAttribute("data-ready", ready);
    follow();
  }, [follow, whole]);

  useLayoutEffect(fit, [fit, has, behind]);

  // The first frames can still change the scroll range: measure again until snap can take over. The frames
  // of the entrance do not count
  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frames = 0;
    let raf = 0;
    const settle = () => {
      fit();
      if (track.hasAttribute("data-ready")) return;
      if (!(panelRef.current && entering(panelRef.current)) && frames++ > 90) return;
      raf = requestAnimationFrame(settle);
    };
    raf = requestAnimationFrame(settle);
    return () => cancelAnimationFrame(raf);
  }, [fit, has, behind]);

  /** The panel goes to an end, or already stands there */
  const turn = useCallback(
    (to: 0 | 1) => {
      if (to === goal.current) return;
      goal.current = to;
      setOpen(to === 1);
      // An opened summary asks for fresh data by itself, there is no pull-to-refresh here
      if (to) void qc.refetchQueries({ type: "active", stale: true });
    },
    [qc],
  );

  useEffect(() => {
    const track = trackRef.current;
    const list = scrollRef.current;
    const main = track?.closest("[data-main]");
    if (!track || !list || !main) return;
    let timer = 0;
    const wait = () => {
      clearTimeout(timer);
      if (moving.current && !finger.current) timer = window.setTimeout(stand, STANDS);
    };
    const stand = () => {
      if (finger.current) return;
      clearTimeout(timer);
      const place = goal.current ? 0 : span.current;
      const stopped = sent.current && Math.abs(track.scrollTop - place) > 1;
      sent.current = false;
      // A sheet that opens on the way stops the scroll of a tap, and the browser leaves the panel there
      if (stopped) track.scrollTo({ top: place, behavior: "instant" });
      moving.current = false;
      main.removeAttribute("data-moving");
      const to = track.scrollTop < span.current / 2 ? 1 : 0;
      turn(to);
      hold(to === 1);
      fit();
    };
    start.current = () => {
      if (!moving.current) {
        moving.current = true;
        main.setAttribute("data-moving", "");
      }
      wait();
    };
    const move = () => {
      start.current?.();
      follow();
    };
    const touch = (e: TouchEvent) => {
      finger.current = e.touches.length > 0;
      if (finger.current) {
        sent.current = false;
        return clearTimeout(timer);
      }
      // The next finger takes the panel, also in the middle of its way
      hold(span.current - track.scrollTop > 0.5);
      wait();
    };
    const touches = ["touchstart", "touchend", "touchcancel"] as const;
    for (const name of touches) track.addEventListener(name, touch, { passive: true });
    track.addEventListener("scroll", move, { passive: true });
    track.addEventListener("scrollend", stand);
    list.addEventListener("scroll", follow, { passive: true });
    const ro = new ResizeObserver(fit);
    const seen = [track, list, innerRef.current, document.querySelector('[data-slot="navdock"]')];
    for (const el of seen) if (el) ro.observe(el);
    // The list has no box of its own size: watch what is inside it
    const mo = new MutationObserver(follow);
    mo.observe(list, { childList: true, subtree: true });
    return () => {
      clearTimeout(timer);
      for (const name of touches) track.removeEventListener(name, touch);
      track.removeEventListener("scroll", move);
      track.removeEventListener("scrollend", stand);
      list.removeEventListener("scroll", follow);
      ro.disconnect();
      mo.disconnect();
    };
  }, [fit, follow, has, behind, hold, turn]);

  const go = (to: 0 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    turn(to);
    const top = to ? 0 : span.current;
    // The panel already moves at the tap, not with the first event of the scroll
    sent.current = Math.abs(track.scrollTop - top) > 1;
    if (sent.current) start.current?.();
    track.scrollTo({ top, behavior: reduced() ? "instant" : "smooth" });
  };

  const summaryNode = has ? (
    <div
      ref={boxRef}
      id={summaryId}
      data-slot="summary-box"
      data-pull=""
      data-open={open ? "" : undefined}
      aria-hidden={!open}
      inert={!open}
    >
      <div ref={innerRef} data-slot="summary-inner">
        {summary}
      </div>
    </div>
  ) : null;

  return (
    <>
      <div ref={trackRef} data-slot="pull-track" data-summary-glass={behind ? "behind" : undefined}>
        <div data-slot="pull-space" />
        <div data-slot="pull-clip" data-screen={screen}>
          <div ref={stillRef} data-slot="pull-still">
            <div data-slot="sky">{head}</div>
            <div data-slot="pull-air" aria-hidden="true">
              {air}
            </div>
            <i data-slot="pull-veil" data-pull="" aria-hidden="true" />
            {behind ? null : summaryNode}
          </div>
        </div>
        {behind && summaryNode ? (
          <div data-slot="pull-summary" data-screen={screen}>
            <div data-slot="pull-still">{summaryNode}</div>
          </div>
        ) : null}
        <div ref={panelRef} data-slot="panel">
          {glass ? (
            <div ref={glassRef} data-slot="panel-glass" aria-hidden="true">
              {glass}
            </div>
          ) : null}
          {has ? (
            <button
              type="button"
              data-slot="summary-grip"
              data-pull=""
              aria-expanded={open}
              aria-controls={summaryId}
              aria-label={open ? names.hide : names.show}
              // A tap, also in the middle of the way, turns the panel to the other end
              onClick={() => go(goal.current ? 0 : 1)}
              onKeyDown={(e) => {
                if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Escape") return;
                e.preventDefault();
                go(e.key === "ArrowDown" ? 1 : 0);
              }}
            >
              <i aria-hidden="true" data-slot="panel-spark" />
              <i aria-hidden="true" data-slot="summary-grip-pill" />
              <span aria-hidden="true" data-slot="summary-grip-label">
                <em>{names.closed}</em>
                <em>{names.open}</em>
              </span>
            </button>
          ) : null}
          {bar}
          <div ref={scrollRef} data-slot="panel-scroll">
            {children}
          </div>
        </div>
      </div>
      <div data-slot="panel-end" aria-hidden="true" />
    </>
  );
}
