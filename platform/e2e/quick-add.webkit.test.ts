// #494, #655, #706: Quick-add round button beside the bottom bar. WebKit, iPhone 390 width.
// One field and four places: a task goes to the shown day or to Inbox, a note to today's day notes.
import { afterAll, beforeAll, expect, test } from "bun:test";
import type { Page } from "playwright";
import postgres from "postgres";
import { addDays, today } from "../src/lib/dates";
import { dayDateLine } from "../src/lib/format";
import { copy } from "./support/copy";
import {
  type AppSession,
  closeInbox,
  E2E_URL,
  inboxRow,
  openApp,
  openInbox,
  sheetSettled,
} from "./support/session";

const db = postgres(process.env.DATABASE_URL ?? "", { max: 1, onnotice: () => {} });

const STAMP = Date.now().toString(36);
const QUICK_TASK = `Fictitious quick task ${STAMP}`;
const QUICK_TASK_NOTE = "second line goes to the description";
const LINES = [`Fictitious line one ${STAMP}`, `Fictitious line two ${STAMP}`];
const QUICK_NOTE = "Fictitious quick note";

let app: AppSession;
let page: Page;

beforeAll(async () => {
  app = await openApp({ hasTouch: true });
  page = app.page;
}, 60_000);

afterAll(async () => {
  await app?.close();
  await db`delete from ursa.tasks where title like ${`%${STAMP}`}`;
  await db.end();
});

const sheet = () => page.getByRole("dialog", { name: copy.quickAdd.title });
const field = () => sheet().getByLabel(copy.quickAdd.text, { exact: true });
const place = (name: string) => sheet().getByRole("button", { name, exact: true });
const task = () => place(copy.quickAdd.toInbox);
const note = () => place(copy.quickAdd.toNote);
const light = () => sheet().locator('[data-slot="quick-place"]:has([data-variant="primary"])');
const dates = async (title: string) =>
  (await db`select date::text from ursa.tasks where title = ${title}`).map((r) => r.date);
const split = () => sheet().getByRole("switch", { name: copy.quickAdd.split });

async function openSheet() {
  await page.getByRole("button", { name: copy.nav.quickAddButton, exact: true }).click();
  await sheet().waitFor();
}
const gone = () => page.locator('[data-slot="sheet"]').waitFor({ state: "detached" });

test("round button is square, fits the screen, and opens one empty field", async () => {
  const r = await page.evaluate(() => {
    const b = document.querySelector('[data-slot="quick-launch"]')!.getBoundingClientRect();
    return { left: b.left, right: b.right, width: b.width, height: b.height };
  });
  expect(Math.abs(r.width - r.height)).toBeLessThan(1);
  expect(r.left).toBeGreaterThanOrEqual(0);
  expect(r.right).toBeLessThanOrEqual(390);

  await openSheet();
  expect(
    await field().evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
  ).toBeGreaterThanOrEqual(16);
  expect(await task().isDisabled()).toBe(true);
  expect(await place(copy.quickAdd.toToday).isDisabled()).toBe(true);
  expect(await note().isDisabled()).toBe(true);
  expect(await place(copy.quickAdd.toIdea).isDisabled()).toBe(true);
  expect(await light().getAttribute("aria-label")).toBe(copy.quickAdd.toToday);
  expect(await split().count()).toBe(0);
}, 30_000);

test("closing keeps the text; the first line becomes the title of a task in Inbox", async () => {
  const text = `${QUICK_TASK}\n${QUICK_TASK_NOTE}`;
  await field().fill(text);
  await page.keyboard.press("Escape");
  await gone();
  await openSheet();
  expect(await field().inputValue()).toBe(text);

  await task().click();
  await page.getByText(copy.quickAdd.savedTask).waitFor();
  await gone();
  await openInbox(page);
  await inboxRow(page, QUICK_TASK).waitFor();
  expect(await inboxRow(page, QUICK_TASK_NOTE).count()).toBe(0);
  await closeInbox(page);
}, 30_000);

test("the switch makes one task of every line", async () => {
  await openSheet();
  expect(await field().inputValue()).toBe("");
  await field().fill(LINES.join("\n\n"));
  expect(await split().getAttribute("aria-checked")).toBe("false");
  await split().click();
  await task().click();
  await page.getByText(copy.quickAdd.savedTasks(2)).waitFor();
  await gone();
  await openInbox(page);
  for (const line of LINES) await inboxRow(page, line).waitFor();
  await closeInbox(page);
}, 30_000);

test("a touch on the first place saves to the shown day; a past day gives today", async () => {
  const now = today();
  const TO_TODAY = `Fictitious for today ${STAMP}`;
  await openSheet();
  await field().fill(TO_TODAY);
  await sheetSettled(field());
  // The edge of the touch area, above the light pill
  const box = (await place(copy.quickAdd.toToday).boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);
  await page.touchscreen.tap(box.x + box.width / 2, box.y + 2);
  await page.getByText(copy.quickAdd.savedToToday).waitFor();
  await gone();
  await page
    .locator('[data-slot="part"][data-g="any"] [data-slot="twrap"]')
    .filter({ hasText: TO_TODAY })
    .waitFor();
  expect(await dates(TO_TODAY)).toEqual([now]);

  const later = addDays(now, 2);
  const name = dayDateLine(later);
  const TO_LATER = `Fictitious for later ${STAMP}`;
  const openDay = async (day: string) => {
    await page.locator('[data-slot="date-btn"]').click();
    // The first tap shows the day in the preview, the second opens it (#770)
    const card = page.locator(`[data-slot="cal"] [data-slot="day"][data-d="${day}"]`);
    if ((await card.getAttribute("aria-pressed")) !== "true") await card.click();
    await card.click();
    await page.locator('[data-slot="cal"]').waitFor({ state: "detached" });
  };
  await openDay(later);
  await page.locator('[data-slot="date-btn"]').filter({ hasText: name }).waitFor();
  await openSheet();
  await field().fill(TO_LATER);
  expect(await light().textContent()).toBe(name);
  await place(copy.quickAdd.toDay(name)).click();
  await page.getByText(copy.quickAdd.savedToDay(name)).waitFor();
  await gone();
  expect(await dates(TO_LATER)).toEqual([later]);

  await openDay(addDays(now, -1));
  await openSheet();
  expect(await light().getAttribute("aria-label")).toBe(copy.quickAdd.toToday);
  await page.keyboard.press("Escape");
  await gone();
}, 60_000);

test("on another screen Inbox is the light place; a failed save is not made twice", async () => {
  const SERVER = "**/_serverFn/**";
  const TWICE = `Fictitious second try ${STAMP}`;
  await page.goto(E2E_URL + "/projects");
  await page.waitForLoadState("networkidle");
  await openSheet();
  expect(await light().getAttribute("aria-label")).toBe(copy.quickAdd.toInbox);
  await field().fill(TWICE);
  await page.route(SERVER, (route) => route.abort());
  await place(copy.quickAdd.toToday).click();
  await page.getByText(copy.states.notSaved).waitFor();
  await page.unroute(SERVER);
  await task().click();
  await page.getByText(copy.quickAdd.savedTask).waitFor();
  await gone();
  expect(await dates(TWICE)).toEqual([null]);
  await page.goto(E2E_URL + "/");
  await page.waitForLoadState("networkidle");
}, 45_000);

test("note goes to today's day notes", async () => {
  await openSheet();
  await field().fill(QUICK_NOTE);
  await note().click();
  await page.getByText(copy.quickAdd.savedNote).waitFor();
  await gone();

  // Clean up: day-logs tests expect today without notes, and test files run in random order.
  const noteRow = page.locator('[data-slot="daylog"]').filter({ hasText: QUICK_NOTE });
  await noteRow.first().click();
  const ed = page.locator('[data-slot="daylog-ed"]');
  await ed.waitFor();
  await ed.evaluate((el) =>
    Promise.all((el.closest('[data-slot="sheet"]')?.getAnimations() ?? []).map((a) => a.finished)),
  );
  await ed.getByRole("button", { name: copy.dayLogs.deleteButton }).click();
  await noteRow.first().waitFor({ state: "detached" });
  expect(app.errors).toEqual([]);
}, 30_000);
