// Tabs of Today and the menu of groupings (#840) at 390 px, with real touches: All, Tasks, Habits and
// Notes in every grouping, the place of the menu, the end of Habits.
import { afterAll, beforeAll, expect, test } from "bun:test";
import type { Locator, Page } from "playwright";
import { addDays, today } from "../src/lib/dates";
import { copy } from "./support/copy";
import { redChannel } from "./support/pixels";
import {
  type AppSession,
  E2E_URL,
  habitForm,
  openApp,
  pickTheme,
  setMode,
  showToday,
} from "./support/session";

const { filters, groupModes } = copy.today;
let app: AppSession;
let page: Page;

const tab = (name: string) =>
  page
    .getByRole("group", { name: copy.today.tabsLabel })
    .getByRole("button", { name, exact: true });
const menu = () => page.locator('[data-slot="group-menu"]');
const tasks = () => page.locator('[data-slot="twrap"]:not([data-habit])');
const habits = () => page.locator('[data-slot="twrap"][data-habit]');
const notes = () => page.locator('[data-slot="daylogs"]');

async function tapAt(target: Locator) {
  const box = (await target.boundingBox())!;
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
}
async function tapTab(name: string) {
  await tapAt(tab(name));
  await page.locator('[data-slot="day-tabs"] [aria-pressed="true"]', { hasText: name }).waitFor();
}

beforeAll(async () => {
  app = await openApp({ hasTouch: true, waitForSelector: '[data-slot="parts"]' });
  page = app.page;
  await setMode(page, groupModes.parts);
}, 60_000);
afterAll(async () => {
  await app?.close();
});

test("one tap shows only tasks, only habits or only the day notes", async () => {
  expect(await tab(filters.all).getAttribute("aria-pressed")).toBe("true");
  expect(await tasks().count()).toBeGreaterThan(0);
  expect(await habits().count()).toBeGreaterThan(0);
  expect(await notes().count()).toBe(1);

  await tapTab(filters.tasks);
  expect(await tasks().count()).toBeGreaterThan(0);
  expect(await habits().count()).toBe(0);
  expect(await notes().count()).toBe(0);

  await tapTab(filters.habits);
  expect(await tasks().count()).toBe(0);
  expect(await habits().count()).toBeGreaterThan(0);

  await tapTab(filters.notes);
  expect(await page.locator('[data-slot="parts"]').count()).toBe(0);
  expect(await notes().count()).toBe(1);
  // Nothing to group
  expect(await menu().count()).toBe(0);
  await tapTab(filters.all);
}, 45_000);

test("the menu names the five groupings; its button stands on the line of the first heading", async () => {
  for (const [name, heading] of [
    [groupModes.projects, '[data-slot="part"]:not([data-empty]) [data-slot="part-name"]'],
    [groupModes.spheres, '[data-slot="part"]:not([data-empty]) [data-slot="part-name"]'],
    [groupModes.now, '[data-g="now"] [data-slot="part-name"]'],
    [groupModes.timeline, '[data-slot="tl-thread"] > :first-child'],
    [groupModes.parts, '[data-slot="part"]:not([data-empty]) [data-slot="part-name"]'],
  ] as const) {
    await tapAt(menu());
    const items = page.getByRole("menuitemradio");
    await items.first().waitFor();
    expect(await items.allInnerTexts()).toEqual([
      groupModes.parts,
      groupModes.projects,
      groupModes.spheres,
      groupModes.now,
      groupModes.timeline,
    ]);
    await page.getByRole("menuitemradio", { name, exact: true }).tap();
    await page.getByRole("button", { name: copy.today.groupingMenu(name), exact: true }).waitFor();
    await items.first().waitFor({ state: "detached" });
    expect(await menu().count()).toBe(1);
    const [button, line] = [
      (await menu().boundingBox())!,
      (await page.locator(heading).first().boundingBox())!,
    ];
    const middle = (b: typeof button) => b.y + b.height / 2;
    expect(Math.abs(middle(button) - middle(line))).toBeLessThanOrEqual(2);
    // The chevron follows the name
    const chevron = (await menu().locator("svg").boundingBox())!;
    expect(chevron.x).toBeGreaterThan(button.x + button.width / 2);
    expect(chevron.x + chevron.width).toBeLessThanOrEqual(button.x + button.width + 1);
  }
}, 60_000);

test("after a choice with the keyboard the focus stands on the new button", async () => {
  const focusedItem = (name: string) =>
    page.getByRole("menuitemradio", { name, exact: true }).and(page.locator(":focus"));
  await menu().focus();
  await page.keyboard.press("Enter");
  await focusedItem(groupModes.parts).waitFor();
  await page.keyboard.press("End");
  // Radix moves focus asynchronously. Enter must reach Timeline, not the previous item.
  await focusedItem(groupModes.timeline).waitFor();
  await page.keyboard.press("Enter");
  await page.locator('[data-slot="tl-menu"] [data-slot="group-menu"]:focus').waitFor();
  await setMode(page, groupModes.parts);
}, 45_000);

test("the tabs work in Timeline, where Now stays", async () => {
  await setMode(page, groupModes.timeline);
  const timeline = page.locator('[data-slot="timeline"]');
  await tapTab(filters.habits);
  const text = await timeline.innerText();
  expect(text).toContain(copy.seed.habits.walk);
  expect(text).not.toContain(copy.seed.tasks.callFriend);
  expect(await page.locator('[data-slot="tl-now"]').count()).toBe(1);
  await tapTab(filters.tasks);
  expect(await timeline.innerText()).toContain(copy.seed.tasks.callFriend);
  expect(await timeline.innerText()).not.toContain(copy.seed.habits.walk);
  await tapTab(filters.all);
  await setMode(page, groupModes.parts);
}, 45_000);

test("in Timeline the menu stays in its place while the rows dissolve before it (#845)", async () => {
  try {
    for (const theme of [copy.settings.themeFrosted, copy.settings.themeAtlas]) {
      await pickTheme(page, theme);
      // A low window leaves the list something to scroll
      await page.setViewportSize({ width: 390, height: 560 });
      await page.goto(E2E_URL + "/");
      await page.waitForLoadState("networkidle");
      await setMode(page, groupModes.timeline);
      await page.locator('[data-slot="timeline"]').waitFor();
      const list = page.locator('[data-slot="panel-scroll"]');
      const scrollTo = async (top: number) => {
        await list.evaluate((el, y) => (el.scrollTop = y), top);
        await page.waitForTimeout(300);
      };
      await scrollTo(0);
      const button = (await menu().boundingBox())!;
      await scrollTo(60);
      expect(await list.evaluate((el) => el.scrollTop)).toBe(60);
      expect(await menu().boundingBox()).toEqual(button);

      // White rows in the whole list: none of them reaches the button, further down they are there
      await menu().evaluate((el) => (el.style.visibility = "hidden"));
      const paint = (color: string) =>
        page
          .locator('[data-slot="timeline"]')
          .evaluate((el, c) => ((el as HTMLElement).style.background = c), color);
      const red = async (y: number) => {
        const values = await redChannel(page, {
          x: Math.round(button.x) + 4,
          y: Math.round(y),
          width: Math.round(button.width) - 8,
          height: 4,
        });
        return values.reduce((a, b) => a + b, 0) / values.length;
      };
      const places = [button.y + 2, button.y + button.height - 4, button.y + button.height + 40];
      const bare = [];
      for (const y of places) bare.push(await red(y));
      await paint("#fff");
      const lit = [];
      for (const y of places) lit.push(await red(y));
      await paint("");
      await menu().evaluate((el) => (el.style.visibility = ""));
      expect(Math.abs(lit[0]! - bare[0]!)).toBeLessThan(6);
      expect(Math.abs(lit[1]! - bare[1]!)).toBeLessThan(6);
      expect(lit[2]! - bare[2]!).toBeGreaterThan(80);

      // Still a button there
      await tapAt(menu());
      await page.getByRole("menuitemradio").first().waitFor();
      await page.keyboard.press("Escape");
      await page.getByRole("menuitemradio").first().waitFor({ state: "detached" });
      await setMode(page, groupModes.parts);
      await page.waitForLoadState("networkidle");
    }
  } finally {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForLoadState("networkidle");
    await pickTheme(page, copy.settings.themeFrosted);
    await page.goto(E2E_URL + "/");
    await page.locator('[data-slot="parts"]').waitFor();
    // A tap before hydration is lost
    await page.waitForLoadState("networkidle");
  }
}, 120_000);

test("Habits ends with a new habit and the way to All habits; Back returns to the tab", async () => {
  await tapTab(filters.habits);
  await tapAt(page.getByRole("button", { name: copy.today.newHabit, exact: true }));
  await habitForm(page).waitFor();
  await page.keyboard.press("Escape");
  await habitForm(page).waitFor({ state: "detached" });
  await page.getByRole("link", { name: copy.today.allHabits }).tap();
  await page.waitForURL(E2E_URL + "/habits");
  await page.getByRole("button", { name: copy.common.back, exact: true }).tap();
  await page.waitForURL(E2E_URL + "/");
  await habits().first().waitFor();
  expect(await tasks().count()).toBe(0);
}, 45_000);

test("a day without rows speaks about the chosen tab and keeps the menu", async () => {
  // The seeded habits began 14 days ago
  await page.locator('[data-slot="date-btn"]').click();
  await page.locator('[data-slot="cal"][data-state="open"]').waitFor();
  await page
    .locator(`[data-slot="cal"] [data-slot="day"][data-d="${addDays(today(), -20)}"]`)
    .click();
  await page.locator('[data-slot="cal-pv-open"]').click();
  await page.locator('[data-slot="cal"]').waitFor({ state: "detached" });
  await page.getByText(copy.today.emptyHabits).waitFor();
  expect(await page.getByText(copy.today.emptyDayHint).count()).toBe(0);
  expect(await menu().count()).toBe(1);
  await setMode(page, groupModes.timeline);
  await tapTab(filters.notes);
  await page.getByText(copy.today.emptyNotes).waitFor();
  expect(await menu().count()).toBe(1);
  await tapTab(filters.all);
  await setMode(page, groupModes.parts);
  await showToday(page);
}, 45_000);

test("light on the rule marks the chosen word in both themes", async () => {
  /** Brightest point of the rule under a word */
  const light = async (name: string) => {
    const b = (await tab(name).boundingBox())!;
    const clip = { x: Math.round(b.x), y: Math.round(b.y + b.height) - 2, width: 18, height: 2 };
    return Math.max(...(await redChannel(page, clip)));
  };
  try {
    for (const theme of [copy.settings.themeFrosted, copy.settings.themeAtlas]) {
      await pickTheme(page, theme);
      await page.goto(E2E_URL + "/");
      await page.locator('[data-slot="parts"]').waitFor();
      await page.waitForLoadState("networkidle");
      await tapTab(filters.habits);
      expect(await light(filters.habits)).toBeGreaterThan((await light(filters.tasks)) + 60);
      await tapTab(filters.tasks);
      expect(await light(filters.tasks)).toBeGreaterThan((await light(filters.habits)) + 60);
      await tapTab(filters.all);
    }
  } finally {
    await pickTheme(page, copy.settings.themeFrosted);
  }
  expect(app.errors).toEqual([]);
}, 90_000);
