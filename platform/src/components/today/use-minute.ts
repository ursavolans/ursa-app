// The clock of Today: "Now" of Timeline and the current part of the day.
import { useEffect, useState } from "react";

/** The time of day, moving on every minute while the day is today. */
export function useMinute(live: boolean): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!live) return;
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 60_000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [live]);
  return now;
}
