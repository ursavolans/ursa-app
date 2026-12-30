// Shared helpers for the summary panel of Today, Projects and Spheres (components/shell/pulldown.tsx).
import type { Page } from "playwright";

/** The panel stands at one of its ends: over the list (closed) or below the summary (open). */
export async function waitPanel(page: Page, open: boolean): Promise<void> {
  await page.waitForFunction((open) => {
    const main = document.querySelector("[data-main]");
    const grip = main?.querySelector('[data-slot="summary-grip"]');
    const panel = main?.querySelector<HTMLElement>('[data-slot="panel"]');
    const track = main?.querySelector<HTMLElement>('[data-slot="pull-track"]');
    if (!panel || !track) return false;
    const max = track.scrollHeight - track.clientHeight;
    const atEnd = open ? track.scrollTop <= 1 : Math.abs(max - track.scrollTop) <= 1;
    return (
      !main!.hasAttribute("data-moving") &&
      grip?.getAttribute("aria-expanded") === String(open) &&
      main!.hasAttribute("data-pulled") === open &&
      atEnd
    );
  }, open);
}

/** Taps the handle of the panel, by its name where the test knows it. The panel lies in a scroll area, and
 *  Playwright scrolls to an element that still moves with the entrance of its screen before it tries again:
 *  that opens the summary, and the tap then closes it. A finger never scrolls to what it touches (#748). */
export const tapHandle = (page: Page, name?: string): Promise<void> =>
  (name ? page.getByRole("button", { name }) : page.locator('[data-slot="summary-grip"]')).click({
    scroll: "none",
  });

/** How far the panel has moved down from its closed place, in pixels. */
export const pulledBy = (page: Page): Promise<number> =>
  page
    .locator('[data-slot="pull-track"]')
    .evaluate((el) => el.scrollHeight - el.clientHeight - el.scrollTop);

/** Holds the panel at a part of its way, 0 closed and 1 open, as under a finger that stands still.
 *  Playwright cannot pull a native scroll area with a finger. `letGo` gives it back to the browser. */
export async function holdPanel(page: Page, part: number): Promise<void> {
  await page.locator('[data-slot="pull-track"]').evaluate((el, part) => {
    (el as HTMLElement).style.scrollSnapType = "none";
    el.scrollTop = (el.scrollHeight - el.clientHeight) * (1 - part);
  }, part);
  await page.waitForTimeout(150);
}
export const letGo = (page: Page): Promise<void> =>
  page.locator('[data-slot="pull-track"]').evaluate((el) => {
    (el as HTMLElement).style.scrollSnapType = "";
  });

/** Closes the panel if it is open. */
export async function closePanel(page: Page): Promise<void> {
  const grip = page.locator('[data-slot="summary-grip"]');
  if ((await grip.getAttribute("aria-expanded")) === "true") await tapHandle(page);
  await waitPanel(page, false);
}
