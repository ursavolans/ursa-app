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
/** Solid colours whose red channel tells one photo from another and from a veil */
const RED = 220;
const PHOTOS: [Day, number][] = [
  [EARLIER, 120],
  [FIRST, RED],
  [SECOND, 60],
];
const NOTE =
  "Fictitious frosty walk by the lake, then a very long line about nothing in particular that never fits into the preview";
const UPLOAD = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAAFklEQVR4nGN4/+IOSYhhVMOohuGrAQBsDrMf9OsywwAAAABJRU5ErkJggg==",
  "base64",
);

let app: AppSession;
let page: Page;

async function clean() {
  const days = [EARLIER, FIRST, SECOND, PLAIN];
  await db`delete from ursa.day_logs where id like 'cal770-%'`;
  await db`delete from ursa.diary where id in ${db(days)}`;
  await db`delete from ursa.photos where id like 'cal770-%'`;
}

beforeAll(async () => {
  await clean();
  for (const [day, red] of PHOTOS) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="90"><rect width="60" height="90" fill="rgb(${red},40,30)"/></svg>`;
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
  expect(box.height).toBeGreaterThan(box.width);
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
  // The first note of the day, cut after two lines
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
  await preview().getByRole("button", { name: copy.calendar.newPhoto }).waitFor();
}, 30_000);

test("a tap on the photo opens it large", async () => {
  await card(FIRST).tap();
  await press(copy.calendar.openPhoto);
  const viewer = page.locator('[data-slot="project-photo-viewer"]');
  await viewer.locator("img").waitFor();
  await page.keyboard.press("Escape");
  await viewer.waitFor({ state: "detached" });
  expect(await cal().count()).toBe(1);
}, 30_000);

test("the slot adds a photo to the day of the preview", async () => {
  await card(PLAIN).tap();
  await press(copy.calendar.newPhoto);
  const sheet = page.locator(`[data-slot="dayphoto-sheet"][data-day="${PLAIN}"]`);
  await sheet.waitFor();
  await sheet.getByLabel(copy.dayLogs.uploadPhoto).setInputFiles({
    name: "fictitious-day.png",
    mimeType: "image/png",
    buffer: UPLOAD,
  });
  await sheet.locator('[data-slot="dayphoto-frame"] img').waitFor();
  await page.keyboard.press("Escape");
  await sheet.waitFor({ state: "detached" });
  await card(PLAIN).locator('[data-slot="day-photo"]').waitFor();
  await preview().getByRole("button", { name: copy.calendar.openPhoto }).waitFor();
}, 30_000);

test("a month without photos has lower rows", async () => {
  const quiet = `${addMonths(month, 1)}-15`;
  await cal()
    .locator(`[data-slot="cal-month"][data-month="${monthOf(quiet)}"]`)
    .scrollIntoViewIfNeeded();
  await card(quiet).waitFor();
  const low = (await card(quiet).boundingBox())!.height;
  expect(low).toBeLessThan((await card(FIRST).boundingBox())!.height);
  expect(app.errors).toEqual([]);
}, 30_000);
