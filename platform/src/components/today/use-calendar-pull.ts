// Swipe between Today and the calendar (#817): to the right on Today the calendar comes in under the finger,
// to the left in the calendar Today comes back. Both screens are one strip: they move together and can be
// caught on the way. What a swipe decides and how it goes on: lib/glide.ts, as for the sheets.
// A strip that scrolls sideways keeps its own swipe, vertical scrolling is left to the browser
// (touch-action in styles/calendar.css). A large screen changes in place and has no swipe.
import { type RefCallback, useCallback, useLayoutEffect, useState } from "react";
import { flushSync } from "react-dom";
import { isLargeScreen } from "~/components/shell/use-large-screen";
import { type Finger, SLOP, clamp, fingerSpeed, glide, glideFrames, turnsOver } from "~/lib/glide";
import type { CalendarPhase } from "./calendar";

/** The screens move from here on, in px: by then a held row has let the finger go (use-hold-drag.ts) */
const START = 10;

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const at = (x: number) => `translate3d(${x.toFixed(2)}px, 0, 0)`;

/** Something between the finger and the screen scrolls sideways by itself */
function scrollsSideways(target: EventTarget | null, screen: HTMLElement) {
  for (let el = target instanceof Element ? target : null; el && el !== screen;) {
    if (el.scrollWidth > el.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(el).overflowX))
      return true;
    el = el.parentElement;
  }
  return false;
}

type Touching = {
  id: number;
  x: number;
  y: number;
  /** The finger went sideways and not up or down */
  sideways: boolean;
  /** Place of the screens when the finger took them; null while it did not */
  from: number | null;
  finger: Finger;
};

function calendarPull(setPhase: (phase: CalendarPhase) => void) {
  let today: HTMLElement | null = null;
  let calendar: HTMLElement | null = null;
  let phase: CalendarPhase = "closed";
  /** Way of the screens in px: 0 is Today, the width of the window is the calendar */
  let place = 0;
  /** Where the screens belong while no finger decides otherwise */
  let opened = false;
  let touching: Touching | null = null;
  let run: { moves: Animation[]; stop: () => void } | null = null;

  const width = () => window.innerWidth;
  const put = (x: number) => {
    place = x;
    if (today) today.style.transform = at(x);
    if (calendar) calendar.style.transform = at(x - width());
  };

  const go = (speed: number) => {
    const from = place;
    const to = opened ? width() : 0;
    const g = glide(from, to, speed, { once: true });
    put(to);
    const stand = () => setPhase(opened ? "open" : "closed");
    if (!g.ms || calm()) return stand();
    const w = width();
    const moves = [
      today?.animate(
        glideFrames(g, (x) => ({ transform: at(x) })),
        g.ms,
      ),
      calendar?.animate(
        glideFrames(g, (x) => ({ transform: at(x - w) })),
        g.ms,
      ),
    ].filter((m) => m !== undefined);
    const now: typeof run = {
      moves,
      stop: () => put(g.at(Number(moves[0]?.currentTime ?? 0))),
    };
    run = now;
    moves[0]!.onfinish = () => {
      if (run !== now) return;
      run = null;
      stand();
    };
  };
  /** Stops the screens where they are seen */
  const halt = () => {
    const was = run;
    run = null;
    was?.stop();
    for (const m of was?.moves ?? []) m.cancel();
  };

  const start = (e: TouchEvent, screen: HTMLElement) => {
    if (touching?.from != null) return;
    touching = null;
    if (e.touches.length !== 1 || isLargeScreen()) return;
    const caught = phase === "pull";
    if (!caught && phase !== (screen === calendar ? "open" : "closed")) return;
    if (!caught && scrollsSideways(e.target, screen)) return;
    const t = e.touches[0]!;
    const finger = fingerSpeed();
    finger.move(t.clientX, e.timeStamp);
    if (caught) halt();
    const from = caught ? place : null;
    touching = { id: t.identifier, x: t.clientX, y: t.clientY, sideways: caught, from, finger };
  };

  const move = (e: TouchEvent) => {
    const g = touching;
    const t = g && [...e.touches].find((one) => one.identifier === g.id);
    if (!g || !t) return;
    g.finger.move(t.clientX, e.timeStamp);
    if (g.from === null) {
      const dx = t.clientX - g.x;
      const dy = t.clientY - g.y;
      if (!g.sideways) {
        if (Math.abs(dx) < SLOP && Math.abs(dy) < SLOP) return;
        g.sideways = Math.abs(dx) > Math.abs(dy) && dx > 0 !== opened;
      }
      // Another gesture has the finger: scrolling, a row that is moved, pull to refresh
      if (!g.sideways || e.touches.length !== 1 || e.defaultPrevented || !e.cancelable) {
        touching = null;
        return;
      }
      if (Math.abs(dx) < START) return void e.preventDefault();
      // The calendar may still be on its way after a tap on the date
      g.from = calendar ? calendar.getBoundingClientRect().left + width() : 0;
      g.x = t.clientX;
      // In the same moment, so that no gap opens before the calendar is there
      flushSync(() => setPhase("pull"));
    }
    put(clamp(g.from + t.clientX - g.x, 0, width()));
    e.preventDefault();
  };

  const end = (e: TouchEvent) => {
    const g = touching;
    if (!g || [...e.touches].some((one) => one.identifier === g.id)) return;
    touching = null;
    if (g.from === null) return;
    // No tap on what lies under the finger
    if (e.cancelable) e.preventDefault();
    // Taken over by the system, the swipe did not happen
    const speed = e.type === "touchcancel" ? 0 : g.finger.at(e.timeStamp);
    const way = opened ? -1 : 1;
    if (e.type !== "touchcancel" && turnsOver((place - g.from) * way, speed * way))
      opened = !opened;
    go(speed);
  };

  const listen = (screen: HTMLElement) => {
    const onStart = (e: TouchEvent) => start(e, screen);
    screen.addEventListener("touchstart", onStart, { passive: true });
    screen.addEventListener("touchmove", move, { passive: false });
    screen.addEventListener("touchend", end);
    screen.addEventListener("touchcancel", end);
    return () => {
      screen.removeEventListener("touchstart", onStart);
      screen.removeEventListener("touchmove", move);
      screen.removeEventListener("touchend", end);
      screen.removeEventListener("touchcancel", end);
    };
  };

  return {
    today: (el: HTMLElement) => {
      today = el;
      const off = listen(el);
      return () => {
        off();
        halt();
        touching = null;
        today = null;
      };
    },
    calendar: (el: HTMLElement) => {
      calendar = el;
      const off = listen(el);
      return () => {
        off();
        calendar = null;
      };
    },
    /** Outside a swipe the places of the screens belong to the styles */
    follow: (now: CalendarPhase) => {
      phase = now;
      if (now === "pull") return;
      halt();
      touching = null;
      opened = now === "enter" || now === "open";
      for (const el of [today, calendar]) el?.style.removeProperty("transform");
    },
  };
}

/** Refs of the two screens; the phase "pull" lasts from the first move until they stand again. */
export function useCalendarPull(
  phase: CalendarPhase,
  setPhase: (phase: CalendarPhase) => void,
): { todayRef: RefCallback<HTMLElement>; calendarRef: RefCallback<HTMLElement> } {
  const [pull] = useState(() => calendarPull(setPhase));
  useLayoutEffect(() => pull.follow(phase), [pull, phase]);
  const todayRef = useCallback(
    (el: HTMLElement | null) => (el ? pull.today(el) : undefined),
    [pull],
  );
  const calendarRef = useCallback(
    (el: HTMLElement | null) => (el ? pull.calendar(el) : undefined),
    [pull],
  );
  return { todayRef, calendarRef };
}
