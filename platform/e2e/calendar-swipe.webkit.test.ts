// #817: a swipe leads from Today to the calendar and back. WebKit, iPhone 390×844, touch.
// The browser of the tests has no gestures of iOS: here a touch at the edge must only be kept for the page
// (its default is prevented), which is what stops "Back" of the system on a phone.
import { afterAll, beforeAll, expect, test } from "bun:test";
import type { Page } from "playwright";
import { copy } from "./support/copy";
import { type AppSession, E2E_URL, openApp } from "./support/session";

const SHOTS = process.env.E2E_SHOTS;

let app: AppSession;
let page: Page;

beforeAll(async () => {
  app = await openApp({
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
    reducedMotion: "no-preference",
  });
  page = app.page;
  await page.locator('[data-slot="day-list"] [data-id]').first().waitFor();
}, 60_000);

afterAll(async () => {
  await app?.close();
});

const cal = () => page.locator('[data-slot="cal"]');
const chosenDay = () =>
  page.locator('[data-slot="days"] [data-slot="day"].sel').getAttribute("data-d");

type Step = [dx: number, dy: number, pause: number];
type Seen = { today: number; cal: number | null; startKept: boolean; moveKept: boolean };

/** One finger from a point: offsets from it and the pause after each, in ms. Returns what was seen before
 *  the finger was lifted. */
const swipe = (
  from: { x: number; y: number },
  steps: Step[],
  last: "touchend" | "touchcancel" | null = "touchend",
): Promise<Seen> =>
  page.evaluate(
    async ({ from, steps, last }) => {
      const target = document.elementFromPoint(from.x, from.y)!;
      const fire = (type: string, x: number, y: number) => {
        const t = { identifier: 1, target, clientX: x, clientY: y };
        const e = new Event(type, { bubbles: true, cancelable: true });
        const over = type === "touchend" || type === "touchcancel";
        Object.defineProperty(e, "touches", { value: over ? [] : [t] });
        target.dispatchEvent(e);
        return e.defaultPrevented;
      };
      const startKept = fire("touchstart", from.x, from.y);
      let moveKept = false;
      let [x, y] = [from.x, from.y];
      for (const [dx, dy, pause] of steps) {
        [x, y] = [from.x + dx, from.y + dy];
        moveKept = fire("touchmove", x, y);
        await new Promise((r) => setTimeout(r, pause));
      }
      const left = (slot: string) =>
        document.querySelector(`[data-slot="${slot}"]`)?.getBoundingClientRect().left ?? null;
      const seen = { today: left("today-screen")!, cal: left("cal"), startKept, moveKept };
      if (last) fire(last, x, y);
      return seen;
    },
    { from, steps, last },
  );

const standsOpen = () =>
  page.waitForFunction(() => {
    const el = document.querySelector<HTMLElement>('[data-slot="cal"][data-state="open"]');
    const today = document.querySelector<HTMLElement>('[data-slot="today-screen"]')!;
    return (
      el &&
      !el.style.transform &&
      Math.abs(el.getBoundingClientRect().left) < 0.5 &&
      today.getBoundingClientRect().left >= innerWidth &&
      today.inert
    );
  });
const standsClosed = () =>
  page.waitForFunction(() => {
    const today = document.querySelector<HTMLElement>('[data-slot="today-screen"]')!;
    return (
      !document.querySelector('[data-slot="cal"]') &&
      !today.hasAttribute("data-cal") &&
      !today.inert &&
      getComputedStyle(today).transform === "none"
    );
  });

/** On the list of Today, away from its edges */
const ROW = { x: 120, y: 560 };
const RIGHT: Step[] = [
  [12, 1, 16],
  [80, 3, 16],
  [180, 4, 120],
];
const LEFT: Step[] = RIGHT.map(([dx, dy, pause]) => [-dx, dy, pause]);

test("a swipe to the right brings the calendar in under the finger and opens it", async () => {
  const day = await chosenDay();
  const seen = await swipe(ROW, RIGHT, null);
  // Both screens stand side by side where the finger is
  expect(seen.today).toBeCloseTo(168, 0);
  expect(seen.cal).toBeCloseTo(168 - 390, 0);
  expect(seen.moveKept).toBe(true);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/swipe-middle.png` });
  await page.evaluate(({ x, y }) => {
    const e = new Event("touchend", { bubbles: true, cancelable: true });
    Object.defineProperty(e, "touches", { value: [] });
    document.elementFromPoint(x, y)!.dispatchEvent(e);
  }, ROW);
  await standsOpen();
  expect(await page.evaluate(() => document.activeElement?.getAttribute("data-slot"))).toBe("cal");
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/swipe-open.png` });

  // And to the left leads back to the same day
  const back = await swipe({ x: 300, y: 300 }, LEFT);
  expect(back.cal).toBeCloseTo(-168, 0);
  expect(back.today).toBeCloseTo(390 - 168, 0);
  await standsClosed();
  expect(await chosenDay()).toBe(day);
}, 30_000);

test("a short slow swipe returns, a short fast one opens", async () => {
  await swipe(ROW, [
    [12, 0, 16],
    [90, 0, 150],
  ]);
  await standsClosed();
  await swipe(ROW, [
    [12, 0, 8],
    [40, 0, 8],
    [80, 0, 8],
  ]);
  await standsOpen();
  await swipe({ x: 300, y: 300 }, [
    [-12, 0, 8],
    [-40, 0, 8],
    [-80, 0, 8],
  ]);
  await standsClosed();
}, 30_000);

test("a swipe that the system takes over returns", async () => {
  await swipe(ROW, RIGHT, "touchcancel");
  await standsClosed();
}, 30_000);

test("caught on the way, the screens stop under the finger and can be turned back", async () => {
  await swipe(ROW, RIGHT);
  const caught = await swipe({ x: 330, y: 560 }, [
    [0, 0, 200],
    [-130, 0, 120],
  ]);
  expect(caught.today).toBeGreaterThan(30);
  expect(caught.today).toBeLessThan(270);
  await standsClosed();
}, 30_000);

test("scrolling, a swipe to the left and the day strip do not open the calendar", async () => {
  for (const steps of [
    [
      [4, 14, 16],
      [160, 40, 16],
    ],
    [
      [-12, 0, 16],
      [-160, 0, 16],
    ],
  ] satisfies Step[][]) {
    const seen = await swipe(ROW, steps);
    expect(seen).toMatchObject({ today: 0, cal: null, moveKept: false });
  }
  const strip = (await page.locator('[data-slot="days"]').boundingBox())!;
  const seen = await swipe({ x: 150, y: strip.y + strip.height / 2 }, RIGHT);
  expect(seen).toMatchObject({ today: 0, cal: null, moveKept: false });
}, 30_000);

test("from the edge the swipe opens the calendar and not the section before", async () => {
  // Opened first, Today has nothing to go back to and the edge is free
  expect(await page.locator('[data-slot="edge-guard"]').count()).toBe(0);
  const nav = page.getByRole("navigation", { name: copy.nav.label });
  await nav.getByRole("link", { name: copy.nav.menu, exact: true }).tap();
  await page.waitForURL(E2E_URL + "/menu");
  await nav.getByRole("link", { name: copy.nav.today, exact: true }).tap();
  await page.locator('[data-slot="day-list"] [data-id]').first().waitFor();

  const seen = await swipe({ x: 6, y: 560 }, RIGHT);
  expect(seen.startKept).toBe(true);
  await standsOpen();
  expect(page.url()).toBe(E2E_URL + "/");
  // In the calendar both edges are kept
  const back = await swipe({ x: 384, y: 300 }, LEFT);
  expect(back.startKept).toBe(true);
  await standsClosed();
}, 30_000);

test("a tap at the edge reaches what lies under it", async () => {
  // The grip reaches from edge to edge
  const grip = page.locator('[data-slot="summary-grip"]');
  const box = (await grip.boundingBox())!;
  await page.touchscreen.tap(6, box.y + box.height / 2);
  await page.waitForFunction(
    () =>
      document.querySelector('[data-slot="summary-grip"]')?.getAttribute("aria-expanded") ===
      "true",
  );
  await grip.tap();
  await page.locator('[data-slot="summary-grip"][aria-expanded="false"]').waitFor();
}, 30_000);

test("with reduced motion the screens follow the finger and change at once", async () => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  try {
    const seen = await swipe(ROW, RIGHT);
    expect(seen.today).toBeCloseTo(168, 0);
    expect(await cal().getAttribute("data-state")).toBe("open");
    await swipe({ x: 300, y: 300 }, LEFT);
    await standsClosed();
  } finally {
    await page.emulateMedia({ reducedMotion: "no-preference" });
  }
  expect(app.errors).toEqual([]);
}, 30_000);
