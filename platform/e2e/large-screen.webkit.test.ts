// Large screen (#525): an iPad in both positions and the windows around its limits, with real touches.
// Frosted Light only; Celestial Atlas keeps the phone column.
import { afterAll, beforeAll, expect, test } from "bun:test";
import type { Locator, Page } from "playwright";
import { addDays, today } from "~/lib/dates";
import { currentPart } from "~/lib/large-screen";
import { copy } from "./support/copy";
import { redChannel } from "./support/pixels";
import {
  type AppSession,
  DEFAULT_VIEWPORT,
  E2E_URL,
  openApp,
  untilLaidOut,
} from "./support/session";

const LANDSCAPE = { width: 1180, height: 820 };
const PORTRAIT = { width: 820, height: 1180 };

let session: AppSession;
let page: Page;
const asked: string[] = [];

beforeAll(async () => {
  // Reduce Motion: the landscape stands still, so two pictures of it can be compared
  session = await openApp({ hasTouch: true, reducedMotion: "reduce" });
  page = session.page;
  page.on("request", (r) => asked.push(r.url()));
}, 60_000);

afterAll(async () => {
  await session?.close();
});

const list = () => page.getByRole("navigation", { name: copy.largeScreen.list });
const summary = () => page.locator('[data-slot="day-summary"]');
const row = (title: string) => list().getByRole("link").filter({ hasText: title });
const tab = (name: string) =>
  page.getByRole("navigation", { name: copy.nav.label }).getByRole("link", { name });

async function tapAt(target: Locator) {
  const box = (await target.boundingBox())!;
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
}

/** Chooses one of the five modes in their menu */
async function chooseMode(name: string) {
  await tapAt(page.locator('[data-slot="group-menu"]'));
  await page.getByRole("menuitemradio", { name, exact: true }).tap();
  await page.getByRole("button", { name: copy.today.groupingMenu(name) }).waitFor();
}

/** left, right, top, bottom of the three parts of the shell. The glass goes on behind the bottom bar, so
 *  its bottom is the one that is seen; Menu paints it behind its tiles, which end above the shelf */
const boxes = () =>
  page.evaluate(() => {
    const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
    const dock = box('[data-slot="navdock"]');
    const at = (r: DOMRect, bottom = r.bottom) =>
      [r.left, r.right, r.top, Math.min(bottom, dock.top)].map(Math.round);
    const menu = document.querySelector<HTMLElement>('[data-main="menu"]');
    const glass = menu && getComputedStyle(menu, "::after");
    return {
      list: at(box('[data-slot="ls-list"]')),
      surface: glass
        ? at(
            box('[data-slot="menu-sections"]'),
            box('[data-slot="menu-sections"]').top + parseFloat(glass.height),
          )
        : at(box('[data-slot="panel"], [data-slot="sec-panel"]')),
      dock: [dock.left, dock.right, dock.top, dock.bottom].map(Math.round),
    };
  });

async function open(path: string, size: { width: number; height: number }) {
  await page.setViewportSize(size);
  await page.goto(E2E_URL + path);
  await page.waitForLoadState("networkidle");
  await untilLaidOut(page);
}

test("a phone has no list and no page of a project, and does not load them", async () => {
  await open("/", DEFAULT_VIEWPORT);
  expect(await list().count()).toBe(0);
  expect(await page.locator('[data-slot="summary-grip"]').count()).toBe(1);
  await page.getByRole("link", { name: copy.nav.projects }).tap();
  await page.locator("[data-project-card]").first().tap();
  await page.waitForURL(/\/projects\/.+/);
  await page.getByRole("button", { name: copy.projects.tabs.history }).waitFor();
  await page.waitForLoadState("networkidle");
  expect(asked.filter((url) => /large-shell|project-page/.test(url))).toEqual([]);
});

test("landscape and portrait: the shell stands on the same place on every route, the glass reaches the bar", async () => {
  for (const [size, expected] of [
    [
      LANDSCAPE,
      {
        list: [20, 358, 100, 756],
        surface: [370, 1160, 100, 756],
        dock: [0, 1180, 756, 820],
      },
    ],
    [
      PORTRAIT,
      {
        list: [20, 800, 1043, 1116],
        surface: [20, 800, 172, 1116],
        dock: [0, 820, 1116, 1180],
      },
    ],
  ] as const) {
    for (const path of ["/", "/projects", "/spheres", "/menu", "/notes", "/habits", "/shopping"]) {
      await open(path, size);
      await list().waitFor();
      expect({ path, ...(await boxes()) }).toEqual({ path, ...expected } as never);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(size.width);
    }
  }
}, 120_000);

test("windows below the limit and a phone on its side keep the phone column", async () => {
  await open("/", LANDSCAPE);
  await list().waitFor();
  for (const size of [
    { width: 743, height: 900 },
    { width: 874, height: 402 },
    { width: 1180, height: 599 },
  ]) {
    await page.setViewportSize(size);
    await list().waitFor({ state: "detached" });
    const app = (await page.locator('[data-slot="app"]').boundingBox())!;
    expect(app.width).toBe(440);
    expect(await page.locator('[data-slot="summary-grip"]').count()).toBe(1);
  }
  await page.setViewportSize({ width: 744, height: 600 });
  await list().waitFor();
}, 60_000);

test("the list opens Today and projects, the landscape does not change", async () => {
  await open("/", LANDSCAPE);
  const { garden } = copy.seed.projects;
  const today_ = row(copy.today.title);
  await today_.getByText(copy.largeScreen.left).waitFor();
  expect(await today_.getAttribute("aria-current")).toBe("page");

  // Beside the panels: sky above the waterline, lake under it
  const edge = { x: 0, y: 110, width: 16, height: 630 };
  await page.waitForTimeout(1500);
  const before = await redChannel(page, edge);
  await tapAt(row(garden));
  await page.waitForURL(/\/projects\/.+/);
  await page.getByRole("heading", { name: garden }).first().waitFor();
  expect(await row(garden).getAttribute("aria-current")).toBe("page");
  expect(await today_.getAttribute("aria-current")).toBeNull();
  await page.waitForTimeout(500);
  const after = await redChannel(page, edge);
  const changed = after.filter((v, i) => Math.abs(v - before[i]!) > 6).length;
  expect(changed / after.length).toBeLessThan(0.01);
  // The picture is there: one color would be the same on both routes as well
  expect(Math.max(...before) - Math.min(...before)).toBeGreaterThan(60);

  await tapAt(today_);
  await page.waitForURL(E2E_URL + "/");
}, 60_000);

test("from project to project Back does not walk through those that were looked at", async () => {
  await open("/projects", LANDSCAPE);
  const { garden, course } = copy.seed.projects;
  await page.locator('[data-slot="pshelf"]').first().tap();
  await page
    .locator('[data-slot="pshelf-row"]')
    .getByRole("button", { name: course })
    .first()
    .tap();
  await page.getByRole("heading", { name: course }).first().waitFor();
  // A frozen project is not in the list, so no row is chosen
  expect(await list().locator('[aria-current="page"]').count()).toBe(0);
  await tapAt(row(garden));
  await page.getByRole("heading", { name: garden }).first().waitFor();
  await page.getByRole("button", { name: copy.projects.back, exact: true }).tap();
  await page.waitForURL(E2E_URL + "/projects");
}, 60_000);

test("the header of Today tells about the shown day, other screens have no summary", async () => {
  await open("/", LANDSCAPE);
  const total = summary().locator('[data-slot="sum-total"]');
  await total
    .locator("b")
    .filter({ hasNotText: /^0 min$/ })
    .waitFor();
  expect(await page.locator('[data-main="today"] [data-slot="summary-grip"]').count()).toBe(0);
  await page.locator(`[data-slot="days"] [data-d="${addDays(today(), 1)}"]`).tap();
  await total
    .locator("b")
    .filter({ hasText: /^0 min$/ })
    .waitFor();
  // Nothing to open
  expect(
    await summary()
      .getByRole("button", { name: /tracked/ })
      .count(),
  ).toBe(0);
  await tapAt(tab(copy.nav.projects));
  await page.waitForURL(E2E_URL + "/projects");
  await summary().waitFor({ state: "detached" });
}, 60_000);

test("the time opens its spheres and tasks under the total; outside and Escape close them", async () => {
  for (const size of [LANDSCAPE, PORTRAIT]) {
    await open("/", size);
    const total = summary().locator('button[data-slot="sum-total"]');
    await total.waitFor();
    const details = page.getByRole("dialog", { name: copy.largeScreen.time });
    for (const close of [
      () => page.keyboard.press("Escape"),
      () => page.touchscreen.tap(size.width / 2, size.height - 200),
    ]) {
      await tapAt(total);
      await details.getByText(copy.seed.spheres.home, { exact: true }).waitFor();
      await page.waitForTimeout(300);
      const [box, at] = [(await details.boundingBox())!, (await total.boundingBox())!];
      expect(box.y).toBeGreaterThanOrEqual(at.y + at.height);
      expect(Math.abs(box.x + box.width - at.x - at.width)).toBeLessThanOrEqual(1);
      expect(box.x).toBeGreaterThanOrEqual(24);
      await close();
      await details.waitFor({ state: "detached" });
    }
  }
}, 60_000);

test("no title of a day reaches the photo, the mood starts at its top", async () => {
  for (const size of [
    LANDSCAPE,
    { width: 1024, height: 768 },
    { width: 1133, height: 660 },
    PORTRAIT,
  ]) {
    await open("/", size);
    await summary().waitFor();
    for (let i = -4; i <= 4; i++) {
      await page
        .locator(`[data-slot="days"] [data-d="${addDays(today(), i)}"]`)
        .evaluate((el: HTMLElement) => el.click());
      const gap = await page.evaluate(() => {
        const text = document.createRange();
        text.selectNodeContents(document.querySelector('[data-main="today"] h1')!);
        const date = document.querySelector('[data-slot="date-btn"]')!.getBoundingClientRect();
        const photo = document.querySelector('[data-slot="sum-photo"]')!.getBoundingClientRect();
        const end = Math.max(text.getBoundingClientRect().right, date.right);
        return Math.max(photo.left - end, photo.top - date.bottom);
      });
      // The touch area of the date reaches 12 past its text
      expect(gap).toBeGreaterThanOrEqual(12);
      // Level with the top of the photo, with and without the line about the tasks
      const [photo, state] = [
        (await summary().locator('[data-slot="sum-photo"]').boundingBox())!,
        (await summary().locator('[data-slot="sum-state"]').boundingBox())!,
      ];
      expect(Math.abs(state.y - photo.y)).toBeLessThanOrEqual(2);
    }
  }
}, 60_000);

test("an open summary of Projects stays beside the list, the panel keeps to the surface", async () => {
  await open("/projects", LANDSCAPE);
  await page.locator('[data-slot="summary-grip"]').tap();
  await page.locator('[data-slot="summary-box"][data-open]').waitFor();
  await page.waitForTimeout(500);
  const at = await page.evaluate(() => {
    const box = (s: string) => document.querySelector(s)!.getBoundingClientRect();
    return {
      summary: box('[data-slot="summary-box"]'),
      title: box("[data-main] h1").left,
    };
  });
  expect(Math.round(at.summary.left)).toBe(370);
  expect(Math.round(at.summary.right)).toBe(1160);
  // The title stands over the list
  expect(at.title).toBe(24);
  expect(
    await page.evaluate(() =>
      document.elementFromPoint(100, 130)?.closest('[data-slot="ls-list"]'),
    ),
  ).not.toBeNull();
}, 60_000);

// Safari on an iPad cuts also what is fixed at the edge of a scroll area; the browsers of these tests do not,
// so the places are compared instead of the picture (#875)
test("no scroll area cuts the header", async () => {
  for (const size of [LANDSCAPE, PORTRAIT, { width: 1133, height: 660 }])
    for (const path of ["/", "/projects", "/spheres"]) {
      await open(path, size);
      const cut = await page.locator('[data-main] [data-slot="sky"]').evaluate((sky) => {
        const out: string[] = [];
        // The strip of the days holds other weeks beside the shown one, so only its own box counts
        const marks = [...sky.querySelectorAll("h1, h1 ~ *, [data-slot]")].filter(
          (el) => !el.parentElement!.closest('[data-slot="days"]'),
        );
        for (const el of marks) {
          const box = el.getBoundingClientRect();
          for (let up = sky.parentElement; up; up = up.parentElement) {
            if (getComputedStyle(up).overflowX === "visible") continue;
            const edge = up.getBoundingClientRect();
            if (box.left < edge.left - 1 || box.right > edge.right + 1)
              out.push(`${el.getAttribute("data-slot") ?? el.tagName} by ${up.dataset.slot}`);
          }
        }
        return out;
      });
      expect([path, size.width, cut]).toEqual([path, size.width, []]);
    }
}, 60_000);

test("one menu holds the five modes and marks the chosen one", async () => {
  await open("/", LANDSCAPE);
  const { parts, projects, spheres, now, timeline } = copy.today.groupModes;
  await chooseMode(spheres);
  await page.locator('[data-slot="parts"][data-mode="spheres"]').waitFor();
  await tapAt(page.locator('[data-slot="group-menu"]'));
  const items = page.getByRole("menuitemradio");
  expect(await items.allInnerTexts()).toEqual([parts, projects, spheres, now, timeline]);
  expect(
    await page.getByRole("menuitemradio", { name: spheres }).getAttribute("aria-checked"),
  ).toBe("true");
  const menu = (await page.getByRole("menu").boundingBox())!;
  const surface = (await page.locator('[data-slot="panel"]').boundingBox())!;
  expect(menu.x).toBeGreaterThanOrEqual(surface.x);
  await page.keyboard.press("Escape");
  await items.first().waitFor({ state: "detached" });
  await chooseMode(parts);
}, 60_000);

test("only the current part of today is marked", async () => {
  await open("/", LANDSCAPE);
  const marked = page.locator('[data-slot="part"][aria-current="time"]');
  await marked.waitFor({ state: "attached" });
  expect(await marked.count()).toBe(1);
  expect(await marked.getAttribute("data-g")).toBe(currentPart(today(), Date.now()));
  await page.locator(`[data-slot="days"] [data-d="${addDays(today(), 1)}"]`).tap();
  await marked.waitFor({ state: "detached" });
}, 60_000);

test("the timer and the way back to Now lie over the surface, never over the bar", async () => {
  // A low window leaves Timeline something to scroll
  await open("/", { width: 1133, height: 660 });
  await chooseMode(copy.today.groupModes.timeline);
  await page
    .locator('[data-slot="parts"], [data-slot="timeline"]')
    .first()
    .evaluate((el) => {
      (el as HTMLElement).style.paddingBottom = "60vh";
    });
  await page
    .locator('[data-slot="panel-scroll"]')
    .evaluate((el) => (el.scrollTop = el.scrollHeight));
  const way = page.locator('[data-slot="tl-now-pill"]');
  await way.waitFor();
  const surface = (await page.locator('[data-slot="panel"]').boundingBox())!;
  const end = (await page.locator('[data-slot="navdock"]').boundingBox())!.y;
  const at = (await way.boundingBox())!;
  expect(Math.abs(at.x + at.width / 2 - (surface.x + surface.width / 2))).toBeLessThanOrEqual(1);
  expect(at.y + at.height).toBeLessThan(end);
  await way.tap();
  await way.waitFor({ state: "detached" });
  await chooseMode(copy.today.groupModes.parts);

  await page.locator('[data-slot="row-timer"]').first().tap();
  const timer = page.locator('[data-slot="timer-pill"]');
  await timer.waitFor();
  await page.waitForTimeout(500);
  const box = (await timer.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(surface.x);
  expect(box.x + box.width).toBeLessThanOrEqual(surface.x + surface.width);
  expect(box.y + box.height).toBeLessThan(end);
  // Under 5 seconds nothing is recorded
  await timer.getByRole("button", { name: copy.timer.stopAndSave }).tap();
  await timer.waitFor({ state: "detached" });
}, 60_000);

test("Celestial Atlas keeps the phone column", async () => {
  await open("/", LANDSCAPE);
  await list().waitFor();
  await page.evaluate(() => (document.documentElement.dataset.skin = "atlas"));
  await list().waitFor({ state: "detached" });
  expect((await page.locator('[data-slot="app"]').boundingBox())!.width).toBe(440);
  await page.evaluate(() => (document.documentElement.dataset.skin = "frosted"));
  await list().waitFor();
  expect(session.errors).toEqual([]);
}, 60_000);
