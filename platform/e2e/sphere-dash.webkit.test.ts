// Spheres head and Compact Stars in Celestial Atlas, on real weekly data.
// WebKit, iPhone 390×844.
import { afterAll, beforeAll, expect, test } from "bun:test";
import { type Browser, type Page, webkit } from "playwright";
import { copy } from "./support/copy";
import { tapHandle, waitPanel } from "./support/pulldown";
import { signIn, pickTheme } from "./support/session";

const BASE = process.env.E2E_URL ?? "http://127.0.0.1:3000";

let browser: Browser;
let page: Page;
const errors: string[] = [];

beforeAll(async () => {
  browser = await webkit.launch();
  page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  page.on("pageerror", (e) => errors.push(e.message));
  await signIn(page);
  await pickTheme(page, copy.settings.themeAtlas);
  await page.goto(BASE + "/spheres");
  await page.waitForLoadState("networkidle");
}, 60_000);

afterAll(async () => {
  try {
    await pickTheme(page, copy.settings.themeFrosted);
  } finally {
    await browser?.close();
  }
});

const dash = () => page.locator('[data-slot="compact-stars"]');
const period = () => page.getByRole("group", { name: copy.spheres.dash.periodGroup });
const waitSettled = () => page.locator('[data-slot="compact-stars"][data-settled]').waitFor();

/** Tap a star centre with real touch after geometry settles (adjacent 44 px targets overlap when quiet). */
async function tapStar(index: number) {
  await waitSettled();
  const box = (await dash().locator(".pearl-point").nth(index).boundingBox())!;
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
}

async function openStars() {
  const show = page.getByRole("button", { name: copy.spheres.dash.showStars });
  if (await show.count()) {
    await tapHandle(page, copy.spheres.dash.showStars);
    await waitPanel(page, true);
  }
  await dash().waitFor();
  await waitSettled();
}

test("the period sits beside the title; tapping the range switches week and month", async () => {
  const title = (await page.locator('[data-main="spheres"] h1').boundingBox())!;
  const box = (await period().boundingBox())!;
  expect(box.x).toBeGreaterThan(title.x);
  expect(Math.abs(box.y + box.height / 2 - title.y - title.height / 2)).toBeLessThan(6);
  await page.locator('[data-slot="sphere-hairline"]').waitFor();
  expect(
    await period().getByRole("button", { name: copy.spheres.dash.nextWeek }).isDisabled(),
  ).toBe(true);
  await period().getByRole("button", { name: copy.spheres.dash.showMonthPattern }).click();
  await period().getByRole("button", { name: copy.spheres.dash.previousMonth }).waitFor();
  await period().getByRole("button", { name: copy.spheres.dash.showWeekPattern }).click();
  await period().getByRole("button", { name: copy.spheres.dash.previousWeek }).waitFor();
}, 30_000);

test("the handle opens Compact Stars and keeps the list in view", async () => {
  await openStars();
  const grip = (await page.locator('[data-slot="summary-grip"]').boundingBox())!;
  expect(grip.y).toBeCloseTo(330, 0);
  expect(await page.locator("[data-sphere-card]").count()).toBeGreaterThan(0);
  expect(
    await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight),
  ).toBeLessThanOrEqual(0);
  expect(await dash().locator(".pearl-point").count()).toBeGreaterThan(0);
  expect(await page.locator('[data-slot="stars"]').count()).toBe(0);
}, 30_000);

test("the summary opens expanded with no sphere; a tap on a star shows its detail", async () => {
  await openStars();
  expect(await dash().getAttribute("data-wide")).toBe("true");
  expect(await dash().locator('.pearl-point[aria-pressed="true"]').count()).toBe(0);
  await tapStar(1);
  await page.locator('[data-slot="compact-stars"]:not([data-wide])').waitFor();
  await waitSettled();
  const detail = dash().locator(".pearl-detail");
  expect(await detail.locator(".pearl-metric").textContent()).toMatch(/\d+\s*\/\s*\d+/);
  expect(await detail.locator(".pearl-week span").count()).toBe(7);
  expect(await dash().locator('.pearl-point[aria-pressed="true"]').count()).toBe(1);
  expect(await dash().locator(".pearl-point").nth(1).getAttribute("aria-pressed")).toBe("true");
}, 30_000);

test("the way back to the stars fades the details as they were and keeps the keyboard focus", async () => {
  await waitSettled();
  if (await page.locator('[data-slot="compact-stars"][data-wide]').count()) {
    await tapStar(1);
    await page.locator('[data-slot="compact-stars"]:not([data-wide])').waitFor();
    await waitSettled();
  }
  const title = await dash().locator(".pearl-detail h2").textContent();
  const fading = await dash()
    .locator(".pearl-toggle")
    .evaluate((el) => {
      (el as HTMLButtonElement).focus();
      (el as HTMLButtonElement).click();
      // Read at once: the fade takes 0.12 s, and one slow frame on CI outlasts it
      return document.querySelector(".pearl-ghost h2")?.textContent;
    });
  expect(title).toBeTruthy();
  expect(fading).toBe(title!);
  await page.locator('[data-slot="compact-stars"][data-wide]').waitFor();
  await page.waitForFunction(
    () => document.activeElement === document.querySelectorAll(".pearl-label")[1],
  );
  await page.locator(".pearl-ghost").waitFor({ state: "detached" });
  await waitSettled();
}, 30_000);

test("a split pointer click across a star and the field still selects the star", async () => {
  await waitSettled();
  const starBox = (await dash().locator(".pearl-point").nth(2).boundingBox())!;
  const fieldBox = (await dash().locator(".pearl-field").boundingBox())!;
  const starX = starBox.x + starBox.width / 2;
  const starY = starBox.y + starBox.height / 2;
  // mousedown on empty water + mouseup on the star dispatches click on their ancestor .pearl-field
  await page.mouse.move(fieldBox.x + 12, fieldBox.y + 12);
  await page.mouse.down();
  await page.mouse.move(starX, starY);
  await page.mouse.up();
  await page.locator('[data-slot="compact-stars"]:not([data-wide])').waitFor();
  await waitSettled();
  expect(await dash().locator(".pearl-point").nth(2).getAttribute("aria-pressed")).toBe("true");
  await dash().locator(".pearl-toggle").click({ scroll: "none" });
  await page.locator('[data-slot="compact-stars"][data-wide]').waitFor();
  await waitSettled();
}, 30_000);

test("a month shows View dates; the handle brings the list back", async () => {
  await period().getByRole("button", { name: copy.spheres.dash.showMonthPattern }).click();
  await period().getByRole("button", { name: copy.spheres.dash.showWeekPattern }).waitFor();
  await tapStar(0);
  await page.locator('[data-slot="compact-stars"]:not([data-wide])').waitFor();
  await waitSettled();
  expect(await dash().locator(".pearl-point").first().getAttribute("aria-pressed")).toBe("true");
  await dash()
    .locator(".pearl-detail")
    .getByText(copy.spheres.dash.viewDates, { exact: true })
    .waitFor();
  await period().getByRole("button", { name: copy.spheres.dash.showWeekPattern }).click();
  await tapHandle(page, copy.spheres.dash.hideStars);
  await page.getByRole("button", { name: copy.spheres.dash.showStars }).waitFor();
  await waitPanel(page, false);
  expect(await page.locator('[data-slot="sphere-more"]').count()).toBeGreaterThan(0);
  expect(await page.locator('[data-slot="slist-meta"]').count()).toBe(1);
  expect(await page.locator('[data-slot="sphere-context"]').first().textContent()).not.toContain(
    "0m ·",
  );
  expect(errors).toEqual([]);
}, 30_000);

test("feeling 0–10 rating and period note persist on Compact Stars", async () => {
  await openStars();
  await tapStar(0);
  await page.locator('[data-slot="compact-stars"]:not([data-wide])').waitFor();
  await waitSettled();
  const actions = dash().locator(".pearl-actions button");
  await actions.last().click({ scroll: "none" });
  await page.locator(".pearl-scores button").filter({ hasText: /^8$/ }).click();
  await page.locator(".pearl-scores").waitFor({ state: "detached" });
  expect(await actions.last().textContent()).toContain("8/10");

  await actions.first().click({ scroll: "none" });
  const note = page.locator(".pearl-sheet textarea");
  await note.fill("Quiet and steady week");
  await page.getByRole("button", { name: copy.common.save, exact: true }).click();
  await page.locator('[data-slot="sheet"]').waitFor({ state: "detached" });
  expect(await actions.first().textContent()).toContain(copy.spheres.dash.notes);

  await actions.last().click({ scroll: "none" });
  await page.locator(".pearl-scores button").filter({ hasText: /^8$/ }).click();
  await actions.first().click({ scroll: "none" });
  await note.fill("");
  await page.getByRole("button", { name: copy.common.save, exact: true }).click();
  await page.locator('[data-slot="sheet"]').waitFor({ state: "detached" });

  await tapHandle(page, copy.spheres.dash.hideStars);
  expect(errors).toEqual([]);
}, 30_000);
