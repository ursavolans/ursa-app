// #770: photo cards of the month and the preview of a day in the Calendar. WebKit, iPhone 390×844, touch.
// The photos, notes and marks of the days are fictitious and are written straight into the test database.
import { afterAll, beforeAll, expect, test } from "bun:test";
import type { Page } from "playwright";
import postgres from "postgres";
import { addMonths } from "../src/lib/calendar";
import { type Day, monthOf, today, weekday } from "../src/lib/dates";
import { dayMonth, WEEKDAYS_SHORT } from "../src/lib/format";
import { copy } from "./support/copy";
import { redChannel } from "./support/pixels";
import { type AppSession, openApp } from "./support/session";

const db = postgres(process.env.DATABASE_URL ?? "", { max: 1, onnotice: () => {} });
const month = monthOf(today());
const EARLIER = `${addMonths(month, -1)}-20`;
const FIRST = `${month}-10`;
const SECOND = `${month}-12`;
const PLAIN = `${month}-11`;
const SLOW = `${month}-13`;
const OTHER = `${month}-14`;
/** Solid colours whose red channel tells one photo from another and from a veil */
const RED = 220;
const PHOTOS: [Day, number][] = [
  [EARLIER, 120],
  [FIRST, RED],
  [SECOND, 60],
];
const NOTE =
  "Fictitious frosty walk by the lake, then a very long line about nothing in particular, and one more about the same, that never fits into the preview";
const UPLOAD = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAAFklEQVR4nGN4/+IOSYhhVMOohuGrAQBsDrMf9OsywwAAAABJRU5ErkJggg==",
  "base64",
);

let app: AppSession;
let page: Page;

async function clean() {
  const days = [EARLIER, FIRST, SECOND, PLAIN, SLOW, OTHER];
  await db`delete from ursa.day_logs where id like 'cal770-%'`;
  await db`delete from ursa.diary where id in ${db(days)}`;
  await db`delete from ursa.photos where id like 'cal770-%'`;
}

beforeAll(async () => {
  await clean();
  for (const [day, red] of PHOTOS) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900"><rect width="600" height="900" fill="rgb(${red},40,30)"/></svg>`;
    const data = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
    await db`insert into ursa.photos (id, data) values (${`cal770-${day}`}, ${data})`;
    await db`insert into ursa.diary (id, day, photo_id, mood_label, energy)
      values (${day}, ${day}, ${`cal770-${day}`}, 'Calm', 7)`;
  }
  await db`insert into ursa.day_logs (id, day, time, text) values
    ('cal770-b', ${FIRST}, '18:00', 'Fictitious later note'), ('cal770-a', ${FIRST}, '09:00', ${NOTE})`;
  app = await openApp({ hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  page = app.page;
  await openCalendar();
}, 60_000);

afterAll(async () => {
  await app?.close();
  await clean();
  await db.end();
});

const cal = () => page.getByRole("dialog", { name: copy.calendar.dialogLabel });
const card = (day: Day) => cal().locator(`[data-slot="day"][data-d="${day}"]`);
const preview = () => cal().getByRole("region", { name: copy.calendar.preview });
const press = (name: string) => preview().getByRole("button", { name, exact: true }).tap();
const title = (day: Day) => `${dayMonth(day)} · ${WEEKDAYS_SHORT[weekday(day)]}`;

async function openCalendar() {
  await page.locator('[data-slot="date-btn"]').tap();
  await page.waitForFunction(() => {
    const el = document.querySelector('[data-slot="cal"][data-state="open"]');
    return !!el && Math.abs(el.getBoundingClientRect().left) < 0.5;
  });
}
async function closed() {
  await page.locator('[data-slot="cal"]').waitFor({ state: "detached" });
}
async function previews(day: Day) {
  await page.locator(`[data-slot="cal-preview"][data-d="${day}"]`).waitFor();
  expect(await preview().locator("h2").textContent()).toBe(title(day));
  expect(await card(day).getAttribute("aria-pressed")).toBe("true");
}

test("the calendar opens with the selected day in the preview", async () => {
  await previews(today());
}, 30_000);

test("a photo fills its card and is not dimmed; a day without one is a quiet card", async () => {
  await card(FIRST).locator('[data-slot="day-photo"]').waitFor();
  const box = (await card(FIRST).boundingBox())!;
  expect(Math.abs(box.height - box.width)).toBeLessThan(0.5);
  // The middle and the lower corners of the card, away from the plate with the number
  for (const [x, y] of [
    [0.5, 0.5],
    [0.2, 0.85],
    [0.8, 0.85],
  ] as const) {
    const red = await redChannel(page, {
      x: Math.round(box.x + box.width * x),
      y: Math.round(box.y + box.height * y),
      width: 3,
      height: 3,
    });
    for (const value of red) expect(Math.abs(value - RED)).toBeLessThan(6);
  }
  const plain = (await card(PLAIN).boundingBox())!;
  expect(plain.height).toBeCloseTo(box.height, 0);
  expect(await card(PLAIN).locator("img").count()).toBe(0);
}, 30_000);

test("the first tap shows the day in the preview, the second opens it on Today", async () => {
  await card(FIRST).tap();
  await previews(FIRST);
  expect(await cal().count()).toBe(1);
  expect(await preview().textContent()).toContain("Calm · 7 / 10");
  // The first note of the day, cut after three lines
  const note = preview().locator('[data-slot="cal-pv-note"]');
  expect(await note.textContent()).toBe(NOTE);
  expect(await note.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);

  // Close leaves Today on its own day
  await cal().getByRole("button", { name: copy.calendar.closeButton }).tap();
  await closed();
  await page.locator('[data-slot="days"] [data-slot="day"].today.sel').waitFor();

  await openCalendar();
  await card(PLAIN).tap();
  await previews(PLAIN);
  await card(PLAIN).tap();
  await closed();
  await page.locator(`[data-slot="days"] [data-slot="day"][data-d="${PLAIN}"].sel`).waitFor();

  await openCalendar();
  await previews(PLAIN);
  await card(FIRST).tap();
  await press(copy.calendar.openDay);
  await closed();
  await page.locator(`[data-slot="days"] [data-slot="day"][data-d="${FIRST}"].sel`).waitFor();
  await openCalendar();
}, 60_000);

test("the arrows walk over the days with a photo, also into another month", async () => {
  await card(PLAIN).tap();
  await press(copy.calendar.nextPhoto);
  await previews(SECOND);
  await press(copy.calendar.previousPhoto);
  await previews(FIRST);
  await press(copy.calendar.previousPhoto);
  await previews(EARLIER);
  // The months followed: the card stands inside the feed
  await page.waitForFunction((day) => {
    const box = document.querySelector('[data-slot="cal-scroll"]')!.getBoundingClientRect();
    const el = document.querySelector(`[data-slot="cal"] [data-slot="day"][data-d="${day}"]`);
    const r = el?.getBoundingClientRect();
    return !!r && r.top >= box.top && r.bottom <= box.bottom;
  }, EARLIER);
  // Past the first one they start over from the last
  await press(copy.calendar.previousPhoto);
  await previews(SECOND);
}, 30_000);

test("the preview keeps its height and its buttons in place without a photo", async () => {
  await page.waitForTimeout(600);
  const places = async () => ({
    preview: (await preview().boundingBox())!,
    next: (await preview()
      .getByRole("button", { name: copy.calendar.nextPhoto, exact: true })
      .boundingBox())!,
  });
  await card(FIRST).tap();
  await previews(FIRST);
  const withPhoto = await places();
  await card(PLAIN).tap();
  await previews(PLAIN);
  expect(await places()).toEqual(withPhoto);
  // The preview takes the whole foot of the screen, from edge to edge
  expect(withPhoto.preview.x).toBe(0);
  expect(withPhoto.preview.width).toBe(390);
  expect(withPhoto.preview.y + withPhoto.preview.height).toBeGreaterThanOrEqual(844);
  await preview().getByRole("button", { name: copy.calendar.newPhoto }).waitFor();
}, 30_000);

test("the photo grows out of the preview into the middle of the screen and goes back", async () => {
  await card(FIRST).tap();
  await previews(FIRST);
  const small = (await preview().locator('[data-slot="cal-pv-photo"]').boundingBox())!;
  // Slow enough to be caught on the way
  const slow = await page.addStyleTag({
    content: '[data-slot="dayphoto-view"] > img { transition-duration: 3s !important; }',
  });
  await press(copy.calendar.openPhoto);
  const view = page.locator('[data-slot="dayphoto-view"]');
  const picture = view.locator("img");
  await page.locator('[data-slot="dayphoto-view"][data-phase="open"]').waitFor();
  const middle = (box: { x: number; width: number; y: number; height: number }) => ({
    x: box.x + box.width / 2,
    y: box.y + box.height / 2,
  });
  const moving = (await picture.boundingBox())!;
  await slow.evaluate((el) => (el as HTMLElement).remove());
  // The transition that runs keeps its length
  await page.waitForFunction(
    () => document.querySelector('[data-slot="dayphoto-view"] > img')!.getAnimations().length === 0,
  );
  const large = (await picture.boundingBox())!;
  expect(middle(moving).y).toBeLessThan(middle(small).y + 1);
  expect(middle(moving).y).toBeGreaterThan(middle(large).y);
  expect(moving.width).toBeLessThan(large.width);
  expect(Math.abs(middle(large).x - 195)).toBeLessThan(1);
  expect(await page.locator('[data-slot="sheet"]').count()).toBe(0);

  // A tap on the photo closes it, the calendar stays
  await page.touchscreen.tap(middle(large).x, middle(large).y);
  await view.waitFor({ state: "detached" });
  expect(await cal().count()).toBe(1);
  await previews(FIRST);
}, 30_000);

test("the slot adds a photo to the day of the preview", async () => {
  await card(PLAIN).tap();
  await press(copy.calendar.newPhoto);
  const ask = page.locator(`[data-slot="dayphoto-ask"][data-day="${PLAIN}"]`);
  await ask.waitFor();
  await ask.getByLabel(copy.dayLogs.uploadPhoto).setInputFiles({
    name: "fictitious-day.png",
    mimeType: "image/png",
    buffer: UPLOAD,
  });
  await ask.waitFor({ state: "detached" });
  await card(PLAIN).locator('[data-slot="day-photo"]').waitFor();
  await preview().getByRole("button", { name: copy.calendar.openPhoto }).waitFor();
}, 30_000);

test("a photo saved after its frame was closed leaves the frame of another day open (#819)", async () => {
  const ask = (day: Day) => page.locator(`[data-slot="dayphoto-ask"][data-day="${day}"]`);
  // A slow connection: the save ends when the next frame is already open
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  let waiting = false;
  await page.route("**/_serverFn/**", async (route) => {
    if (route.request().method() === "POST") {
      waiting = true;
      await held;
    }
    await route.continue();
  });
  await card(SLOW).tap();
  await press(copy.calendar.newPhoto);
  await ask(SLOW).getByLabel(copy.dayLogs.uploadPhoto).setInputFiles({
    name: "fictitious-slow.png",
    mimeType: "image/png",
    buffer: UPLOAD,
  });
  while (!waiting) await page.waitForTimeout(50);
  await page.keyboard.press("Escape");
  await ask(SLOW).waitFor({ state: "detached" });

  await card(OTHER).tap();
  await press(copy.calendar.newPhoto);
  await ask(OTHER).waitFor();
  release();
  await card(SLOW).locator('[data-slot="day-photo"]').waitFor();
  // Longer than a chosen photo stands in its frame and goes back
  await page.waitForTimeout(1200);
  expect(await ask(OTHER).getAttribute("data-phase")).toBe("open");
  await page.unroute("**/_serverFn/**");
  await page.keyboard.press("Escape");
  await ask(OTHER).waitFor({ state: "detached" });
}, 30_000);

test("the days of a month without photos are the same squares", async () => {
  const quiet = `${addMonths(month, 1)}-15`;
  await cal()
    .locator(`[data-slot="cal-month"][data-month="${monthOf(quiet)}"]`)
    .scrollIntoViewIfNeeded();
  await card(quiet).waitFor();
  const plain = (await card(quiet).boundingBox())!;
  expect(Math.abs(plain.height - plain.width)).toBeLessThan(0.5);
  expect(plain.height).toBeCloseTo((await card(SECOND).boundingBox())!.height, 0);
  expect(app.errors).toEqual([]);
}, 30_000);
