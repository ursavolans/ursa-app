// "+ Idea" on a screen opens Quick add, which lives in the bottom bar (#706): the screen only
// announces the tap, the bar listens.
const EVENT = "ursa:quick-add";

export function openQuickAdd() {
  window.dispatchEvent(new Event(EVENT));
}

export function onOpenQuickAdd(run: () => void): () => void {
  window.addEventListener(EVENT, run);
  return () => window.removeEventListener(EVENT, run);
}
