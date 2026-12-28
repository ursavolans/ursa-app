// Spheres visual layer of the Wave 1 themes (#543): the Stars constellation as a pearl map in
// Frosted Light and an engraved chart in Celestial Atlas, and the sphere list icons.
// WebKit, iPhone 390 width.
import { afterAll, beforeAll, expect, test } from "bun:test";
import { type Page } from "playwright";
import { redChannel } from "./support/pixels";
import { copy } from "./support/copy";
import { holdPanel, letGo, tapHandle, waitPanel } from "./support/pulldown";
import { type AppSession, E2E_URL, openApp, pickTheme } from "./support/session";

let session: AppSession;
let page: Page;

beforeAll(async () => {
  session = await openApp();
  page = session.page;

  await page.goto(E2E_URL + "/spheres");
  await page.waitForLoadState("networkidle");
}, 60_000);

afterAll(async () => {
  // The theme is stored in the database: restore Frosted Light for the test files that follow
  try {
    await pickTheme(page, copy.settings.themeFrosted);
  } finally {
    await session?.close();
  }
});

/** How many elements of a constellation layer are displayed; the layers of the other theme are not. */
async function shownCount(slot: string) {
  return page.evaluate(
    (s) =>
      [...document.querySelectorAll(`[data-slot="stars"] [data-slot="${s}"]`)].filter((el) => {
        const theme = el.closest("[data-theme-name]");
        return !theme || getComputedStyle(theme).display !== "none";
      }).length,
    slot,
  );
}

async function openStars() {
  await tapHandle(page, copy.spheres.dash.showStars);
  await waitPanel(page, true);
  await page.locator('[data-slot="stars"][data-settled]').waitFor();
}

test("Compact Stars keeps list rows visible and pins each ripple to one source", async () => {
  await tapHandle(page);
  await waitPanel(page, true);
  const field = page.locator(".pearl-field"),
    star = page.locator(".pearl-point"),
    wave = page.locator('[data-slot="water-wave"]');
  expect(await page.locator('[data-slot="sphere-hairline"]').count()).toBe(0);
  const grip = page.locator('[data-slot="summary-grip"]');
  expect((await grip.boundingBox())!.y).toBeCloseTo(330, 0);
  expect(await wave.count()).toBe(0);
  const target = (await star.first().boundingBox())!;
  await page.mouse.click(target.x + 25, target.y + 20);
  await wave.waitFor();
  const [wx, wy] = await wave.evaluate((el) => {
    const m = (el as SVGGraphicsElement).getScreenCTM()!;
    return [m.e, m.f];
  });
  expect(wx).toBeCloseTo(target.x + 22, 0);
  expect(wy).toBeCloseTo(target.y + 22, 0);
  await page.mouse.click(target.x + 22, target.y + 22);
  expect(await wave.count()).toBe(1);
  expect(await star.first().getAttribute("aria-pressed")).toBe("true");
  // Measure the composited crest against the same scene with only the wave suppressed.
  // Trigger a fresh click immediately before waiting so slow CI ticks cannot age out the 1.16 s wave.
  const clip = {
    x: Math.round(target.x) - 16,
    y: Math.round(target.y) - 16,
    width: 76,
    height: 76,
  };
  let brighter = 0;
  for (let attempt = 0; attempt < 4 && brighter <= 30; attempt++) {
    await page.mouse.click(target.x + 22, target.y + 22);
    const ready = await page
      .waitForFunction(
        () => {
          const g = document.querySelector('[data-slot="water-wave"]');
          if (!g) return false;
          const op = Number(g.getAttribute("opacity"));
          const r = Number(g.querySelectorAll("circle")[2]?.getAttribute("r"));
          return op > 0.55 && r >= 11.5 && r <= 20;
        },
        undefined,
        { timeout: 1500 },
      )
      .then(
        () => true,
        () => false,
      );
    if (!ready) continue;
    const lit = await redChannel(page, clip);
    const hide = await page.addStyleTag({ content: '[data-slot="water-wave"]{visibility:hidden}' });
    try {
      const base = await redChannel(page, clip);
      brighter = lit.filter((v, i) => {
        const radius = Math.hypot((i % 76) - 38, Math.floor(i / 76) - 38);
        return radius > 18 && radius < 39 && v - base[i]! > 4;
      }).length;
    } finally {
      await hide.evaluate((el) => el.parentNode?.removeChild(el));
    }
  }
  expect(brighter).toBeGreaterThan(30);
  const box = (await field.boundingBox())!;
  await page.mouse.click(box.x + 124, box.y + 111);
  await page.locator(".pearl-label").first().waitFor();
  expect(
    await wave.evaluate((el) => {
      const a = (el as SVGGraphicsElement).getScreenCTM()!,
        b = (
          document.querySelector('.pearl-field circle[r="54"]') as SVGGraphicsElement
        ).getScreenCTM()!;
      return Math.hypot(a.e - b.e, a.f - b.f);
    }),
  ).toBeLessThan(0.1);
  await page.mouse.click(box.x + 18, box.y + 50);
  expect(await wave.count()).toBe(0);
  const toggle = page.locator(".pearl-toggle");
  expect(await toggle.getAttribute("aria-expanded")).toBe("false");
  await toggle.click();
  expect(await toggle.getAttribute("aria-expanded")).toBe("true");
  expect(await page.locator(".pearl-detail").evaluate((el) => el.hasAttribute("inert"))).toBe(true);
  expect(await wave.count()).toBe(0);
  // Changing period in expanded view preserves expanded view, selection, and starts no wave
  const prevLabel = await page.locator('[data-slot="sphere-range"]').textContent();
  await page.getByRole("button", { name: copy.spheres.dash.previousWeek }).click();
  expect(await toggle.getAttribute("aria-expanded")).toBe("true");
  expect(await star.first().getAttribute("aria-pressed")).toBe("true");
  expect(await wave.count()).toBe(0);
  expect(await page.locator('[data-slot="sphere-range"]').textContent()).not.toBe(prevLabel);
  await page.getByRole("button", { name: copy.spheres.dash.nextWeek }).click();
  await page.locator(".pearl-label").nth(1).click();
  expect(await star.nth(1).getAttribute("aria-pressed")).toBe("true");
  expect(await toggle.getAttribute("aria-expanded")).toBe("false");
  expect((await grip.boundingBox())!.y).toBeCloseTo(330, 0);
  // Visible list rows stay actionable while the summary is open
  await page.locator('[data-sphere-card] button[aria-haspopup="dialog"]').first().click();
  await page.locator('[role="dialog"]').waitFor();
  await page.keyboard.press("Escape");
  await page.locator('[role="dialog"]').waitFor({ state: "detached" });
  // Reduced motion and reduced transparency fallbacks
  await page.emulateMedia({ reducedMotion: "reduce" });
  await star.first().press("Enter");
  expect(await star.first().getAttribute("aria-pressed")).toBe("true");
  expect(await wave.count()).toBe(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  // Close via handle, verify partial pull, and reopen cleanly
  await tapHandle(page);
  await waitPanel(page, false);
  expect((await grip.boundingBox())!.y).toBeCloseTo(98, 0);
  await holdPanel(page, 0.5);
  const midY = (await grip.boundingBox())!.y;
  expect(midY).toBeGreaterThan(100);
  expect(midY).toBeLessThan(320);
  await holdPanel(page, 1);
  await letGo(page);
  await waitPanel(page, true);
  expect((await grip.boundingBox())!.y).toBeCloseTo(330, 0);
}, 45000);

test("Dates, notes and zero rating belong to the selected sphere", async () => {
  const actions = page.locator(".pearl-actions button");
  const range = page.locator('[data-slot="sphere-range"]');
  const star = page.locator(".pearl-point");
  expect(await page.locator(".pearl-week span").count()).toBe(7);
  // Dragging across week marks stays passive: period and selection do not change
  const weekBox = (await page.locator(".pearl-week").boundingBox())!;
  const beforeRange = await range.textContent();
  const beforeTitle = await page.locator(".pearl-detail h2").textContent();
  await page.mouse.move(weekBox.x + 4, weekBox.y + weekBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(weekBox.x + weekBox.width - 4, weekBox.y + weekBox.height / 2, {
    steps: 6,
  });
  await page.mouse.up();
  expect(await range.textContent()).toBe(beforeRange);
  expect(await page.locator(".pearl-detail h2").textContent()).toBe(beforeTitle);
  await range.click();
  await page.getByText(copy.spheres.dash.viewDates, { exact: true }).click();
  expect(await page.locator(".pearl-dates [aria-label]").count()).toBeGreaterThan(27);
  await page.keyboard.press("Escape");
  await range.click();
  await page.locator('[data-slot="sheet"]').waitFor({ state: "detached" });
  await actions.first().click({ scroll: "none" });
  const note = page.locator(".pearl-sheet textarea");
  await note.fill("A test reflection");
  await page.route("**/*", (route) =>
    route.request().method() === "POST" ? route.abort() : route.continue(),
  );
  await page.getByRole("button", { name: copy.common.save, exact: true }).click();
  await page
    .locator(".pearl-sheet")
    .getByText(copy.errors.saveFailedPrefix)
    .waitFor({ timeout: 5000 });
  expect(await note.inputValue()).toBe("A test reflection");
  await page.unroute("**/*");
  await page.getByRole("button", { name: copy.common.save, exact: true }).click();
  await page
    .locator(".pearl-actions button")
    .filter({ hasText: copy.spheres.dash.notes })
    .waitFor();
  await page.locator('[data-slot="sheet"]').waitFor({ state: "detached" });
  // Isolation: another sphere or another period does not show this sphere's saved note
  await star.nth(1).press("Enter");
  expect(await actions.first().textContent()).toContain(copy.spheres.dash.note);
  expect(await actions.first().textContent()).not.toContain(copy.spheres.dash.notes);
  await star.first().press("Enter");
  await page.getByRole("button", { name: copy.spheres.dash.previousWeek }).click();
  expect(await actions.first().textContent()).not.toContain(copy.spheres.dash.notes);
  await page.getByRole("button", { name: copy.spheres.dash.nextWeek }).click();
  await page
    .locator(".pearl-actions button")
    .filter({ hasText: copy.spheres.dash.notes })
    .waitFor();
  await actions.first().click({ scroll: "none" });
  expect(await note.inputValue()).toBe("A test reflection");
  await note.fill("Discard");
  await page.getByRole("button", { name: copy.common.cancel }).click();
  await page.locator('[data-slot="sheet"]').waitFor({ state: "detached" });
  await actions.first().click({ scroll: "none" });
  expect(await note.inputValue()).toBe("A test reflection");
  await note.fill("");
  await page.getByRole("button", { name: copy.common.save, exact: true }).click();
  for (const rated of [true, false, true, false]) {
    await page.locator('[data-slot="sheet"]').waitFor({ state: "detached" });
    await actions.last().click({ scroll: "none" });
    await page.locator(".pearl-scores button").first().click();
    await page.locator(".pearl-scores").waitFor({ state: "detached" });
    expect(await actions.last().textContent()).toContain(
      rated ? "0/10" : copy.spheres.dash.feeling,
    );
  }
}, 60000);

test("Frosted list icons have no box", async () => {
  const shadow = await page
    .locator('[data-sphere-card] [data-slot="sphere-icon"]')
    .first()
    .evaluate((el) => getComputedStyle(el).boxShadow);
  expect(shadow).toBe("none");
});

test("Celestial Atlas draws the engraved chart and seals in the list", async () => {
  await pickTheme(page, copy.settings.themeAtlas);
  await page.goto(E2E_URL + "/spheres");
  await page.waitForLoadState("networkidle");
  const radius = await page
    .locator('[data-sphere-card] [data-slot="sphere-icon"]')
    .first()
    .evaluate((el) => getComputedStyle(el).borderBottomLeftRadius);
  const other = await page
    .locator('[data-sphere-card] [data-slot="sphere-icon"]')
    .first()
    .evaluate((el) => getComputedStyle(el).borderTopLeftRadius);
  expect(radius).not.toBe(other);
  await openStars();
  expect(await shownCount("star-ticks")).toBe(2);
  expect(await shownCount("star-ring")).toBe(3);
  expect(await shownCount("star-outline")).toBe(1);
  for (const slot of ["star-curve", "star-veil", "star-cool"])
    expect(await shownCount(slot)).toBe(0);
});
