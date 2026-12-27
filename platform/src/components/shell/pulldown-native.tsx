// Trial (#740), Spheres only: the panel of `pulldown.tsx` as a native scroll area. The track covers the
// screen and has two snap points: scrolled to its end the panel stands closed, at its start the summary is
// open. The browser itself moves the panel, throws it and brings it back past an end.
// What lies behind the panel is inside the track as well: `pull-clip` goes with the panel and ends at its
// edge, `pull-still` sticks to the screen, so nothing has to follow the panel by a script. What fades does
// it by a scroll timeline. Look and geometry: styles/pulldown-native.css.
import { useQueryClient } from "@tanstack/react-query";
import {
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Without the event `scrollend`: so long without a scroll, in ms, and the panel stands */
const STANDS = 140;
const END = typeof window !== "undefined" && "onscrollend" in window;

export function PulldownNative({
  screen,
  summary,
  names,
  glass,
  air,
  children,
}: {
  screen: "spheres";
  summary: ReactNode;
  names: { closed: ReactNode; open: ReactNode; show: string; hide: string };
  glass?: ReactNode;
  /** Gets the place for what lies in front of the landscape and ends at the edge of the panel */
  air?: Ref<HTMLDivElement>;
  children: ReactNode;
}) {
  const qc = useQueryClient();
  const summaryId = useId();
  const trackRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const glassRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const span = useRef(0);
  const goal = useRef<0 | 1>(0);
  const moving = useRef(false);
  const [open, setOpen] = useState(false);
  const has = summary != null;

  /** What a script still does while the panel moves: the bent edge of the glass and the marks for styles */
  const follow = useCallback(() => {
    const track = trackRef.current;
    const panel = panelRef.current;
    const list = scrollRef.current;
    const main = track?.closest("[data-main]");
    if (!track || !panel || !list || !main) return;
    const y = span.current - track.scrollTop;
    const p = span.current ? Math.max(0, Math.min(1, y / span.current)) : 0;
    const below =
      list.scrollHeight - list.scrollTop - parseFloat(getComputedStyle(list).paddingBottom);
    main.toggleAttribute("data-pulled", y > 0.5);
    main.toggleAttribute("data-more", p < 0.05 && below > list.clientHeight - 6);
    panel.toggleAttribute("data-scrolled", list.scrollTop > 2);
    glassRef.current?.style.setProperty("--pull-y", `${y.toFixed(1)}px`);
    if (CSS.supports("animation-timeline: scroll()")) return;
    for (const el of main.querySelectorAll<HTMLElement>("[data-pull]")) {
      el.style.setProperty("--pull", p.toFixed(4));
      el.style.setProperty("--way", p.toFixed(4));
    }
  }, []);

  /** The sizes changed: the panel keeps the end where it stands */
  const fit = useCallback(() => {
    const track = trackRef.current;
    const list = scrollRef.current;
    const main = track?.closest<HTMLElement>("[data-main]");
    if (!track || !list || !main) return;
    const dock = document.querySelector('[data-slot="navdock"]');
    if (dock) {
      const under = main.getBoundingClientRect().bottom - dock.getBoundingClientRect().top;
      main.style.setProperty("--under-dock", `${Math.round(under)}px`);
    }
    const next = has ? list.offsetHeight : 0;
    if (next !== span.current) {
      span.current = next;
      track.style.setProperty("--span", `${next}px`);
      track.scrollTop = goal.current ? 0 : next;
    }
    follow();
  }, [follow, has]);

  useLayoutEffect(fit, [fit]);

  useEffect(() => {
    const track = trackRef.current;
    const list = scrollRef.current;
    const main = track?.closest("[data-main]");
    if (!track || !list || !main) return;
    let timer = 0;
    const stand = () => {
      clearTimeout(timer);
      moving.current = false;
      main.removeAttribute("data-moving");
      const to = track.scrollTop < span.current / 2 ? 1 : 0;
      if (to && !goal.current) void qc.refetchQueries({ type: "active", stale: true });
      goal.current = to;
      setOpen(to === 1);
      follow();
    };
    const move = () => {
      if (!moving.current) {
        moving.current = true;
        main.setAttribute("data-moving", "");
      }
      follow();
      if (!END) {
        clearTimeout(timer);
        timer = window.setTimeout(stand, STANDS);
      }
    };
    track.addEventListener("scroll", move, { passive: true });
    track.addEventListener("scrollend", stand);
    list.addEventListener("scroll", follow, { passive: true });
    const ro = new ResizeObserver(fit);
    for (const el of [track, list, document.querySelector('[data-slot="navdock"]')])
      if (el) ro.observe(el);
    const mo = new MutationObserver(follow);
    mo.observe(list, { childList: true, subtree: true });
    return () => {
      clearTimeout(timer);
      track.removeEventListener("scroll", move);
      track.removeEventListener("scrollend", stand);
      list.removeEventListener("scroll", follow);
      ro.disconnect();
      mo.disconnect();
    };
  }, [fit, follow, qc]);

  const go = (to: 0 | 1) =>
    trackRef.current?.scrollTo({
      top: to ? 0 : span.current,
      behavior: reduced() ? "instant" : "smooth",
    });

  return (
    <>
      <div ref={trackRef} data-slot="pull-track">
        <div data-slot="pull-space" />
        <div data-slot="pull-clip" data-screen={screen}>
          <div data-slot="pull-still">
            <div ref={air} data-slot="pull-air" aria-hidden="true" />
            <i data-slot="pull-veil" data-pull="" aria-hidden="true" />
            {has ? (
              <div
                id={summaryId}
                data-slot="summary-box"
                data-pull=""
                data-open={open ? "" : undefined}
                aria-hidden={!open}
                inert={!open}
              >
                <div data-slot="summary-inner">{summary}</div>
              </div>
            ) : null}
          </div>
        </div>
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
          <div ref={scrollRef} data-slot="panel-scroll">
            {children}
          </div>
        </div>
      </div>
      <div data-slot="panel-end" aria-hidden="true" />
    </>
  );
}
