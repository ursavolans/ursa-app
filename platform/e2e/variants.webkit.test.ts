// Variant 2: on-device toggles for disputed design variants in Settings and task notes.
// WebKit, iPhone 390×844.
import { afterAll, beforeAll, expect, test } from "bun:test";
import { type Page } from "playwright";
import { copy } from "./support/copy";
import { redChannel } from "./support/pixels";
import { pulledBy, tapHandle, waitPanel } from "./support/pulldown";
import { type AppSession, openApp, E2E_URL, openSettings } from "./support/session";

let session: AppSession;
let page: Page;
let errors: string[];

beforeAll(async () => {
  session = await openApp({ hasTouch: true, waitForSelector: '[data-slot="parts"]' });
  page = session.page;
  errors = session.errors;
}, 60_000);

afterAll(async () => {
  await page?.evaluate(() => {
    localStorage.removeItem("lifeapp.v.taskNotes");
    localStorage.removeItem("lifeapp.v.summaryGlass");
  });
  await session?.close();
});

const wrap = () =>
  page.locator('[data-slot="twrap"]').filter({ hasText: copy.seed.tasks.waterSeedlings });

async function pickNotes(label: string) {
  await openSettings(page);
  await page.getByRole("button", { name: copy.settings.taskNotes }).click();
  const group = page.getByRole("radiogroup", { name: copy.variants.taskNotes.group });
  await group.getByRole("radio", { name: label }).click();
  expect(await group.getByRole("radio", { name: label }).getAttribute("aria-checked")).toBe("true");
  await page.getByRole("button", { name: copy.common.done, exact: true }).click();
  await page.goto(E2E_URL + "/");
  // Today arrives populated from SSR: wait for hydration so taps are live (#785).
  await page.waitForLoadState("networkidle");
  await page.locator('[data-slot="parts"]').waitFor();
}

test("by default the note is folded behind its button", async () => {
  expect(await wrap().getAttribute("data-note-mode")).toBe("icon");
  expect(await wrap().locator('[data-slot="tnote-btn"]').count()).toBe(1);
  expect(await wrap().locator('[data-slot="tnote-fold"][data-open]').count()).toBe(0);
}, 30_000);

test("two lines: the note stands under the caption without a button; the choice persists", async () => {
  await pickNotes(copy.variants.taskNotes.show);
  await page.waitForFunction(() =>
    document.querySelector('[data-slot="twrap"][data-note-mode="show"] [data-slot="tnote"]'),
  );
  expect(await wrap().locator('[data-slot="tnote-btn"]').count()).toBe(0);
  const text = wrap().locator('[data-slot="tbody"] [data-slot="tnote"]');
  expect(await text.count()).toBe(1);
  // A tap unfolds the rest of the note and does not open the task
  expect(await text.getAttribute("data-short")).toBe("");
  await text.click();
  await wrap().locator('[data-slot="tnote"]:not([data-short])').waitFor();
  expect(await page.locator('[role="dialog"]').count()).toBe(0);

  await page.reload();
  await page.waitForLoadState("networkidle");
  await page.locator('[data-slot="parts"]').waitFor();
  await page.waitForFunction(() => document.querySelector('[data-note-mode="show"]'));
}, 30_000);

test("Note / Hide in the caption unfolds the note in the row (#510)", async () => {
  await pickNotes(copy.variants.taskNotes.icon);
  const btn = wrap().getByRole("button", { name: copy.variants.taskNotes.showNote });
  await btn.waitFor();
  // Marker sits in the caption line, not in the right-hand column
  expect(await wrap().locator('[data-slot="meta"] [data-slot="tnote-btn"]').count()).toBe(1);
  const ring = wrap().locator('[data-slot="ring"]');
  const ringTop = (await ring.boundingBox())!.y;
  await btn.click();
  const fold = wrap().locator('[data-slot="tnote-fold"][data-open]');
  await fold.waitFor();
  await page.waitForTimeout(500);
  const body = fold.locator('[data-slot="tnote"]');
  expect(await body.textContent()).toContain(copy.seed.tasks.waterSeedlingsNoteSnippet);
  expect((await body.boundingBox())!.height).toBeGreaterThan(0);
  // The ring keeps its place (#513); a line on the left; the task sheet did not open
  expect(Math.abs((await ring.boundingBox())!.y - ringTop)).toBeLessThan(1);
  expect(await body.evaluate((el) => getComputedStyle(el).borderLeftWidth)).toBe("2px");
  expect(await page.locator('[role="dialog"]').count()).toBe(0);
  await wrap().getByRole("button", { name: copy.variants.taskNotes.hideNote }).click();
  await fold.waitFor({ state: "detached" });
  expect(errors).toEqual([]);
}, 40_000);

async function toggleSummaryBehindGlass(on: boolean) {
  await openSettings(page);
  const sw = page.getByRole("switch", { name: copy.settings.summaryBehindGlass });
  const checked = (await sw.getAttribute("aria-checked")) === "true";
  if (checked !== on) await sw.click();
  expect(await sw.getAttribute("aria-checked")).toBe(String(on));
  await page.getByRole("button", { name: copy.common.done, exact: true }).click();
  await page.goto(E2E_URL + "/");
  await page.waitForLoadState("networkidle");
  await page.locator('[data-slot="parts"]').waitFor();
}

test("Summary behind glass: stays visible behind the closed frosted panel, shines through, and persists (#787)", async () => {
  const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  const measurePhotoThroughGlass = async () => {
    const clip = await page.locator('[data-slot="sum-photo"]').evaluate((el) => {
      const r = el.getBoundingClientRect();
      return {
        x: Math.round(r.x + 12),
        y: Math.round(r.y + 12),
        width: Math.max(16, Math.round(r.width - 24)),
        height: Math.max(16, Math.round(r.height - 24)),
      };
    });
    const base = mean(await redChannel(page, clip));
    const style = await page.addStyleTag({
      content:
        '[data-slot="sum-photo"]{background:#ff2020!important;outline-color:#ff2020!important}',
    });
    await page.waitForTimeout(80);
    const lit = mean(await redChannel(page, clip));
    await style.evaluate((el) => el.parentNode?.removeChild(el));
    return lit - base;
  };

  // Default: the summary already stands behind the closed panel and shines through the glass
  await waitPanel(page, false);
  expect(await pulledBy(page)).toBe(0);
  const track = page.locator('[data-slot="pull-track"][data-summary-glass="behind"]');
  await track.waitFor();
  const box = page.locator('[data-slot="pull-summary"] [data-slot="summary-box"]');
  const style = await box.evaluate((el) => ({
    visibility: getComputedStyle(el).visibility,
    opacity: Number(getComputedStyle(el).opacity),
    ariaHidden: el.getAttribute("aria-hidden"),
    inert: el.hasAttribute("inert"),
  }));
  expect(style).toEqual({ visibility: "visible", opacity: 1, ariaHidden: "true", inert: true });

  const deltaBehind = await measurePhotoThroughGlass();
  expect(deltaBehind).toBeGreaterThan(8);

  // Opening and closing still snaps cleanly and reveals the interactive summary
  await tapHandle(page, copy.summary.showButton);
  await waitPanel(page, true);
  expect(await box.getAttribute("aria-hidden")).toBe("false");
  expect(await box.evaluate((el) => Number(getComputedStyle(el).opacity))).toBe(1);
  await tapHandle(page, copy.summary.hideButton);
  await waitPanel(page, false);

  // Choice persists across reload
  await page.reload();
  await page.waitForLoadState("networkidle");
  await page.locator('[data-slot="pull-track"][data-summary-glass="behind"]').waitFor();

  // Negative control: fade-in mode clips and hides the summary behind the closed panel
  await toggleSummaryBehindGlass(false);
  await waitPanel(page, false);
  expect(
    await page.locator('[data-slot="pull-track"]').getAttribute("data-summary-glass"),
  ).toBeNull();
  const deltaFade = await measurePhotoThroughGlass();
  expect(Math.abs(deltaFade)).toBeLessThan(3);

  // Turn back on so subsequent tests see the default
  await toggleSummaryBehindGlass(true);
  expect(errors).toEqual([]);
}, 60_000);
