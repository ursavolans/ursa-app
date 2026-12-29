// #477: Subscriptions (per-currency monthly average, Trial badge, Mark renewed + Undo,
// gentle Today pre-renewal reminder, Paused section, Search). WebKit 390×844 with touch input.
import { afterAll, beforeAll, expect, test } from "bun:test";
import type { Page } from "playwright";
import postgres from "postgres";
import { addDays, today } from "../src/lib/dates";
import { copy } from "./support/copy";
import { type AppSession, E2E_URL, openApp, sheetSettled } from "./support/session";

const db = postgres(process.env.DATABASE_URL ?? "", { max: 1, onnotice: () => {} });
const now = today();
const IN_2_DAYS = addDays(now, 2);
const IN_20_DAYS = addDays(now, 20);
let app: AppSession;
let page: Page;

const clear = async () => {
  await db`delete from ursa.subscriptions`;
};

beforeAll(async () => {
  await clear();
  app = await openApp({
    waitForPath: "/menu",
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  });
  page = app.page;
}, 60_000);

afterAll(async () => {
  await app?.close();
  await clear();
  await db.end();
});

const { subscriptions: subs } = copy;
const CLOUD_BACKUP = "Cloud backup";
const DESIGN_SUITE = "Design Suite";
const VIDEO_STREAM = "Video Stream";
const EUR_10 = "€10";
const USD_20 = "$20";
const COUNTS_LINE = "2 active · 1 trial · 1 paused";
const ENDS_2_DAYS = "Ends in 2 days";
const DUE_TRIAL_META = "€15 · Ends in 2 days";
const press = (name: string | RegExp) =>
  page
    .getByRole("button", { name, exact: typeof name === "string" })
    .first()
    .tap();
const closed = () => page.locator('[data-slot="sheet"]').waitFor({ state: "detached" });

test("Menu opens Subscriptions; per-currency totals, Trial badge, Mark renewed + Undo", async () => {
  await page.goto(E2E_URL + "/menu");
  await page.waitForLoadState("networkidle");
  await page.getByRole("link", { name: subs.title }).tap();
  await page.waitForURL(E2E_URL + "/subscriptions");
  await page.getByRole("heading", { level: 1, name: subs.title }).waitFor();
  await page.getByText(subs.empty, { exact: true }).waitFor();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

  // Add an active yearly EUR subscription (€120/yr = €10/mo) far in the future
  await press(subs.newButton);
  const ed = page.locator('[data-slot="sub-ed"]');
  await ed.waitFor();
  await sheetSettled(ed);
  await ed.getByLabel(subs.fieldService, { exact: true }).fill(CLOUD_BACKUP);
  await ed.getByLabel(subs.fieldPrice, { exact: true }).fill("120");
  await ed.getByRole("button", { name: subs.cycleYearly, exact: true }).tap();
  await ed.getByLabel(subs.fieldRenewal, { exact: true }).fill(IN_20_DAYS);
  await ed.getByLabel(subs.fieldPayment, { exact: true }).fill("Nordea Visa");
  await press(copy.common.save);
  await closed();

  // Seed a USD active subscription, an upcoming Trial (in 2 days), and a Paused one
  await db`insert into ursa.subscriptions (id, name, amount, currency, cycle, next_renewal, status, remind_days, payment_method) values
    ('sub-usd', 'AI Assistant', 20, 'USD', 'monthly', ${IN_20_DAYS}, 'active', 3, 'Apple Pay'),
    ('sub-trial', 'Design Suite', 15, 'EUR', 'monthly', ${IN_2_DAYS}, 'trial', 3, ''),
    ('sub-paused', 'Video Stream', 12, 'EUR', 'monthly', ${IN_2_DAYS}, 'paused', 3, '')`;

  await page.goto(E2E_URL + "/subscriptions");
  await page.waitForLoadState("networkidle");

  // Summary shows €10 and $20 separately (excluding Trial and Paused)
  const summary = page.locator('[data-slot="sub-summary"]');
  await summary.getByText(EUR_10).waitFor();
  await summary.getByText(USD_20).waitFor();
  await summary.getByText(COUNTS_LINE).waitFor();

  // Trial stands first (nearest renewal date) with Trial badge
  const rows = page.locator('[data-slot="sub-list"] [data-slot="sub-row"]');
  expect(await rows.count()).toBe(3);
  await rows.first().getByText(DESIGN_SUITE).waitFor();
  await rows.first().locator('[data-slot="sub-trial-badge"]').waitFor();
  await rows.first().getByText(ENDS_2_DAYS).waitFor();

  // Paused section expands cleanly
  await press(subs.paused(1));
  await page.locator('[data-slot="habit-ended"]').getByText(VIDEO_STREAM).waitFor();

  // Mark renewed advances the date and offers Undo
  await rows.first().tap();
  await ed.waitFor();
  await sheetSettled(ed);
  await press(subs.markRenewed);
  await closed();
  await page.getByText(subs.renewedPattern).waitFor();
  await press(copy.inbox.undo);
  await page.getByText(copy.kinds.restored).waitFor();
}, 60_000);

test("Today surfaces gentle reminder for due renewal, tap opens sheet; Search finds subscription", async () => {
  await page.goto(E2E_URL + "/");
  await page.waitForLoadState("networkidle");
  const due = page.locator('[data-slot="sub-due"]');
  await due.waitFor();
  await due.getByText(DESIGN_SUITE).waitFor();
  await due.getByText(DUE_TRIAL_META).waitFor();
  // Cloud backup (20 days away) and Video Stream (paused) must NOT surface
  expect(await due.getByText(CLOUD_BACKUP).count()).toBe(0);
  expect(await due.getByText(VIDEO_STREAM).count()).toBe(0);

  // Tapping the reminder opens its edit sheet right over Today
  await due.locator('[data-slot="sub-due-row"]').first().tap();
  const ed = page.locator('[data-slot="sub-ed"]');
  await ed.waitFor();
  await sheetSettled(ed);
  await press(copy.common.cancel);
  await closed();

  // Search finds by payment method and deletes with Undo
  await page.goto(E2E_URL + "/search");
  await page.waitForLoadState("networkidle");
  await page.getByRole("searchbox", { name: copy.search.title }).fill("nordea backup");
  await page.locator('[data-slot="search-part"][data-kind="subscriptions"] button').tap();
  await ed.waitFor();
  await sheetSettled(ed);
  await press(subs.deleteButton);
  await closed();
  await page.getByText(subs.deleted).waitFor();
  await press(copy.inbox.undo);
  await page.getByText(copy.kinds.restored).waitFor();
  expect(app.errors).toEqual([]);
}, 60_000);
