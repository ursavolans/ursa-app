// An entry of the page of a project brought into view and lit for a moment, so that the eye finds it
// (docs/design-spec.md, 2.4). With Reduce Motion it is only brought into view.

/** A new task is found under the sheet that closes, an entry of the history at once */
export const LIT_NEW = 2100;
export const LIT_JUMP = 1150;

export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Space left above an entry that is taller than the surface */
const ABOVE = 16;

export function showEntry(scroller: HTMLElement, entry: HTMLElement, ms: number) {
  const box = entry.getBoundingClientRect();
  const free = (scroller.clientHeight - box.height) / 2;
  scroller.scrollTop += box.top - scroller.getBoundingClientRect().top - Math.max(ABOVE, free);
  if (calm()) return;
  const borderRadius = "var(--r-xs)";
  const light = (backgroundColor: string) => ({ backgroundColor, borderRadius });
  entry.animate([light("var(--ls-lit)"), light("transparent")], ms);
}
