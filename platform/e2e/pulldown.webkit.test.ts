// Summary panel of Today, Projects and Spheres: a screen opens with the panel standing still (#791).
import { afterAll, beforeAll, expect, test } from "bun:test";
import { type Page } from "playwright";
import { waitPanel } from "./support/pulldown";
import { type AppSession, openApp } from "./support/session";

const SCREENS = ["Projects", "Spheres", "Today"] as const;

let session: AppSession;
let page: Page;

beforeAll(async () => {
  session = await openApp();
  page = session.page;
}, 60_000);

afterAll(async () => {
  await session?.close();
});

/** Opens a screen from the bottom bar and records where its panel stands until snap takes over. */
async function openScreen(name: (typeof SCREENS)[number]) {
  await page.getByRole("link", { name }).click();
  await page.locator(`[data-main="${name.toLowerCase()}"]`).waitFor();
  const samples = await page.evaluate(async () => {
    const out: { scrollTop: number; span: number; max: number }[] = [];
    const start = performance.now();
    while (performance.now() - start < 1200) {
      const track = document.querySelector<HTMLElement>("[data-main] [data-slot='pull-track']");
      if (track) {
        out.push({
          scrollTop: track.scrollTop,
          span: parseFloat(getComputedStyle(track).getPropertyValue("--span")) || 0,
          max: track.scrollHeight - track.clientHeight,
        });
        if (track.hasAttribute("data-ready") && out.length > 4) break;
      }
      await new Promise((r) => setTimeout(r, 16));
    }
    return out;
  });
  await waitPanel(page, false);
  // On a slow machine the entrance outlasts the samples: the last one is taken when the panel is settled
  const track = page.locator("[data-main] [data-slot='pull-track'][data-ready]");
  await track.waitFor();
  samples.push(
    await track.evaluate((el) => ({
      scrollTop: el.scrollTop,
      span: parseFloat(getComputedStyle(el).getPropertyValue("--span")) || 0,
      max: el.scrollHeight - el.clientHeight,
    })),
  );
  return samples;
}

/** The closed panel stood at its end in every sample; a failure names the screen and shows the samples. */
function expectStill(name: string, samples: Awaited<ReturnType<typeof openScreen>>) {
  expect(samples.length).toBeGreaterThan(4);
  // Snap must not pull the closed panel to a temporary longer end.
  // One pixel is the same rounding the track already treats as settled.
  const still = samples.every((s) => s.span > 0 && Math.abs(s.scrollTop - s.span) <= 1);
  expect({ name, off: still ? [] : samples }).toEqual({ name, off: [] });
  const last = samples.at(-1)!;
  expect(Math.abs(last.max - last.span)).toBeLessThanOrEqual(1);
}

test("opening Today, Projects and Spheres keeps the closed panel at its end", async () => {
  for (const name of SCREENS) expectStill(name, await openScreen(name));
}, 30_000);

test("an entrance that starts late does not move the closed panel (#829)", async () => {
  // As with a slow frame: the first measurement comes before the shift of the entrance
  await page.addStyleTag({
    content:
      '[data-slot="view"][data-enter] [data-slot="panel"] { animation-delay: 60ms !important }',
  });
  for (const name of SCREENS) expectStill(name, await openScreen(name));
}, 30_000);
