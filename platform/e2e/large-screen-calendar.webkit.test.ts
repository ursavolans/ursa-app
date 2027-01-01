// Calendar and the page of a habit on a large screen (#525): both stand on the working surface, the list
// and the bottom bar stay in use. Real touches; own fictitious records are removed at the end.
import { afterAll, beforeAll, expect, test } from "bun:test";
import type { Locator, Page } from "playwright";
import postgres from "postgres";
import { addMonths, monthGrid } from "~/lib/calendar";
import { addDays, monthOf, today, weekStart } from "~/lib/dates";
import { dayMonth } from "~/lib/format";
import { copy } from "./support/copy";
import { type AppSession, DEFAULT_VIEWPORT, E2E_URL, openApp } from "./support/session";

const LANDSCAPE = { width: 1180, height: 820 };
const PORTRAIT = { width: 820, height: 1180 };
const LOW = { width: 1133, height: 660 };
const NARROW = { width: 744, height: 1000 };
const HABIT = "/habits/seed-habit-water";

const STAMP = `e2e-week-${Date.now().toString(36)}`;
/** A week before all records of other tests: only own tasks stand in it, three on every day */
const WEEKS_AGO = 8;
const PAST = addDays(weekStart(today()), -7 * WEEKS_AGO);

let app: AppSession;
let page: Page;
const db = postgres(process.env.DATABASE_URL ?? "", { max: 1, onnotice: () => {} });

beforeAll(async () => {
  for (let i = 0; i < 21; i++) {
    const day = addDays(PAST, Math.floor(i / 3));
    await db`insert into ursa.tasks (id, title, date, first_planned_date, status, "order")
      values (${`${STAMP}-${i}`}, ${`Dummy task ${i}`}, ${day}, ${day}, 'done', ${i})`;
  }
  app = await openApp({ hasTouch: true });
  page = app.page;
}, 60_000);
afterAll(async () => {
  await app?.close();
  await db`delete from ursa.tasks where id like ${`${STAMP}-%`}`;
  await db.end();
});

const cal = () => page.locator('[data-slot="cal"]');
const months = () => page.locator('[data-slot="cal-scroll"]');
const preview = () => page.locator('[data-slot="cal-preview"]');
const surface = () => page.locator('[data-slot="cal-col"] > [data-slot="sec-panel"]');
const card = (day: string) => cal().locator(`[data-slot="day"][data-d="${day}"]`);
const row = (title: string) =>
  page
    .getByRole("navigation", { name: copy.largeScreen.list })
    .getByRole("link")
    .filter({ hasText: title });
const view = (name: string) =>
  page.locator('[data-slot="cal-view"]').getByRole("button", { name, exact: true });

async function boxOf(target: Locator) {
  const { x, y, width, height } = (await target.boundingBox())!;
  return { left: x, top: y, right: x + width, bottom: y + height, width, height };
}
/** By coordinates: a part of the screen that lets no touch through fails here */
async function tapAt(target: Locator) {
  const box = await boxOf(target);
  await page.touchscreen.tap(box.left + box.width / 2, box.top + box.height / 2);
}
const rounded = async (target: Locator) => {
  const { left, right, top, bottom } = await boxOf(target);
  return [left, right, top, bottom].map(Math.round);
};
const overflow = (target: Locator) => target.evaluate((el) => el.scrollHeight - el.clientHeight);

async function openCalendar(size: { width: number; height: number }) {
  await page.setViewportSize(size);
  await page.goto(E2E_URL);
  await page.waitForLoadState("networkidle");
  await page.locator('[data-slot="ls-list"]').waitFor();
  await tapAt(page.locator('[data-slot="date-btn"]'));
  await cal().waitFor();
  // The view used last is kept
  await tapAt(view(copy.calendar.month));
  await preview().waitFor();
}
const closed = () => cal().waitFor({ state: "detached" });

test("the calendar takes the place of Today, the other parts stay", async () => {
  for (const [size, expected] of [
    [LANDSCAPE, [370, 1160, 100, 756]],
    [PORTRAIT, [20, 800, 172, 1116]],
    [LOW, [356, 1113, 88, 606]],
    [NARROW, [20, 724, 172, 936]],
  ] as const) {
    await openCalendar(size);
    expect(await rounded(surface())).toEqual([...expected]);
    expect(await page.locator('[data-main="today"] h1').isVisible()).toBe(false);
    expect(await page.locator('[data-slot="days"]').isVisible()).toBe(false);
    expect(await page.locator('[data-slot="ls-list"]').isVisible()).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(size.width);
    // Title, switch, words: one line, none over another
    const line = [
      await boxOf(cal().getByRole("heading", { level: 1 })),
      await boxOf(page.locator('[data-slot="cal-view"]')),
      await boxOf(page.locator('[data-slot="cal-today"]')),
      await boxOf(page.locator('[data-slot="cal-close"]')),
    ];
    for (const [i, box] of line.slice(1).entries())
      expect(box.left).toBeGreaterThanOrEqual(line[i]!.right);
    // The months and the preview share the surface
    const [left, right] = [await boxOf(months()), await boxOf(preview())];
    expect(Math.abs(left.right - right.left)).toBeLessThanOrEqual(1);
    expect(Math.round(right.right)).toBe(expected[1]);
    // Above the bottom bar, and above the shelf of projects where it stands
    const list = await boxOf(page.locator('[data-slot="ls-list"]'));
    const end = list.top > expected[2] ? list.top : expected[3];
    const step = await boxOf(page.getByRole("button", { name: copy.calendar.nextPhoto }));
    expect(step.bottom).toBeLessThanOrEqual(end - 20 + 1);
  }
}, 90_000);

test("every month fits a landscape iPad and its days stand under their initials", async () => {
  await openCalendar(LANDSCAPE);
  const space = (await boxOf(months())).height;
  const now = monthOf(today());
  const long = Array.from({ length: 12 }, (_, i) => addMonths(now, i)).find(
    (m) => monthGrid(m).rows === 6,
  )!;
  const block = await cal()
    .locator(`[data-month="${long}"]`)
    .evaluate((el) => {
      const grid = el.querySelector('[data-slot="cal-grid"]')!.getBoundingClientRect();
      return grid.bottom - el.querySelector("h2")!.getBoundingClientRect().top;
    });
  expect(block).toBeLessThan(space);
  const initials = await page
    .locator('[data-slot="cal-wd"] span')
    .evaluateAll((all) => all.map((el) => el.getBoundingClientRect().left));
  const monday = weekStart(`${now}-15`);
  for (const [i, left] of initials.entries()) {
    const box = await boxOf(card(addDays(monday, i)));
    expect(Math.abs(box.left - left)).toBeLessThan(1);
    expect(Math.abs(box.width - box.height)).toBeLessThan(1);
    expect(box.width).toBeGreaterThan(58);
  }
}, 60_000);

test("a day appears in the preview and its buttons stay", async () => {
  await openCalendar(LANDSCAPE);
  const openDay = page.getByRole("button", { name: copy.calendar.openDay });
  const at = await rounded(openDay);
  const now = monthOf(today());
  const other = [`${now}-10`, `${now}-11`].find((d) => d !== today())!;
  await tapAt(card(other));
  await preview()
    .getByRole("heading")
    .filter({ hasText: dayMonth(other) })
    .waitFor();
  expect(await rounded(openDay)).toEqual(at);
  await tapAt(openDay);
  await closed();
  await page.locator(`[data-slot="days"] [data-d="${other}"][aria-pressed="true"]`).waitFor();
}, 60_000);

test("the list stays in use: Today closes the calendar, a project opens", async () => {
  await openCalendar(LANDSCAPE);
  expect(await cal().getAttribute("aria-modal")).toBeNull();
  expect(await row(copy.today.title).getAttribute("aria-current")).toBe("page");
  await tapAt(row(copy.today.title));
  await closed();
  await page.locator('[data-main="today"] h1').waitFor();

  await openCalendar(LANDSCAPE);
  await tapAt(row(copy.seed.projects.garden));
  await page.waitForURL(/\/projects\/.+/);
  await closed();
}, 60_000);

test("the week stands in two columns; three tasks on every day fit", async () => {
  await openCalendar(LANDSCAPE);
  await tapAt(view(copy.calendar.week));
  const back = page.getByRole("button", { name: copy.calendar.previousWeek });
  for (let i = 1; i <= WEEKS_AGO; i++) {
    await tapAt(back);
    await page
      .locator(`[data-slot="wk-day"][data-d="${addDays(weekStart(today()), -7 * i)}"]`)
      .waitFor();
  }
  const days = page.locator('[data-slot="wk-day"]');
  expect(await days.locator('[data-slot="wk-task"]').count()).toBe(21);
  const boxes = await days.evaluateAll((all) =>
    all.map((el) => {
      const r = el.getBoundingClientRect();
      return { left: Math.round(r.left), top: Math.round(r.top) };
    }),
  );
  expect(boxes.map((b) => b.left)).toEqual([390, 390, 390, 390, 771, 771, 771]);
  expect(boxes[4]!.top).toBe(boxes[0]!.top);
  expect(await overflow(page.locator('[data-slot="wk-scroll"]'))).toBeLessThanOrEqual(0);
  await tapAt(page.locator(`[data-slot="wk-day"][data-d="${addDays(PAST, 5)}"]`));
  await closed();
}, 60_000);

test("a window that becomes narrow turns the open calendar into that of the phone", async () => {
  await openCalendar(LANDSCAPE);
  await page.setViewportSize(DEFAULT_VIEWPORT);
  await page.waitForFunction(
    () => document.querySelector('[data-slot="cal"]')?.getAttribute("aria-modal") === "true",
  );
  const [top, foot] = [await boxOf(months()), await boxOf(preview())];
  expect(foot.top).toBeGreaterThanOrEqual(top.bottom - 1);
  await tapAt(page.locator('[data-slot="cal-close"]'));
  await closed();
}, 60_000);

test("the page of a habit: name above the surface, wide year, month beside its count", async () => {
  for (const size of [PORTRAIT, NARROW, LANDSCAPE]) {
    await page.setViewportSize(size);
    await page.goto(E2E_URL + HABIT);
    await page.waitForLoadState("networkidle");
    await page.locator('[data-slot="hmonth"]').waitFor();
    const panel = await boxOf(page.locator('[data-slot="sec-panel"]'));
    const back = await boxOf(page.getByRole("button", { name: copy.common.back, exact: true }));
    const more = await boxOf(page.getByRole("button", { name: copy.common.more, exact: true }));
    const title = await boxOf(page.locator('[data-slot="habit-title"]'));
    expect(title.bottom).toBeLessThan(panel.top);
    expect(title.left).toBeGreaterThan(back.right);
    expect(title.right).toBeLessThan(more.left);
    const year = await boxOf(page.locator('[data-slot="hyear"]'));
    expect(Math.round(year.width)).toBe(Math.round(panel.width - 40));
    const head = await boxOf(page.locator('[data-slot="hmonth-head"]'));
    const month = await boxOf(page.locator('[data-slot="hmonth"]'));
    expect(head.right).toBeLessThan(month.left);
    expect(head.top).toBeGreaterThan(year.bottom);
    expect(await overflow(page.locator('[data-slot="sec-scroll"]'))).toBeLessThanOrEqual(0);
  }
  await tapAt(page.locator('[data-slot="hmonth"] button[data-today]'));
  await page.locator('[data-slot="hday"]').waitFor();
  expect(app.errors).toEqual([]);
}, 90_000);
