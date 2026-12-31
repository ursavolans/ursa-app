// Day summary behind the panel of Today: a tap on the handle opens it, the panel stands at one of its two
// ends, past them only the panel gives way; the header stays fixed, the list scrolls inside the panel, the
// screen always opens with the summary closed, no pull-to-refresh on Today. WebKit, iPhone 390×844.
// The panel is a native scroll area (#740) and WebKit without iOS has no native touch: the tests hold the
// panel by its scroll place and check who gets a pull. How it feels under a finger is tried on a phone.
import { afterAll, beforeAll, beforeEach, expect, test } from "bun:test";
import { type Browser, type Page, webkit } from "playwright";
import type { MoodWord } from "../src/lib/day-state";
import { copy } from "./support/copy";
import { holdPanel, letGo, pulledBy, tapHandle, waitPanel } from "./support/pulldown";
import { saved, signIn } from "./support/session";

const BASE = process.env.E2E_URL ?? "http://127.0.0.1:3000";
const HOLD_MS = 500;

let browser: Browser;
let page: Page;
const errors: string[] = [];

/** Reset screen to a clean state so one failed test does not break subsequent ones (#386). */
async function resetToday() {
  await page.mouse.up().catch(() => {});
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(BASE + "/");
  await page.waitForLoadState("networkidle");
  await page.locator('[data-slot="parts"]').waitFor();
  await waitClosed();
}

beforeAll(async () => {
  browser = await webkit.launch();
  page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  page.on("pageerror", (e) => errors.push(e.message));
  await signIn(page);
  await page.locator('[data-slot="parts"]').waitFor();
}, 60_000);

beforeEach(resetToday);

afterAll(async () => {
  await browser?.close();
});

const grip = () => page.locator('[data-slot="summary-grip"]');
const scroller = () => page.locator('[data-slot="panel-scroll"]');
const pulled = () => pulledBy(page);

/** Summary is fully open: the panel stands right below it. */
async function waitOpen() {
  await waitPanel(page, true);
  await page.waitForFunction(() => {
    const inner = document.querySelector('[data-slot="summary-inner"]')!;
    const panel = document.querySelector('[data-slot="panel"]')!;
    const gap = panel.getBoundingClientRect().top - inner.getBoundingClientRect().bottom;
    return Math.abs(gap) < 1;
  });
}
const waitClosed = () => waitPanel(page, false);

/** Touch drag from (x, y) by dy downward (negative = upward) in steps, like on a phone. */
async function swipe(x: number, y: number, dy: number, steps = 10) {
  await page.evaluate(
    ({ x, y, dy, steps }) => {
      const target = document.elementFromPoint(x, y)!;
      const fire = (type: string, cy: number, down: boolean) => {
        const t = { identifier: 7, target, clientX: x, clientY: cy, pageX: x, pageY: cy };
        const e = new Event(type, { bubbles: true, cancelable: true });
        Object.defineProperty(e, "touches", { value: down ? [t] : [] });
        Object.defineProperty(e, "targetTouches", { value: down ? [t] : [] });
        Object.defineProperty(e, "changedTouches", { value: [t] });
        target.dispatchEvent(e);
      };
      fire("touchstart", y, true);
      for (let i = 1; i <= steps; i++) fire("touchmove", y + (dy * i) / steps, true);
      fire("touchend", y + dy, false);
    },
    { x, y, dy, steps },
  );
}

test("tap handle opens summary with real data; Escape closes", async () => {
  await tapHandle(page, copy.summary.showButton);
  const sum = page.getByRole("region", { name: copy.summary.regionLabel });
  await waitOpen();
  expect(await grip().getAttribute("aria-expanded")).toBe("true");
  // Only the photo of the day and the time by sphere, with no tiles (#537)
  expect(await sum.locator('[data-slot="sum-tile"]').count()).toBe(0);
  expect(await sum.locator('[data-slot="sum-photo"]').isVisible()).toBe(true);
  expect(await sum.locator('[data-slot="sum-total"]').textContent()).toMatch(/tracked$/);
  // The horizon divides them: photo above the shore, time on the water
  const at = await sum.evaluate((el) => {
    const box = (s: string) => el.querySelector(s)!.getBoundingClientRect();
    return {
      water: document.querySelector('[data-art="treeline"]')!.getBoundingClientRect().bottom,
      photo: box('[data-slot="sum-photo"]').bottom,
      total: box('[data-slot="sum-total"]').top,
    };
  });
  expect(at.photo).toBeLessThan(at.water);
  expect(at.total).toBeGreaterThan(at.water);

  await grip().focus();
  await page.keyboard.press("Escape");
  await waitClosed();
}, 30_000);

test("on the way the glass and the stems do not change; let go, the panel takes the nearer end (#740)", async () => {
  await holdPanel(page, 0.6);
  expect(await pulled()).toBeGreaterThan(100);
  const moving = await page.evaluate(() => {
    const inner = document.querySelector('[data-slot="summary-inner"]') as HTMLElement;
    const panel = document.querySelector('[data-slot="panel"]') as HTMLElement;
    const blur =
      getComputedStyle(panel).backdropFilter ||
      (getComputedStyle(panel) as CSSStyleDeclaration & { webkitBackdropFilter: string })
        .webkitBackdropFilter;
    const at = (name: string) => {
      const r = document.querySelector(`[data-slot="${name}"]`)!.getBoundingClientRect();
      return [r.x, r.y, r.width, r.height].map(Math.round);
    };
    return {
      opacity: getComputedStyle(inner).opacity,
      blur,
      stems: ["sky-plants", "sky-front"].map(at),
      stemsInGlass: ["glass-far", "glass-near", "glass-front"].map(at),
    };
  });
  expect(moving.opacity).toBe("1");
  expect(moving.blur).not.toBe("none");
  // The stems behind and in front of the glass stay on the stems of the landscape (#678)
  const stem = moving.stems[0]!;
  expect(stem[3]).toBeGreaterThan(0);
  for (const at of [...moving.stems, ...moving.stemsInGlass]) expect(at).toEqual(stem);
  await letGo(page);
  await waitOpen();
  expect(await grip().getAttribute("aria-expanded")).toBe("true");

  await holdPanel(page, 0.25);
  await letGo(page);
  await waitClosed();
  expect(await pulled()).toBe(0);
}, 30_000);

test("a tap brings the panel to its end also when its scroll is stopped on the way (#740)", async () => {
  // Something that comes into view or takes the focus stops a smooth scroll where it is. The test stops it
  // in the middle by itself: with dropped frames the panel can pass its way without one event there (#837).
  // Without snapping the panel stays where it was stopped, unless the application brings it to its end
  const stopHalfway = () =>
    page.locator('[data-slot="pull-track"]').evaluate((el) => {
      const way = el.scrollHeight - el.clientHeight;
      (el as HTMLElement).style.scrollSnapType = "none";
      document.querySelector<HTMLElement>('[data-slot="summary-grip"]')!.click();
      el.scrollTo({ top: way / 2, behavior: "instant" });
      return el.scrollTop / way;
    });
  expect(await stopHalfway()).toBeCloseTo(0.5, 1);
  await waitOpen();
  expect(await pulled()).toBeGreaterThan(100);
  await letGo(page);
  expect(await stopHalfway()).toBeCloseTo(0.5, 1);
  await waitClosed();
  expect(await pulled()).toBeLessThan(1);
  await letGo(page);
}, 30_000);

test("the summary and its veil appear on the way of the panel, also with Reduce Motion (#740)", async () => {
  const shown = (slot: string) =>
    page.locator(`[data-slot="${slot}"]`).evaluate((el) => Number(getComputedStyle(el).opacity));
  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    await page.emulateMedia({ reducedMotion });
    await resetToday();
    expect(await shown("summary-box")).toBe(1);
    expect(await shown("pull-veil")).toBe(0);
    await holdPanel(page, 0.07);
    expect(await shown("summary-box")).toBe(1);
    expect(await shown("pull-veil")).toBeGreaterThan(0.3);
    expect(await shown("pull-veil")).toBeLessThan(0.8);
    await holdPanel(page, 1);
    for (const slot of ["summary-box", "pull-veil"]) expect(await shown(slot)).toBe(1);
  }
  await page.emulateMedia({ reducedMotion: null });
}, 30_000);

/** Moves the panel past an end by `by` px, as a pull does on a phone: down past the open summary, or up
 *  past the closed place. */
async function pastEnd(end: "open" | "closed", by: number) {
  const shift =
    end === "open"
      ? `[data-slot="pull-space"]{box-sizing:content-box;padding-bottom:${by}px}[data-slot="pull-clip"]{margin-top:${by}px}`
      : `[data-slot="pull-track"]>[data-slot="panel"]{margin-bottom:${by}px}`;
  const style = await page.addStyleTag({
    content: `[data-slot="pull-track"]{scroll-snap-type:none!important}${shift}`,
  });
  await page
    .locator('[data-slot="pull-track"]')
    .evaluate((el, end) => (el.scrollTop = end === "open" ? 0 : el.scrollHeight), end);
  await page.waitForTimeout(150);
  return () => style.evaluate((el) => el.parentNode?.removeChild(el));
}
const topOf = (selector: string) =>
  page.locator(selector).evaluate((el) => Math.round(el.getBoundingClientRect().top));

test("past the open end only the panel gives way, what lies behind stands still (#740)", async () => {
  const behind = ['[data-main="today"] h1', '[data-slot="days"]', '[data-slot="summary-box"]'];
  const places = async () => {
    const at: number[] = [];
    for (const selector of [...behind, '[data-slot="window-light"]'])
      at.push(await topOf(selector));
    return at;
  };
  await tapHandle(page, copy.summary.showButton);
  await waitOpen();
  const before = await places();
  const panel = await topOf('[data-slot="panel"]');
  const back = await pastEnd("open", 120);
  expect(await topOf('[data-slot="panel"]')).toBe(panel + 120);
  expect(await places()).toEqual(before);
  // The veil goes on under the summary down to the panel
  const veil = (await page.locator('[data-slot="pull-veil"]').boundingBox())!;
  expect(veil.y + veil.height).toBeGreaterThan(panel + 120);
  await back();
}, 30_000);

test("a closed panel that rises past its place goes over the header, without a gap below (#740)", async () => {
  const strip = (await page.locator('[data-slot="days"] .day.sel').boundingBox())!;
  const owner = () =>
    page.evaluate(
      ([x, y]) =>
        document
          .elementFromPoint(x!, y!)
          ?.closest('[data-slot="panel"], [data-slot="sky"]')
          ?.getAttribute("data-slot"),
      [strip.x + strip.width / 2, strip.y + strip.height / 2] as const,
    );
  expect(await owner()).toBe("sky");
  const back = await pastEnd("closed", 100);
  expect(await owner()).toBe("panel");
  const panel = (await page.locator('[data-slot="panel"]').boundingBox())!;
  const bar = (await page.locator('[data-slot="navdock"]').boundingBox())!;
  expect(panel.y + panel.height).toBeGreaterThan(bar.y);
  await back();
}, 30_000);

test("header stays fixed: list scrolls inside panel, not page", async () => {
  const head = page.getByRole("heading", { level: 1 });
  // Lower than a phone, so that the fictitious list is always longer than its room
  await page.setViewportSize({ width: 390, height: 664 });
  const before = (await head.boundingBox())!.y;
  const room = await scroller().evaluate((el) => el.scrollHeight - el.clientHeight);
  expect(room).toBeGreaterThan(100);
  await scroller().evaluate((el) => (el.scrollTop = 200));
  await page.waitForTimeout(100);
  expect((await head.boundingBox())!.y).toBe(before);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  expect(
    await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight),
  ).toBeLessThanOrEqual(0);
  await scroller().evaluate((el) => (el.scrollTop = 0));
}, 30_000);

test("a pull belongs to the panel while the summary is open, to the list otherwise (#740)", async () => {
  const list = () =>
    scroller().evaluate((el) => {
      const style = getComputedStyle(el);
      return { scrolls: style.overflowY, handsOver: style.overscrollBehaviorY };
    });
  // A closed panel: the list scrolls, and at its top it hands the pull over to the panel
  expect(await list()).toEqual({ scrolls: "auto", handsOver: "auto" });
  await scroller().evaluate((el) => (el.scrollTop = 200));
  const place = await scroller().evaluate((el) => el.scrollTop);
  expect(place).toBeGreaterThan(50);
  await tapHandle(page, copy.summary.showButton);
  await waitOpen();
  // An open one: a finger on the list moves the panel, the list keeps its place
  expect((await list()).scrolls).toBe("hidden");
  expect(await scroller().evaluate((el) => el.scrollTop)).toBe(place);
  await tapHandle(page, copy.summary.hideButton);
  await waitClosed();
  expect((await list()).scrolls).toBe("auto");
  expect(await scroller().evaluate((el) => el.scrollTop)).toBe(place);
}, 30_000);

test("a summary longer than its room scrolls by itself, the handle stays above the bar (#740)", async () => {
  await page.locator('[data-slot="summary-inner"]').evaluate((el) => {
    const rows = document.createElement("div");
    rows.style.height = "900px";
    el.append(rows);
  });
  await tapHandle(page, copy.summary.showButton);
  await waitPanel(page, true);
  const box = page.locator('[data-slot="summary-box"]');
  expect(await box.evaluate((el) => getComputedStyle(el).overflowY)).toBe("auto");
  expect(await box.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeGreaterThan(100);
  const row = (await page.locator('[data-slot="day-tabs"]').boundingBox())!;
  const bar = (await page.locator('[data-slot="navdock"]').boundingBox())!;
  expect(row.y + row.height).toBeLessThanOrEqual(bar.y + 1);
}, 30_000);

test("no pull-to-refresh on Today", async () => {
  const head = (await page.getByRole("heading", { level: 1 }).boundingBox())!;
  await swipe(head.x + head.width / 2, head.y + head.height / 2, 200);
  await page.waitForTimeout(100);
  expect(await page.locator('[data-slot="ptr"]').getAttribute("data-on")).toBeNull();
}, 30_000);

test("Today opens with the summary closed: after another section, Back and a reload (#722)", async () => {
  const open = async () => {
    await tapHandle(page, copy.summary.showButton);
    await waitOpen();
  };
  const closed = async () => {
    await page.locator('[data-slot="parts"]').waitFor();
    await waitClosed();
    expect(await pulled()).toBe(0);
  };
  const section = (name: string) =>
    page.locator('[data-slot="navdock"]').getByRole("link", { name, exact: true });

  await open();
  await section(copy.nav.projects).click();
  await page.locator('[data-main="projects"]').waitFor();
  await section(copy.nav.today).click();
  await closed();

  await open();
  await section(copy.nav.projects).click();
  await page.locator('[data-main="projects"]').waitFor();
  await page.goBack();
  await closed();

  await open();
  await page.reload();
  await page.waitForLoadState("networkidle");
  await closed();
}, 30_000);

test("dragging a task auto-scrolls the list near edges", async () => {
  const card = page.locator('[data-slot="twrap"]').first();
  // Compare order by id: project and minutes on the card load after the title
  const firstId = () => page.locator('[data-slot="twrap"]').first().getAttribute("data-id");
  const before = await firstId();
  const b = (await card.boundingBox())!;
  const x = b.x + b.width / 2;
  const y0 = b.y + b.height / 2;
  const list = (await scroller().boundingBox())!;
  const dock = (await page.locator('[data-slot="navdock"]').boundingBox())!;

  await page.mouse.move(x, y0);
  await page.mouse.down();
  await page.waitForTimeout(HOLD_MS);
  await page.waitForFunction(() => document.querySelector('[data-slot="twrap"].is-drag') != null);

  // Near bottom edge (above bottom bar) — list scrolls down, task stays under the pointer
  await page.mouse.move(x, dock.y - 8, { steps: 8 });
  await page.waitForFunction(() => {
    const s = document.querySelector('[data-slot="panel-scroll"]') as HTMLElement;
    return s.scrollTop + s.clientHeight >= s.scrollHeight - 1;
  });
  const dragged = (await page.locator('[data-slot="twrap"].is-drag').boundingBox())!;
  expect(Math.abs(dragged.y + dragged.height / 2 - (dock.y - 8))).toBeLessThan(40);

  // Near top edge — back up, then drop where picked up: nothing changes
  await page.mouse.move(x, list.y + 8, { steps: 8 });
  await page.waitForFunction(
    () => (document.querySelector('[data-slot="panel-scroll"]') as HTMLElement).scrollTop === 0,
  );
  await page.mouse.move(x, y0, { steps: 4 });
  await page.mouse.up();
  await page.waitForFunction(() => document.querySelector('[data-slot="twrap"].is-drag') == null);
  expect(await firstId()).toBe(before);
}, 30_000);

test("open summary fits completely, cards not clipped", async () => {
  // iPhone 16 Pro excluding status bar and home indicator (874 − 62 − 34)
  await page.setViewportSize({ width: 402, height: 778 });
  await tapHandle(page, copy.summary.showButton);
  await waitOpen();
  const cut = await page
    .locator('[data-slot="summary-box"]')
    .evaluate((el) => el.scrollHeight - el.clientHeight);
  expect(cut).toBeLessThanOrEqual(0);
  await grip().focus();
  await page.keyboard.press("Escape");
  await waitClosed();
  await page.setViewportSize({ width: 390, height: 844 });
}, 30_000);

test("day state: pick mood and energy beside photo, persist across reload, and clear (#537)", async () => {
  const mood = "Calm";
  const energy = "7";
  await tapHandle(page, copy.summary.showButton);
  await waitOpen();
  // A value that is not chosen yet is a slot, like the photo (#819)
  const slots = page.locator('[data-slot="sum-slot"]');
  expect(await slots.allTextContents()).toEqual(["+Mood", "+Energy"]);
  expect(await page.locator('[data-slot="sum-state"] svg').count()).toBe(0);

  await page.locator('[data-slot="sum-state"]').click();
  const sheet = page.locator('[data-slot="daystate-sheet"]');
  const moodButton = sheet.locator('[data-slot="daystate-moods"] button', { hasText: mood });
  const energyButton = sheet
    .locator('[data-slot="daystate-energy"] button', { hasText: energy })
    .first();
  await sheet.waitFor();
  await saved(page, "moodLabel", () => moodButton.click());
  await page.waitForFunction(
    () => document.querySelectorAll('[data-slot="sum-slot"]').length === 1,
  );
  expect(await slots.allTextContents()).toEqual(["+Energy"]);
  await saved(page, "energy", () => energyButton.click());
  await page.getByRole("button", { name: copy.common.close }).click();
  await sheet.waitFor({ state: "hidden" });

  expect(await page.locator('[data-slot="sum-mood"]').textContent()).toBe(mood);
  expect(await page.locator('[data-slot="sum-energy"]').textContent()).toContain("7 / 10");
  // Chosen values lie on the landscape as text; one chevron says that they can be changed
  expect(await slots.count()).toBe(0);
  expect(await page.locator('[data-slot="sum-state"] svg').count()).toBe(1);

  await page.reload();
  await page.waitForLoadState("networkidle");
  await tapHandle(page, copy.summary.showButton);
  await waitOpen();
  expect(await page.locator('[data-slot="sum-mood"]').textContent()).toBe(mood);
  expect(await page.locator('[data-slot="sum-energy"]').textContent()).toContain("7 / 10");

  // Clear state again so seed stays clean
  await page.locator('[data-slot="sum-state"]').click();
  await sheet.waitFor();
  await saved(page, "moodLabel", () => moodButton.click());
  await saved(page, "energy", () => energyButton.click());
  await page.getByRole("button", { name: copy.common.close }).click();
  await sheet.waitFor({ state: "hidden" });
  expect(await slots.count()).toBe(2);

  await grip().focus();
  await page.keyboard.press("Escape");
  await waitClosed();
}, 30_000);

test("the answer to a quick edit does not take back the edits after it (#833)", async () => {
  await tapHandle(page, copy.summary.showButton);
  await waitOpen();
  await page.locator('[data-slot="sum-state"]').click();
  const sheet = page.locator('[data-slot="daystate-sheet"]');
  await sheet.waitFor();
  const mood = (word: MoodWord) =>
    sheet.locator('[data-slot="daystate-moods"] button', { hasText: word });
  const calm = mood("Calm");
  const tired = mood("Tired");
  const level = String(7);
  const seven = sheet.locator('[data-slot="daystate-energy"] button', { hasText: level }).first();
  const pressed = (b: typeof calm) => b.getAttribute("aria-pressed");

  // The writes go out one after another; each waits here for its turn
  const gates = [0, 1, 2].map(() => Promise.withResolvers<void>());
  const sent = [0, 1, 2].map(() => Promise.withResolvers<void>());
  let writes = 0;
  await page.route("**/_serverFn/**", async (route) => {
    if (route.request().method() !== "POST") return route.continue();
    const n = writes++;
    sent[n]?.resolve();
    await gates[n]?.promise;
    await route.continue();
  });

  await calm.click();
  await sent[0]!.promise;
  await seven.click();
  gates[0]!.resolve();
  // The second write leaves once the first answer is on the screen
  await sent[1]!.promise;
  expect(await pressed(calm)).toBe("true");
  expect(await pressed(seven)).toBe("true");

  // An edit made at this moment is based on the shown row: the energy must not be lost with it
  await tired.click();
  gates[1]!.resolve();
  await sent[2]!.promise;
  expect(await pressed(tired)).toBe("true");
  await saved(page, "Tired", async () => gates[2]!.resolve());
  await page.unroute("**/_serverFn/**");

  await page.reload();
  await page.waitForLoadState("networkidle");
  await tapHandle(page, copy.summary.showButton);
  await waitOpen();
  expect(await page.locator('[data-slot="sum-mood"]').textContent()).toBe("Tired");
  expect(await page.locator('[data-slot="sum-energy"]').textContent()).toContain("7 / 10");

  // Clear the state again
  await page.locator('[data-slot="sum-state"]').click();
  await sheet.waitFor();
  await saved(page, "moodLabel", () => tired.click());
  await saved(page, "energy", () => seven.click());
  await page.getByRole("button", { name: copy.common.close }).click();
  await sheet.waitFor({ state: "hidden" });
}, 30_000);

test("+ Photo opens the picker at once; the photo appears in its place while it is saved (#830)", async () => {
  await tapHandle(page, copy.summary.showButton);
  await waitOpen();
  const slot = page.locator('[data-slot="sum-photo"]');
  const box = (await slot.boundingBox())!;
  // The whole place, up to its corners
  for (const [x, y] of [
    [box.x + box.width / 2, box.y + box.height / 2],
    [box.x + 8, box.y + 8],
  ] as const) {
    const chooser = page.waitForEvent("filechooser");
    await page.touchscreen.tap(x, y);
    await chooser;
    expect(await page.getByRole("dialog").count()).toBe(0);
  }

  // The save fails after a while: the photo is there meanwhile, then the place is empty again
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/_serverFn/**", async (route) => {
    if (route.request().method() !== "POST") return route.continue();
    await held;
    await route.abort();
  });
  await slot.getByLabel(copy.summary.newPhoto).setInputFiles({
    name: "fictitious-lost.png",
    mimeType: "image/png",
    buffer: Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAAFklEQVR4nGN4/+IOSYhhVMOohuGrAQBsDrMf9OsywwAAAABJRU5ErkJggg==",
      "base64",
    ),
  });
  const photo = page.locator('[data-slot="sum-photo"][data-saving] img');
  await photo.waitFor();
  expect(await photo.evaluate((el) => getComputedStyle(el).filter)).toContain("blur");
  release();
  await photo.waitFor({ state: "detached" });
  await page.locator('[data-slot="sum-photo"][data-empty]').waitFor();
  await page.unroute("**/_serverFn/**");
}, 30_000);

test("the mood and the energy stand at the upper edge of the photo (#830)", async () => {
  await tapHandle(page, copy.summary.showButton);
  await waitOpen();
  const top = (selector: string) =>
    page.locator(selector).evaluate((el) => el.getBoundingClientRect().top);
  expect(
    Math.abs(
      (await top('[data-slot="sum-slot"]:first-child')) - (await top('[data-slot="sum-photo"]')),
    ),
  ).toBeLessThan(0.5);
}, 30_000);

test("no page errors", () => {
  expect(errors).toEqual([]);
});
