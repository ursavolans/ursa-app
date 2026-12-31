// Summary panel of Today, Projects and Spheres: a screen opens with the panel standing still (#791).
import { afterAll, beforeAll, expect, test } from "bun:test";
import { type Page } from "playwright";
import { waitPanel } from "./support/pulldown";
import { type AppSession, openApp } from "./support/session";

let session: AppSession;
let page: Page;

beforeAll(async () => {
  session = await openApp();
  page = session.page;
}, 60_000);

afterAll(async () => {
  await session?.close();
});

test("opening Today, Projects and Spheres keeps the closed panel at its end", async () => {
  for (const name of ["Projects", "Spheres", "Today"] as const) {
    await page.getByRole("link", { name }).click();
    await page.locator(`[data-main="${name.toLowerCase()}"]`).waitFor();
    const samples = await page.evaluate(async () => {
      const out: { scrollTop: number; span: number; max: number }[] = [];
      const start = performance.now();
      while (performance.now() - start < 600) {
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
    expect(samples.length).toBeGreaterThan(4);
    for (const s of samples) {
      expect(s.span).toBeGreaterThan(0);
      // Snap must not pull the closed panel to a temporary longer end.
      // One pixel is the same rounding the track already treats as settled.
      expect(Math.abs(s.scrollTop - s.span)).toBeLessThanOrEqual(1);
    }
    // The entrance of a screen makes the way up to 4 px longer for a moment, and on a slow machine it
    // outlasts the samples: compare the two only when the panel says that it is settled (#815)
    const track = page.locator("[data-main] [data-slot='pull-track'][data-ready]");
    await track.waitFor();
    const rest = await track.evaluate((el) => ({
      span: parseFloat(getComputedStyle(el).getPropertyValue("--span")) || 0,
      max: el.scrollHeight - el.clientHeight,
    }));
    expect(rest.span).toBeGreaterThan(0);
    expect(Math.abs(rest.max - rest.span)).toBeLessThanOrEqual(1);
  }
}, 30_000);
