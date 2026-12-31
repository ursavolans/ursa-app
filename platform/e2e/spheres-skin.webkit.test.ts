// Spheres visual layer of the Wave 1 themes (#543, #754, #758): Compact Stars in both themes
// (tested with touch enabled so iOS Safari hit-retargeting is covered), plus the sphere list icons.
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
  session = await openApp({ hasTouch: true });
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

/** Tap a star centre with real touch after geometry settles (adjacent 44 px targets overlap when quiet). */
async function tapStar(index: number) {
  await page.locator('[data-slot="compact-stars"][data-settled]').waitFor();
  const box = (await page.locator(".pearl-point").nth(index).boundingBox())!;
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
}

/** Sample rendered pixels inside a live clip while the wave is active and compare against hidden. */
async function measureWavePixels(
  trigger: () => Promise<void>,
  getClip: () => Promise<{ x: number; y: number; width: number; height: number }>,
  minR: number,
  maxR: number,
  minRadiusPx: number,
  maxRadiusPx: number,
) {
  let brighter = 0;
  for (let attempt = 0; attempt < 4 && brighter <= 25; attempt++) {
    await trigger();
    const ready = await page
      .waitForFunction(
        ({ minR, maxR }) => {
          const g = document.querySelector('[data-slot="water-wave"]');
          if (!g) return false;
          const op = Number(g.getAttribute("opacity"));
          const r = Number(g.querySelectorAll("circle")[2]?.getAttribute("r"));
          return op > 0.5 && r >= minR && r <= maxR;
        },
        { minR, maxR },
        { timeout: 1800 },
      )
      .then(
        () => true,
        () => false,
      );
    if (!ready) continue;
    const clip = await getClip();
    const cx = clip.width / 2;
    const cy = clip.height / 2;
    const lit = await redChannel(page, clip);
    const hide = await page.addStyleTag({ content: '[data-slot="water-wave"]{visibility:hidden}' });
    try {
      const base = await redChannel(page, clip);
      brighter = lit.filter((v, i) => {
        const radius = Math.hypot((i % clip.width) - cx, Math.floor(i / clip.width) - cy);
        return radius > minRadiusPx && radius < maxRadiusPx && v - base[i]! > 3;
      }).length;
    } finally {
      await hide.evaluate((el) => el.parentNode?.removeChild(el));
    }
  }
  return brighter;
}

test("Compact Stars keeps list rows visible, renders glass orb & layers, and pins touch ripples to one source", async () => {
  await tapHandle(page);
  await waitPanel(page, true);
  const field = page.locator(".pearl-field"),
    star = page.locator(".pearl-point"),
    wave = page.locator('[data-slot="water-wave"]');

  // No hairline in Frosted Light, panel opens to y=330, and all study SVG layers are present
  expect(await page.locator('[data-slot="sphere-hairline"]').count()).toBe(0);
  const grip = page.locator('[data-slot="summary-grip"]');
  expect((await grip.boundingBox())!.y).toBeCloseTo(330, 0);
  expect(await wave.count()).toBe(0);
  expect(await page.locator(".pearl-mist").count()).toBe(1);
  expect(await page.locator(".pearl-crests path").count()).toBe(2);
  expect(await page.locator(".pearl-field-btn").count()).toBe(1);
  // The summary opens expanded: every node is a star, none is a sphere icon
  expect(await page.locator('[data-slot="compact-stars"][data-wide]').count()).toBe(1);
  const opened = await page.evaluate(() => {
    const nodes = [...document.querySelectorAll('[data-slot="pearl-node"]')];
    const shownMedallions = nodes.filter(
      (n) =>
        Number(n.querySelector('[data-slot="pearl-medallion"]')?.getAttribute("opacity")) > 0.9,
    );
    const shownSparks = nodes.filter(
      (n) => Number(n.querySelector(".pearl-spark")?.getAttribute("opacity")) > 0.9,
    );
    return {
      total: nodes.length,
      medallions: shownMedallions.length,
      sparks: shownSparks.length,
    };
  });
  expect(opened.medallions).toBe(0);
  expect(opened.sparks).toBe(opened.total);

  // Touch tap off-centre inside the first star target pins one local ripple to the exact star centre
  const target = (await star.first().boundingBox())!;
  await page.touchscreen.tap(target.x + 25, target.y + 20);
  await wave.waitFor();
  // The tap also folds the stars, and the wave travels with its star: read both in the same frame
  const { waveAt, starAt } = await page.evaluate(() => {
    const at = (selector: string) => {
      const m = document.querySelector<SVGGraphicsElement>(selector)!.getScreenCTM()!;
      return [m.e, m.f];
    };
    return {
      waveAt: at('[data-slot="water-wave"]'),
      starAt: at('[data-slot="pearl-node"]'),
    };
  });
  expect(waveAt[0]).toBeCloseTo(starAt[0]!, 0);
  expect(waveAt[1]).toBeCloseTo(starAt[1]!, 0);
  await page.locator('[data-slot="compact-stars"]:not([data-wide])').waitFor();
  const compactStar = (await star.first().boundingBox())!;
  await page.touchscreen.tap(
    compactStar.x + compactStar.width / 2,
    compactStar.y + compactStar.height / 2,
  );
  expect(await wave.count()).toBe(1);
  expect(await star.first().getAttribute("aria-pressed")).toBe("true");
  await page.waitForFunction(() =>
    [...document.querySelectorAll('[data-slot="pearl-medallion"]')].some(
      (n) => Number(n.getAttribute("opacity")) > 0.9,
    ),
  );
  const medallionCounts = await page.evaluate(() => {
    const nodes = [...document.querySelectorAll('[data-slot="pearl-node"]')];
    const shownMedallions = nodes.filter(
      (n) =>
        Number(n.querySelector('[data-slot="pearl-medallion"]')?.getAttribute("opacity")) > 0.9,
    );
    const shownSparks = nodes.filter(
      (n) => Number(n.querySelector(".pearl-spark")?.getAttribute("opacity")) > 0.9,
    );
    const medCircles = shownMedallions[0]?.querySelectorAll("circle").length ?? 0;
    return {
      total: nodes.length,
      medallions: shownMedallions.length,
      sparks: shownSparks.length,
      medCircles,
    };
  });
  expect(medallionCounts.medallions).toBe(1);
  expect(medallionCounts.sparks).toBe(medallionCounts.total - 1);
  expect(medallionCounts.medCircles).toBeGreaterThanOrEqual(3);

  // Rendered pixel proof for the local star ripple
  const localClip = {
    x: Math.round(compactStar.x) - 16,
    y: Math.round(compactStar.y) - 16,
    width: 76,
    height: 76,
  };
  const localBrighter = await measureWavePixels(
    () => page.touchscreen.tap(target.x + 22, target.y + 22),
    async () => localClip,
    11.5,
    20,
    18,
    39,
  );
  expect(localBrighter).toBeGreaterThan(30);

  // Touch tap on the EXACT centre of the constellation circle expands it (never stolen by a nearby star!)
  // and fires a single broad concentric water ripple pinned to circle[r="54"] throughout motion (#758).
  const ring = (await page.locator(".pearl-limit").boundingBox())!;
  const centerX = ring.x + ring.width / 2;
  const centerY = ring.y + ring.height / 2;
  const toggle = page.locator(".pearl-toggle");
  const zoomPathBefore = await toggle.locator("path").getAttribute("d");
  await page.touchscreen.tap(centerX, centerY);
  await page.locator('[data-slot="compact-stars"][data-wide]').waitFor();
  expect(await toggle.getAttribute("aria-expanded")).toBe("true");
  expect(await star.first().getAttribute("aria-pressed")).toBe("false");
  await wave.waitFor();
  expect(await wave.count()).toBe(1);
  expect(
    await wave.evaluate((el) => {
      const a = (el as SVGGraphicsElement).getScreenCTM()!,
        b = (document.querySelector(".pearl-limit") as SVGGraphicsElement).getScreenCTM()!;
      return Math.hypot(a.e - b.e, a.f - b.f);
    }),
  ).toBeLessThan(0.2);

  // Wait for expand animation to settle; verify morphing zoom arrows and visible labels
  await page.waitForFunction(
    () => Number(getComputedStyle(document.querySelector(".pearl-label")!).opacity) > 0.95,
  );
  expect(await toggle.locator("path").getAttribute("d")).not.toBe(zoomPathBefore);

  // Rendered pixel proof for the broad centre ripple, tracking the live moving circle centre
  const broadBrighter = await measureWavePixels(
    async () => {
      const curRing = (await page.locator(".pearl-limit").boundingBox())!;
      await page.touchscreen.tap(curRing.x + curRing.width / 2, curRing.y + curRing.height / 2);
    },
    async () => {
      const curRing = (await page.locator(".pearl-limit").boundingBox())!;
      return {
        x: Math.round(curRing.x + curRing.width / 2) - 65,
        y: Math.round(curRing.y + curRing.height / 2) - 65,
        width: 130,
        height: 130,
      };
    },
    18,
    46,
    20,
    64,
  );
  expect(broadBrighter).toBeGreaterThan(25);
  // Ensure we are in expanded view before testing outside tap
  if ((await toggle.getAttribute("aria-expanded")) === "false") {
    const curRing = (await page.locator(".pearl-limit").boundingBox())!;
    await page.touchscreen.tap(curRing.x + curRing.width / 2, curRing.y + curRing.height / 2);
    await page.locator('[data-slot="compact-stars"][data-wide]').waitFor();
    await page.waitForFunction(
      () => Number(getComputedStyle(document.querySelector(".pearl-label")!).opacity) > 0.95,
    );
  }

  // Tapping empty water outside the polygon cancels any ripple and keeps the expanded stars
  const box = (await field.boundingBox())!;
  await page.touchscreen.tap(box.x + 18, box.y + 50);
  expect(await wave.count()).toBe(0);
  expect(await toggle.getAttribute("aria-expanded")).toBe("true");

  // A star compresses the map; the zoom button expands it again without a wave
  await tapStar(0);
  await page.locator('[data-slot="compact-stars"]:not([data-wide])').waitFor();
  await page.locator('[data-slot="compact-stars"][data-settled]').waitFor();
  await toggle.tap();
  expect(await toggle.getAttribute("aria-expanded")).toBe("true");
  expect(await page.locator(".pearl-detail").evaluate((el) => el.hasAttribute("inert"))).toBe(true);
  expect(await wave.count()).toBe(0);

  // Changing period in expanded view preserves expanded view, selection, and starts no wave.
  // Moving back two weeks reaches a quiet (0-day) period: verify layout stays intact with no CSS collision.
  const prevLabel = await page.locator('[data-slot="sphere-range"]').textContent();
  await page.getByRole("button", { name: copy.spheres.dash.previousWeek }).click();
  await page.getByRole("button", { name: copy.spheres.dash.previousWeek }).click();
  expect(await toggle.getAttribute("aria-expanded")).toBe("true");
  expect(await star.first().getAttribute("aria-pressed")).toBe("false");
  expect(await wave.count()).toBe(0);
  expect(await page.locator('[data-slot="sphere-range"]').textContent()).not.toBe(prevLabel);
  await page.locator('[data-slot="compact-stars"][data-still]').waitFor();
  const quietCard = (await page.locator('[data-slot="compact-stars"]').boundingBox())!;
  const quietToggle = (await toggle.boundingBox())!;
  expect(quietCard.height).toBeGreaterThan(200);
  expect(quietToggle.width).toBeCloseTo(quietToggle.height, 0);
  expect(quietToggle.y).toBeGreaterThan(quietCard.y + quietCard.height - 44);
  await page.getByRole("button", { name: copy.spheres.dash.nextWeek }).click();
  await page.getByRole("button", { name: copy.spheres.dash.nextWeek }).click();

  // Activating an expanded label selects that sphere and returns to compact details without moving panel
  await page.locator('[data-slot="compact-stars"][data-settled]').waitFor();
  await page.locator(".pearl-label").nth(1).click({ scroll: "none" });
  expect(await star.nth(1).getAttribute("aria-pressed")).toBe("true");
  expect(await toggle.getAttribute("aria-expanded")).toBe("false");
  expect(await wave.count()).toBe(0);
  expect((await grip.boundingBox())!.y).toBeCloseTo(330, 0);

  // Visible list rows stay actionable while the summary is open
  await page.locator('[data-sphere-card] button[aria-haspopup="dialog"]').first().click();
  await page.locator('[role="dialog"]').waitFor();
  await page.keyboard.press("Escape");
  await page.locator('[role="dialog"]').waitFor({ state: "detached" });

  // Reduced motion: keyboard selection works immediately with no wave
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
  await tapStar(0);
  await page.locator('[data-slot="compact-stars"]:not([data-wide])').waitFor();
  await page.locator('[data-slot="compact-stars"][data-settled]').waitFor();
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
  await page.getByRole("button", { name: copy.spheres.dash.previousMonth }).waitFor();
  const viewDates = page.getByText(copy.spheres.dash.viewDates, { exact: true });
  await viewDates.waitFor();
  await viewDates.click({ scroll: "none" });
  expect(await page.locator(".pearl-dates [aria-label]").count()).toBeGreaterThan(27);
  await page.keyboard.press("Escape");
  await range.click();
  await page.locator('[data-slot="sheet"]').waitFor({ state: "detached" });
  if (await page.locator('[data-slot="compact-stars"][data-wide]').count()) {
    await tapStar(0);
    await page.locator('[data-slot="compact-stars"]:not([data-wide])').waitFor();
    await page.locator('[data-slot="compact-stars"][data-settled]').waitFor();
  }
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

test("Celestial Atlas draws Compact Stars and seals in the list", async () => {
  await pickTheme(page, copy.settings.themeAtlas);
  await page.goto(E2E_URL + "/spheres");
  await page.waitForLoadState("networkidle");
  const seal = await page
    .locator('[data-sphere-card] [data-slot="sphere-icon"]')
    .first()
    .evaluate((el) => {
      const s = getComputedStyle(el);
      return {
        bl: s.borderBottomLeftRadius,
        tl: s.borderTopLeftRadius,
        bg: s.backgroundColor,
        sh: s.boxShadow,
      };
    });
  // Atlas 2027 (#789): uniform 10 px flat tinted matte sphere seals
  expect(seal.tl).toBe("10px");
  expect(seal.bl).toBe("10px");
  expect(seal.bg).not.toBe("rgba(0, 0, 0, 0)");
  expect(seal.sh).toBe("none");
  await tapHandle(page, copy.spheres.dash.showStars);
  await waitPanel(page, true);
  await page.locator('[data-slot="compact-stars"]').waitFor();
  expect((await page.locator('[data-slot="summary-grip"]').boundingBox())!.y).toBeCloseTo(330, 0);
  expect(await page.locator('[data-slot="stars"]').count()).toBe(0);
  expect(await page.locator(".pearl-point").count()).toBeGreaterThan(0);
  // Sphere screen: active tab carries subtle brass rim, activity day circles stay flat
  await tapHandle(page, copy.spheres.dash.hideStars);
  await waitPanel(page, false);
  await page.locator('[data-sphere-card] [data-slot="sphere-open"]').first().click();
  await page.locator('[data-sec-page="sphere"]').waitFor();
  const tabSh = await page
    .locator('[data-slot="sph-tabs"] [data-slot="seg-thumb"]')
    .evaluate((el) => getComputedStyle(el).boxShadow);
  expect(tabSh).toContain("inset");
  await page
    .locator('[data-slot="sph-tabs"]')
    .getByRole("button", { name: copy.spheres.screen.tabs.activity, exact: true })
    .click();
  await page.locator('[data-slot="act-days"]').waitFor();
  const actOn = page.locator('[data-slot="act-days"] > [data-state="on"] i').first();
  if ((await actOn.count()) > 0) {
    expect(await actOn.evaluate((el) => getComputedStyle(el).boxShadow)).toBe("none");
  }
});
