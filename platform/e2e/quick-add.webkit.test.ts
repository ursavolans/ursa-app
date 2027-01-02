// #494, #655, #706, #893: Quick-add round button beside the bottom bar opens a small centered
// window. WebKit, iPhone 390 width and large screen.
// One field and four places: a task goes to the shown day or to Inbox, a note to today's day notes,
// an idea to the Idea catcher.
import { afterAll, beforeAll, expect, test } from "bun:test";
import type { Page } from "playwright";
import postgres from "postgres";
import { addDays, today } from "../src/lib/dates";
import { dayDateLine } from "../src/lib/format";
import { copy } from "./support/copy";
import {
  type AppSession,
  closeInbox,
  DEFAULT_VIEWPORT,
  E2E_URL,
  inboxRow,
  openApp,
  openInbox,
  sheetSettled,
  untilLaidOut,
} from "./support/session";

const db = postgres(process.env.DATABASE_URL ?? "", { max: 1, onnotice: () => {} });

const STAMP = Date.now().toString(36);
const QUICK_TASK = `Fictitious quick task ${STAMP}`;
const QUICK_TASK_NOTE = "second line goes to the description";
const LINES = [`Fictitious line one ${STAMP}`, `Fictitious line two ${STAMP}`];
const QUICK_NOTE = "Fictitious quick note";
const QUICK_IDEA = `Fictitious quick idea ${STAMP}`;

let app: AppSession;
let page: Page;

beforeAll(async () => {
  app = await openApp({ hasTouch: true });
  page = app.page;
}, 60_000);

afterAll(async () => {
  await app?.close();
  await db`delete from ursa.tasks where title like ${`%${STAMP}`}`;
  await db`delete from ursa.ideas where text like ${`%${STAMP}`}`;
  await db.end();
});

const sheet = () => page.getByRole("dialog", { name: copy.quickAdd.title });
const frame = () => page.locator('[data-slot="sheet"][data-window]');
const field = () => sheet().getByLabel(copy.quickAdd.text, { exact: true });
const place = (name: string) => sheet().getByRole("button", { name, exact: true });
const task = () => place(copy.quickAdd.toInbox);
const note = () => place(copy.quickAdd.toNote);
const idea = () => place(copy.quickAdd.toIdea);
const light = () => sheet().locator('[data-slot="quick-place"]:has([data-variant="primary"])');
const dates = async (title: string) =>
  (await db`select date::text from ursa.tasks where title = ${title}`).map((r) => r.date);
const split = () => sheet().getByRole("switch", { name: copy.quickAdd.split });

async function openSheet() {
  await page.getByRole("button", { name: copy.nav.quickAddButton, exact: true }).click();
  await sheet().waitFor();
}
const gone = () => page.locator('[data-slot="sheet"]').waitFor({ state: "detached" });

/** Verifies all four destination buttons fit horizontally inside the window without clipping. */
async function expectPlacesFit() {
  const fit = await frame().evaluate((win) => {
    const row = win.querySelector<HTMLElement>('[data-slot="quick-places"]')!;
    const wr = win.getBoundingClientRect();
    const buttons = [...row.querySelectorAll<HTMLElement>('[data-slot="quick-place"]')];
    const overflow = row.scrollWidth > row.clientWidth + 1;
    const clipped = buttons.some((b) => {
      const r = b.getBoundingClientRect();
      return r.left < wr.left || r.right > wr.right + 0.5;
    });
    return { count: buttons.length, overflow, clipped };
  });
  expect(fit).toEqual({ count: 4, overflow: false, clipped: false });
}

test("round button is square, fits the screen, and opens a centered window with one empty field", async () => {
  const r = await page.evaluate(() => {
    const b = document.querySelector('[data-slot="quick-launch"]')!.getBoundingClientRect();
    return { left: b.left, right: b.right, width: b.width, height: b.height };
  });
  expect(Math.abs(r.width - r.height)).toBeLessThan(1);
  expect(r.left).toBeGreaterThanOrEqual(0);
  expect(r.right).toBeLessThanOrEqual(390);

  await openSheet();
  await sheetSettled(field());
  expect(await frame().count()).toBe(1);
  expect(await frame().locator('[data-slot="sheet-grab"]').count()).toBe(0);
  const box = (await frame().boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(24);
  expect(Math.abs(box.x + box.width / 2 - 195)).toBeLessThanOrEqual(1);
  expect(Math.abs(box.y + box.height / 2 - 422)).toBeLessThanOrEqual(1);
  expect(box.y + box.height).toBeLessThan(DEFAULT_VIEWPORT.height - 24);
  await expectPlacesFit();

  // Auto-focus lands in the text field once the window finishes entering
  await page.waitForFunction(() => document.activeElement?.tagName === "TEXTAREA");
  expect(
    await field().evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
  ).toBeGreaterThanOrEqual(16);
  expect(await task().isDisabled()).toBe(true);
  expect(await place(copy.quickAdd.toToday).isDisabled()).toBe(true);
  expect(await note().isDisabled()).toBe(true);
  expect(await idea().isDisabled()).toBe(true);
  expect(await light().getAttribute("aria-label")).toBe(copy.quickAdd.toToday);
  expect(await split().count()).toBe(0);

  // With the keyboard open the window stands above it
  await page.evaluate(() => {
    const root = document.documentElement;
    root.dataset.kb = "";
    root.style.setProperty("--kb", "336px");
    root.style.setProperty("--vvh", "508px");
  });
  await sheetSettled(field());
  const up = (await frame().boundingBox())!;
  expect(up.y).toBeGreaterThanOrEqual(0);
  expect(up.y + up.height).toBeLessThanOrEqual(508);
  await page.evaluate(() => {
    delete document.documentElement.dataset.kb;
    document.documentElement.removeAttribute("style");
  });
  await sheetSettled(field());
}, 30_000);

test("closing by outside tap, Close button, or Escape keeps the text; first line becomes Inbox task title", async () => {
  const text = `${QUICK_TASK}\n${QUICK_TASK_NOTE}`;
  await field().fill(text);
  // Tap outside the centered window
  await page.touchscreen.tap(195, 40);
  await gone();
  await openSheet();
  await sheetSettled(field());
  expect(await field().inputValue()).toBe(text);
  // Caret lands at the end of kept text
  await page.waitForFunction((len) => {
    const el = document.activeElement as HTMLTextAreaElement | null;
    return el?.tagName === "TEXTAREA" && el.selectionStart === len && el.selectionEnd === len;
  }, text.length);

  // Close button keeps the text
  await sheet().getByRole("button", { name: copy.common.close, exact: true }).click();
  await gone();
  await openSheet();
  expect(await field().inputValue()).toBe(text);

  // Escape keeps the text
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
  await sheetSettled(field());
  await expectPlacesFit();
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

test("note goes to today's day notes and idea goes to Idea catcher", async () => {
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

  await openSheet();
  await field().fill(QUICK_IDEA);
  await idea().click();
  await page.getByText(copy.quickAdd.savedIdea).waitFor();
  await gone();
  const savedIdeas = (await db`select text from ursa.ideas where text = ${QUICK_IDEA}`).map(
    (r) => r.text,
  );
  expect(savedIdeas).toEqual([QUICK_IDEA]);
}, 30_000);

test("on a large screen Quick add opens as a centered window with all four places fitting", async () => {
  const LARGE = { width: 1180, height: 820 };
  await page.setViewportSize(LARGE);
  try {
    await untilLaidOut(page);
    await openSheet();
    await sheetSettled(field());
    expect(await frame().count()).toBe(1);
    expect(await frame().locator('[data-slot="sheet-grab"]').count()).toBe(0);
    const box = (await frame().boundingBox())!;
    expect(Math.abs(box.x + box.width / 2 - LARGE.width / 2)).toBeLessThanOrEqual(1);
    expect(Math.abs(box.y + box.height / 2 - LARGE.height / 2)).toBeLessThanOrEqual(1);
    expect(box.y + box.height).toBeLessThan(LARGE.height - 24);
    await expectPlacesFit();
    await page.keyboard.press("Escape");
    await gone();
  } finally {
    await page.setViewportSize(DEFAULT_VIEWPORT);
  }
  expect(app.errors).toEqual([]);
}, 30_000);
