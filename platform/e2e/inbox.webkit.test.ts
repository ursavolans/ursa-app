// P5.7 / #195, #655: Inbox at iPhone 390 width: a row opens in place and is sent to today, finished
// or edited.
import { afterAll, beforeAll, expect, test } from "bun:test";
import type { Page } from "playwright";
import postgres from "postgres";
import { addDays, today } from "../src/lib/dates";
import { copy } from "./support/copy";
import {
  type AppSession,
  closeInbox,
  inboxRow,
  openApp,
  openInbox,
  pickDate,
  quickTask,
  saveTask,
  taskForm,
} from "./support/session";

const db = postgres(process.env.DATABASE_URL ?? "", { max: 1, onnotice: () => {} });
const STAMP = Date.now().toString(36);
const FIRST = `Dummy catch one ${STAMP}`;
const SECOND = `Dummy catch two ${STAMP}`;

let app: AppSession;
let page: Page;

const inbox = () => page.getByRole("dialog", { name: copy.inbox.title });
const foot = () => inbox().locator('[data-slot="ib-foot"]');
const act = (title: string, name: string) =>
  inboxRow(page, title).getByRole("button", { name, exact: true });
const openRow = (title: string) => inboxRow(page, title).locator('[data-slot="ib-title"]').click();

beforeAll(async () => {
  app = await openApp({ hasTouch: true, isMobile: true, waitForSelector: '[data-slot="parts"]' });
  page = app.page;
  await quickTask(page, FIRST);
  await quickTask(page, SECOND);
}, 60_000);

afterAll(async () => {
  await app?.close();
  await db.end();
});

test("today's catch stands first and folds; the newest is on top", async () => {
  await openInbox(page);
  const added = inbox().getByRole("button", { name: copy.inbox.addedPattern });
  expect(await added.getAttribute("aria-expanded")).toBe("true");
  const titles = await inbox().locator('[data-slot="ib-title"] > span').allTextContents();
  expect(titles.indexOf(SECOND)).toBeLessThan(titles.indexOf(FIRST));
  // Seed: a task without a date or spheres
  await inbox().getByText(copy.seed.tasks.ideaLamp).waitFor();

  await added.click();
  await inboxRow(page, FIRST).waitFor({ state: "detached" });
  expect(await added.textContent()).toMatch(copy.inbox.showPattern);
  await added.click();
  await inboxRow(page, FIRST).waitFor();
}, 45_000);

test("one row is open at a time, with three actions", async () => {
  await openRow(FIRST);
  for (const name of [copy.inbox.toToday, copy.inbox.done, copy.inbox.edit]) {
    await act(FIRST, name).waitFor();
  }
  await openRow(SECOND);
  await act(SECOND, copy.inbox.edit).waitFor();
  await act(FIRST, copy.inbox.edit).waitFor({ state: "detached" });
}, 30_000);

test("+ Today keeps a task without a sphere in the list, with its date, and counts it", async () => {
  await act(SECOND, copy.inbox.toToday).click();
  await foot().getByText(copy.inbox.addedToToday(1)).waitFor();
  const row = inboxRow(page, SECOND);
  await row.locator("em").waitFor();
  expect(await row.locator("em").textContent()).toBe(copy.inbox.dateToday);
  // Already in today: the action is off
  await openRow(SECOND);
  expect(await act(SECOND, copy.inbox.toToday).isDisabled()).toBe(true);
}, 30_000);

test("Done takes the row away; Undo brings it back", async () => {
  await openRow(FIRST);
  await act(FIRST, copy.inbox.done).click();
  await inboxRow(page, FIRST).waitFor({ state: "detached" });
  await foot().getByText(copy.inbox.completed).waitFor();
  await foot().getByRole("button", { name: copy.inbox.undo, exact: true }).click();
  await inboxRow(page, FIRST).waitFor();
  expect(await foot().getByText(copy.inbox.completed).count()).toBe(0);
}, 30_000);

test("Edit opens the task over Inbox; Save and Delete return to it (#517)", async () => {
  await openRow(FIRST);
  await act(FIRST, copy.inbox.edit).click();
  await taskForm(page).waitFor();
  await pickDate(page, addDays(today(), 3));
  await taskForm(page).getByRole("button", { name: copy.common.cancel, exact: true }).click();
  await taskForm(page).waitFor({ state: "detached" });
  expect(await inboxRow(page, FIRST).locator("em").count()).toBe(0);

  await act(FIRST, copy.inbox.edit).click();
  await taskForm(page).getByLabel(copy.taskSheet.noteField, { exact: true }).fill("Dummy detail");
  await saveTask(page);
  expect(await inbox().isVisible()).toBe(true);

  await act(FIRST, copy.inbox.edit).click();
  await taskForm(page).getByRole("button", { name: copy.common.more, exact: true }).click();
  await page.getByRole("menuitem", { name: copy.common.delete, exact: true }).click();
  await page.getByRole("menuitem", { name: copy.taskSheet.menu.deleteTask, exact: true }).click();
  await taskForm(page).waitFor({ state: "detached" });
  await inboxRow(page, FIRST).waitFor({ state: "detached" });
  expect(await inbox().isVisible()).toBe(true);
}, 60_000);

test("the footer leads to Today; every opening starts anew", async () => {
  await inbox().getByRole("button", { name: copy.inbox.viewToday, exact: true }).click();
  await page.locator('[data-slot="sheet"]').waitFor({ state: "detached" });
  await page.locator('[data-slot="parts"]').getByText(SECOND).waitFor();
  await openInbox(page);
  expect(await foot().locator("p").textContent()).toBe("");
  expect(await inbox().locator('[data-slot="ib-row"][data-open]').count()).toBe(0);
  await closeInbox(page);
}, 45_000);

test("the way in ends every grouping; it is gone under Habits and Notes and with an empty Inbox", async () => {
  const entry = page.locator('[data-slot="from-inbox"]');
  const modes = page.getByRole("group", { name: copy.today.groupingsLabel }).getByRole("button");
  const count = await modes.count();
  expect(count).toBe(5);
  for (let i = 0; i < count; i++) {
    await modes.nth(i).click();
    await entry.waitFor();
    expect(
      await entry.evaluate((el) => {
        const next = el.nextElementSibling;
        return next === null || next.matches('[data-slot="daylogs"]');
      }),
    ).toBe(true);
  }
  await modes.first().click();

  const reopen = async (filter: string) => {
    await page.evaluate((f) => sessionStorage.setItem("ursa.today-filter", f), filter);
    await page.reload();
    await page.waitForLoadState("networkidle");
    await page.locator('[data-slot="day-list"] > *').first().waitFor();
  };
  for (const [filter, shown] of [
    ["tasks", 1],
    ["habits", 0],
    ["notes", 0],
  ] as const) {
    await reopen(filter);
    expect(await entry.count()).toBe(shown);
  }

  const hidden = await db`update ursa.tasks set deleted_at = now()
    where deleted_at is null and project_id is null returning id`;
  try {
    await reopen("all");
    await page.locator('[data-slot="daylogs"]').waitFor();
    expect(await entry.count()).toBe(0);
  } finally {
    await db`update ursa.tasks set deleted_at = null where id in ${db(hidden.map((r) => r.id))}`;
  }
  expect(app.errors).toEqual([]);
}, 60_000);
