// Today visual layer of the Wave 1 themes (#538): sky artwork per theme, day strip with the
// weekday above the number, and the day-summary time dial. WebKit, iPhone 390 width.
import { afterAll, beforeAll, expect, test } from "bun:test";
import { type Page } from "playwright";
import { redChannel } from "./support/pixels";
import { copy } from "./support/copy";
import { tapHandle } from "./support/pulldown";
import { type AppSession, openApp, E2E_URL, pickTheme } from "./support/session";

let session: AppSession;
let page: Page;

beforeAll(async () => {
  session = await openApp();
  page = session.page;
}, 60_000);

afterAll(async () => {
  await session?.close();
});

/** Which artwork layers are displayed in the current theme. */
async function shownArt() {
  return page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('[data-slot="sky-art"] > [data-art]')]
      .filter((el) => getComputedStyle(el).display !== "none")
      .map((el) => el.dataset.art),
  );
}

test("Frosted Light shows the treeline; the art never takes taps", async () => {
  expect(await shownArt()).toEqual(["treeline"]);
  const pe = await page
    .locator('[data-slot="sky-art"]')
    .evaluate((el) => getComputedStyle(el).pointerEvents);
  expect(pe).toBe("none");
});

test("Frosted landscape: trees stand on the waterline, the lake continues below (#555)", async () => {
  const at = await page.evaluate(() => {
    const land = document.querySelector<HTMLElement>('[data-slot="landscape"]')!;
    const trees = document.querySelector<HTMLElement>('[data-art="treeline"]')!;
    const cs = getComputedStyle(land);
    const unit = land.getBoundingClientRect().width / 390;
    return {
      display: cs.display,
      image: cs.backgroundImage,
      height: land.getBoundingClientRect().height,
      waterline: parseFloat(cs.backgroundPositionY) + 487 * unit,
      treesEnd: trees.getBoundingClientRect().bottom,
    };
  });
  expect(at.display).toBe("block");
  expect(at.image).toContain("frosted-landscape.webp");
  expect(at.height).toBe(844);
  expect(Math.abs(at.treesEnd - at.waterline)).toBeLessThan(1);
});

test("the landscape stays still while the calendar slides in (#555)", async () => {
  const box = () =>
    page.locator('[data-slot="landscape"]').evaluate((el) => {
      const { left, top, width, height } = el.getBoundingClientRect();
      return { left, top, width, height };
    });
  const before = await box();
  await page.locator('[data-slot="sky"] button[aria-expanded]').first().click();
  await page.locator('[data-slot="today-screen"][data-cal="open"]').waitFor({ state: "attached" });
  expect(await box()).toEqual(before);
  await page.reload();
  await page.waitForLoadState("networkidle");
});

/** Fingerprint of what a canvas shows right now. */
const drawn = (slot: string, on: Page = page) =>
  on.locator(`[data-slot="${slot}"]`).evaluate((el) => {
    const c = el as HTMLCanvasElement;
    const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
    let sum = 0;
    for (let i = 0; i < d.length; i += 4) sum = (sum * 31 + d[i + 3]! * (i + 1)) % 1e9;
    return sum;
  });
const ready = async (on: Page = page) => {
  for (const slot of ["sky-aurora", "sky-plants", "sky-lights", "sky-front"])
    await on.locator(`[data-slot="${slot}"][data-ready]`).waitFor({ state: "attached" });
};

test("aurora, plants and lights are separate layers; they rest under a sheet (#558)", async () => {
  await ready();
  const aurora = await drawn("sky-aurora");
  const lights = await drawn("sky-lights");
  expect(await drawn("sky-plants")).toBeGreaterThan(0);
  await page.waitForTimeout(600);
  expect(await drawn("sky-aurora")).not.toBe(aurora);
  expect(await drawn("sky-lights")).not.toBe(lights);

  await page.locator('[data-slot="from-inbox"]').click();
  await page.locator('[data-slot="sheet"]').waitFor();
  await page.waitForTimeout(200);
  const covered = await drawn("sky-aurora");
  await page.waitForTimeout(500);
  expect(await drawn("sky-aurora")).toBe(covered);
  await page.reload();
  await page.waitForLoadState("networkidle");
});

test("reduced motion keeps one still frame of the landscape (#558)", async () => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await ready();
  const still = [await drawn("sky-aurora"), await drawn("sky-plants"), await drawn("sky-lights")];
  await page.waitForTimeout(500);
  expect([await drawn("sky-aurora"), await drawn("sky-plants"), await drawn("sky-lights")]).toEqual(
    still,
  );
  await page.emulateMedia({ reducedMotion: null });
  await page.reload();
  await page.waitForLoadState("networkidle");
});

/** Slots of the picture in the order they are painted: later ones lie on top. */
const painted = (names: string[]) =>
  page.evaluate((slots) => {
    const depth = (el: Element) => {
      let z = 0;
      for (let at: Element | null = el; at; at = at.parentElement)
        z = Number.parseInt(getComputedStyle(at).zIndex, 10) || z;
      return z;
    };
    return slots
      .map((name) => ({ name, el: document.querySelector(`[data-slot="${name}"]`) }))
      .filter((s): s is { name: string; el: Element } => s.el !== null)
      .sort(
        (a, b) =>
          depth(a.el) - depth(b.el) ||
          (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1),
      )
      .map((s) => s.name);
  }, names);

test("Frosted layers of Today: light over the landscape, the nearest stem before the glass (#678)", async () => {
  const sky = [
    "sky-front",
    "cloud-shadow",
    "window-light",
    "sky-plants",
    "sky-lights",
    "sky-aurora",
  ];
  expect(await painted(sky)).toEqual([...sky].reverse());
  const glass = ["glass-front", "glass-edge", "glass-body", "glass-near", "glass-far"];
  expect(await painted(glass)).toEqual([...glass].reverse());
});

/** Where the brightest point of the bent edge stands, 0-1 of the width; null while nothing is drawn. */
const edgeLight = () =>
  page.locator('[data-slot="glass-edge"]').evaluate((el) => {
    const canvas = el as HTMLCanvasElement;
    const row = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, 1).data;
    let best = 0;
    // Several adjacent pixels can saturate to white. Measure their centre.
    let sum = 0;
    let count = 0;
    for (let i = 0; i < row.length; i += 4) {
      const light = row[i + 3]! ? row[i]! + row[i + 1]! + row[i + 2]! : 0;
      if (light > best) [best, sum, count] = [light, 0, 0];
      if (light && light === best) {
        sum += i / row.length;
        count++;
      }
    }
    return count ? sum / count : null;
  });

test("the Today shade continues past the top line outside the left arc (#734)", async () => {
  await page.goto(E2E_URL + "/");
  await page.waitForLoadState("networkidle");
  await tapHandle(page);
  await page.waitForFunction(
    () =>
      document.querySelector('[data-slot="summary-grip"]')?.getAttribute("aria-expanded") ===
        "true" && !document.querySelector("[data-moving]"),
  );
  const box = (await page.locator('[data-slot="panel"]').boundingBox())!;
  // Sample the exposed sky above and below the tangent, outside the curved glass.
  const clip = { x: Math.round(box.x) + 1, y: Math.round(box.y) - 4, width: 4, height: 8 };
  const step = async () => {
    const red = await redChannel(page, clip);
    const mean = (a: number[]) => a.reduce((sum, v) => sum + v, 0) / a.length;
    return Math.abs(mean(red.slice(0, 12)) - mean(red.slice(-12)));
  };
  expect(await step()).toBeLessThan(12);
  // A deliberately rectangular cut must be detected even on a nearly uniform lake.
  const marker = await page.addStyleTag({
    content: '[data-main="today"] {--sum-veil:red} [data-slot="panel"] {box-shadow:none!important}',
  });
  try {
    expect(await step()).toBeLessThan(12);
    const cut = await page.addStyleTag({
      content: '[data-slot="pull-clip"] {clip-path:inset(0 0 var(--main-r) 0)}',
    });
    try {
      expect(await step()).toBeGreaterThan(30);
    } finally {
      await cut.evaluate((el) => el.parentNode?.removeChild(el));
    }
  } finally {
    await marker.evaluate((el) => el.parentNode?.removeChild(el));
  }
  await tapHandle(page);
}, 30000);

test("the list reflection stays at the shore and the summary mask follows both corners (#725)", async () => {
  for (const [path, y] of [
    ["/projects", 128],
    ["/spheres", 113],
  ] as const) {
    await page.goto(E2E_URL + path);
    await page.waitForLoadState("networkidle");
    const reflection = page.locator('[data-slot="lake-reflection"]');
    expect((await reflection.boundingBox())?.y).toBe(y);
    expect(await reflection.evaluate((e) => getComputedStyle(e).backgroundImage)).toContain(
      "reflection-" + path.slice(1) + ".webp",
    );
    await tapHandle(page);
    await page.waitForFunction(
      () =>
        document.querySelector('[data-slot="summary-grip"]')?.getAttribute("aria-expanded") ===
          "true" && !document.querySelector("[data-moving]"),
    );
    expect((await reflection.boundingBox())?.y).toBe(y);
    const mask = await page
      .locator('[data-slot="pull-clip"]')
      .evaluate((e) => getComputedStyle(e).maskImage);
    expect(mask.match(/radial-gradient/g)?.length).toBe(2);
    // Mark the veil, keeping its actual bounds, mask and stacking order.
    const marker = await page.addStyleTag({
      content: "[data-main] {--pd-veil:red;--sph-veil:red}",
    });
    try {
      const panel = (await page.locator('[data-slot="panel"]').boundingBox())!;
      const row = await redChannel(page, {
        x: Math.round(panel.x),
        y: Math.round(panel.y) + 5,
        width: Math.round(panel.width),
        height: 1,
      });
      expect(row[2]!).toBeGreaterThan(165);
      expect(row.at(-3)!).toBeGreaterThan(165);
      expect(row[45]!).toBeLessThan(165);
      expect(row.at(-46)!).toBeLessThan(165);
    } finally {
      await marker.evaluate((el) => el.parentNode?.removeChild(el));
    }
    await tapHandle(page);
  }
}, 45000);

test("the edge of the glass bends the lake and shines at the source of light of its screen (#701)", async () => {
  for (const [path, from, to] of [
    ["/projects", 0.35, 0.7],
    ["/spheres", 0.35, 0.7],
    ["/", 0.6, 0.95],
  ] as const) {
    await page.goto(E2E_URL + path);
    await page.waitForLoadState("networkidle");
    let at: number | null = null;
    for (let i = 0; i < 50 && at === null; i++) {
      at = await edgeLight();
      if (at === null) await page.waitForTimeout(100);
    }
    expect(at).toBeGreaterThan(from);
    expect(at).toBeLessThan(to);
  }
});

test("Today grain is attenuated over the whole view (#730)", async () => {
  const today = page.locator('[data-main="today"]');
  expect(await today.evaluate((el) => getComputedStyle(el, "::after").opacity)).toBe("0.28");
  expect(
    await page
      .locator('[data-slot="landscape"]')
      .evaluate((el) => getComputedStyle(el, "::before").filter),
  ).toBe("blur(4px)");
  // Put a uniform swatch immediately under the real grain, independent of the day's tasks.
  const swatch = await page.addStyleTag({
    content:
      '[data-main="today"]::before {content:"";position:absolute;inset:0;background:gray;z-index:6}',
  });
  try {
    const contrast = async () => {
      const values = await redChannel(page, { x: 40, y: 310, width: 120, height: 60 });
      const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
      return values.reduce((sum, v) => sum + Math.abs(v - mean), 0) / values.length;
    };
    const quiet = await contrast();
    const full = await page.addStyleTag({
      content: '[data-main="today"]::after {opacity:1!important}',
    });
    try {
      expect(quiet).toBeGreaterThan(0);
      expect(quiet).toBeLessThan((await contrast()) * 0.5);
    } finally {
      await full.evaluate((el) => el.parentNode?.removeChild(el));
    }
  } finally {
    await swatch.evaluate((el) => el.parentNode?.removeChild(el));
  }
});

test("no shade lies under the day strip (owner, 26 Dec, #701)", async () => {
  const layers = await page
    .locator('[data-slot="pull-air"]')
    .evaluate((el) => [
      getComputedStyle(el, "::before").content,
      getComputedStyle(el, "::after").content,
    ]);
  expect(layers).toEqual(["none", "none"]);
  expect(
    await page.locator('[data-slot="days"]').evaluate((el) => getComputedStyle(el).backgroundImage),
  ).toBe("none");
});

test("the light of the window and the cloud shadow belong to Today only (#678)", async () => {
  for (const path of ["/projects", "/spheres", "/menu", "/habits"]) {
    await page.goto(E2E_URL + path);
    await page.waitForLoadState("networkidle");
    for (const slot of ["window-light", "cloud-shadow"])
      expect(await page.locator(`[data-slot="${slot}"]`).count()).toBe(0);
  }
  await page.goto(E2E_URL + "/");
  await page.waitForLoadState("networkidle");
  expect(await page.locator('[data-slot="window-light"]').isVisible()).toBe(true);
});

test("day strip puts the weekday above the number", async () => {
  const order = await page.locator('[data-slot="sky"] .day.today').evaluate((el) => {
    const b = el.querySelector("b")!.getBoundingClientRect();
    const small = el.querySelector("small")!.getBoundingClientRect();
    return { numberTop: b.top, weekdayTop: small.top };
  });
  expect(order.weekdayTop).toBeLessThan(order.numberTop);
});

test("day summary: a bar of light in Frosted Light, one row per sphere", async () => {
  const sum = page.locator('[data-slot="day-summary"]');
  await sum.waitFor({ state: "attached" });
  expect(await sum.locator('[data-slot="dial"]').isVisible()).toBe(false);
  const parts = await sum.locator('[data-slot="sum-light"] i:not([data-empty])').count();
  const rows = await sum.locator('[data-slot="sphere-time"]').count();
  expect(rows).toBe(parts > 3 ? 2 : parts);
  expect(await sum.locator('[data-ring="arc"]').count()).toBe(parts);
});

test("Celestial Atlas shows the Bear over the night coast instead", async () => {
  await pickTheme(page, copy.settings.themeAtlas);
  await page.goto(E2E_URL + "/");
  await page.waitForLoadState("networkidle");
  expect(await shownArt()).toEqual(["chart"]);
  for (const art of ["bear", "coast"])
    expect(await page.locator(`[data-slot="sky-art"] [data-art="${art}"]`).isVisible()).toBe(true);
  for (const slot of [
    "landscape",
    "sky-plants",
    "sky-lights",
    "sky-front",
    "window-light",
    "glass-edge",
  ])
    expect(await page.locator(`[data-slot="${slot}"]`).isVisible()).toBe(false);
  // Engraved lines lie on fine grain, fine grain lies on top-lit paper (#678, #702)
  const fabs: Array<{ bg: string; sh: string; ring: string }> = [];
  for (const [path, name] of [
    ["/", "today"],
    ["/projects", "projects"],
    ["/spheres", "spheres"],
  ]) {
    await page.goto(E2E_URL + path);
    await page.waitForLoadState("networkidle");
    const layers = await page
      .locator('[data-main] [data-slot="panel"]')
      .evaluate((el) => getComputedStyle(el).backgroundImage);
    const order = [`atlas-lines-${name}.svg`, "/art/grain-fine.png", "linear-gradient"].map(
      (layer) => layers.indexOf(layer),
    );
    expect(order[0]).toBeGreaterThanOrEqual(0);
    expect(order).toEqual([...order].sort((a, b) => a - b));

    // Struck brass "+" is identical on every main tab, and active tab has the 2 px brass bar (#702)
    const chrome = await page.evaluate(() => {
      const fab = document.querySelector('[data-slot="quick-launch"]')!;
      const fs = getComputedStyle(fab);
      const ring = getComputedStyle(fab, "::before");
      const activeBar = getComputedStyle(
        document.querySelector('[data-slot="nav"] a[aria-current="page"] span')!,
        "::after",
      );
      const inactiveBar = getComputedStyle(
        document.querySelector('[data-slot="nav"] a:not([aria-current="page"]) span')!,
        "::after",
      );
      return {
        fab: { bg: fs.backgroundImage, sh: fs.boxShadow, ring: ring.borderTopColor },
        barH: activeBar.height,
        barBg: activeBar.backgroundImage,
        barOn: activeBar.opacity,
        barOff: inactiveBar.opacity,
      };
    });
    expect(chrome.fab.bg).toContain("linear-gradient");
    expect(chrome.fab.sh).not.toBe("none");
    expect(chrome.fab.ring).not.toBe("rgba(0, 0, 0, 0)");
    expect(chrome.barH).toBe("2px");
    expect(chrome.barBg).toContain("linear-gradient");
    expect(chrome.barOn).toBe("1");
    expect(chrome.barOff).toBe("0");
    fabs.push(chrome.fab);
  }
  expect(fabs[0]).toEqual(fabs[1]);
  expect(fabs[1]).toEqual(fabs[2]);

  // Bear star halos render warm light over the Bear stars (positive vs negative control)
  await page.goto(E2E_URL + "/");
  await page.waitForLoadState("networkidle");
  expect(await page.locator('[data-art="stars"] > i').count()).toBe(10);

  // Wave 2 (#778): coined brass selected day, thin gold ring on unselected today,
  // sculpted task checkboxes vs flat habit checkboxes, brass-rimmed dial with matte arcs
  const todayVisuals = await page.evaluate(() => {
    const selDay = getComputedStyle(document.querySelector('[data-slot="sky"] .day.sel b')!);
    const taskOpen = document.querySelector('[data-slot="twrap"]:not(.done) [data-slot="ring"] i');
    const habitBox = document.querySelector('[data-slot="habit-box"] i');
    const rim = document.querySelector('[data-slot="dial"] [data-ring="rim"]')!;
    const face = document.querySelector('[data-slot="dial"] [data-ring="face"]')!;
    const arc = document.querySelector('[data-slot="dial"] [data-ring="arc"]');
    return {
      selBg: selDay.backgroundImage,
      selSh: selDay.boxShadow,
      selWeight: selDay.fontWeight,
      taskSh: taskOpen ? getComputedStyle(taskOpen).boxShadow : null,
      taskTop: taskOpen ? getComputedStyle(taskOpen).borderTopColor : null,
      taskBottom: taskOpen ? getComputedStyle(taskOpen).borderBottomColor : null,
      habitSh: habitBox ? getComputedStyle(habitBox).boxShadow : null,
      rimStroke: rim.getAttribute("stroke"),
      rimWidth: getComputedStyle(rim).strokeWidth,
      faceFill: face.getAttribute("fill"),
      arcStroke: arc ? arc.getAttribute("stroke") : null,
    };
  });
  expect(todayVisuals.selBg).toContain("linear-gradient");
  expect(todayVisuals.selSh).toContain("inset");
  expect(todayVisuals.selWeight).toBe("600");
  if (todayVisuals.taskSh) {
    expect(todayVisuals.taskSh).toContain("inset");
    expect(todayVisuals.taskTop).not.toBe(todayVisuals.taskBottom);
  }
  if (todayVisuals.habitSh) expect(todayVisuals.habitSh).toBe("none");
  expect(todayVisuals.rimStroke).toMatch(/^url\(#.*metal\)$/);
  expect(todayVisuals.rimWidth).toBe("2px");
  expect(todayVisuals.faceFill).toMatch(/^url\(#.*depth\)$/);
  if (todayVisuals.arcStroke) expect(todayVisuals.arcStroke).not.toContain("url(");
  // Picking another day shows the thin gold ring on unselected today
  const otherDay = page.locator('[data-slot="sky"] .day:not(.today)').first();
  await otherDay.click();
  const unselectedToday = await page
    .locator('[data-slot="sky"] .day.today:not(.sel) b')
    .evaluate((el) => ({ sh: getComputedStyle(el).boxShadow, w: getComputedStyle(el).fontWeight }));
  expect(unselectedToday.sh).toContain("inset");
  expect(unselectedToday.w).toBe("600");
  await page.locator('[data-slot="sky"] .day.today').click();

  const meanRed = async (clip: { x: number; y: number; width: number; height: number }) => {
    const px = await redChannel(page, clip);
    return px.reduce((sum, v) => sum + v, 0) / px.length;
  };
  const starClip = { x: 140, y: 76, width: 36, height: 36 };
  const withHalo = await meanRed(starClip);
  const hideHalo = await page.addStyleTag({ content: '[data-art="stars"] { display: none; }' });
  const withoutHalo = await meanRed(starClip);
  await hideHalo.evaluate((el) => el.parentNode?.removeChild(el));
  expect(withHalo).toBeGreaterThan(withoutHalo + 3);

  // Swift wing shimmer on Projects renders light inside the Swift mask (positive vs negative control)
  await page.goto(E2E_URL + "/projects");
  await page.waitForLoadState("networkidle");
  const swiftClip = { x: 215, y: 20, width: 150, height: 95 };
  const freezeShimmer = await page.addStyleTag({
    content:
      '[data-art="swift-glint"] > i { animation: none !important; transform: translateX(27%) !important; }',
  });
  const withShimmer = await meanRed(swiftClip);
  const hideShimmer = await page.addStyleTag({
    content: '[data-art="swift-glint"] { display: none; }',
  });
  const withoutShimmer = await meanRed(swiftClip);
  await hideShimmer.evaluate((el) => el.parentNode?.removeChild(el));
  await freezeShimmer.evaluate((el) => el.parentNode?.removeChild(el));
  expect(withShimmer).toBeGreaterThan(withoutShimmer + 2);

  // Menu tiles in Atlas carry fine grain and shallow top-lit deboss
  await page.goto(E2E_URL + "/menu");
  await page.waitForLoadState("networkidle");
  const menuTile = await page
    .locator('[data-slot="menu-grid"] > *')
    .first()
    .evaluate((el) => {
      const s = getComputedStyle(el);
      return { bg: s.backgroundImage, sh: s.boxShadow };
    });
  expect(menuTile.bg).toContain("/art/grain-fine.png");
  expect(menuTile.sh).toContain("inset");

  await pickTheme(page, copy.settings.themeFrosted);
  await page.goto(E2E_URL + "/");
  await page.waitForLoadState("networkidle");
  expect(await shownArt()).toEqual(["treeline"]);
});
