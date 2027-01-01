// Finished tasks in one line of a large screen, "✓ 3 done": it opens in place, and a finished task is
// returned by its check (docs/design-spec.md, 2.4). Look: styles/large-screen.css.
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Icon } from "~/components/icons/icon";

export function DoneFold({
  count,
  time,
  startOpen = false,
  children,
}: {
  count: number;
  /** What they took, "1h 5m" */
  time?: string;
  startOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(startOpen);
  const rows = useRef<HTMLDivElement>(null);
  const tapped = useRef(false);

  // Rows opened by a tap at the end of the surface would lie below its edge
  useEffect(() => {
    const el = rows.current;
    const scroller = el?.closest<HTMLElement>(
      '[data-slot="sec-scroll"], [data-slot="panel-scroll"]',
    );
    if (!tapped.current || !el || !scroller) return;
    tapped.current = false;
    const head = el.previousElementSibling as HTMLElement;
    const { top, bottom } = scroller.getBoundingClientRect();
    const below = el.getBoundingClientRect().bottom + BELOW - bottom;
    const room = head.getBoundingClientRect().top - top;
    if (below <= 0) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    scroller.scrollBy({ top: Math.min(below, room), behavior: still ? "instant" : "smooth" });
  }, [open]);

  return (
    <div data-slot="done-fold">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          tapped.current = !open;
          setOpen(!open);
        }}
      >
        <span>✓ {count} done</span>
        {time ? <small>{time}</small> : null}
        <Icon name="chevronDown" size={12} stroke={1.6} />
      </button>
      {open ? (
        <div ref={rows} data-slot="done-rows" data-list="">
          {children}
        </div>
      ) : null}
    </div>
  );
}

/** The last rows of a surface fade: they end this much above its edge */
const BELOW = 32;
