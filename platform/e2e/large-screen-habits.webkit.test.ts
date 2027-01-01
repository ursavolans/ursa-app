// The selected habit beside its list on a large screen (#878).
import { addDays, today } from "~/lib/dates";
import { copy } from "./support/copy";
import { afterAll, beforeAll, expect, test } from "bun:test";
import type { Locator, Page } from "playwright";
import { type AppSession, E2E_URL, openApp, untilLaidOut } from "./support/session";

const landscape = { width: 1180, height: 820 };
let app: AppSession;
let page: Page;
beforeAll(async () => {
  app = await openApp({ hasTouch: true, viewport: landscape });
  page = app.page;
  await untilLaidOut(page);
});
afterAll(async () => await app?.close());
async function tap(target: Locator) {
  await target.scrollIntoViewIfNeeded();
  const box = await target.boundingBox();
  if (!box) throw new Error("Missing control");
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
}
const slot = (name: string) => page.locator('[data-slot="' + name + '"]');
const side = (id: string) =>
  page.locator('[data-slot="habit-side"][data-id="seed-habit-' + id + '"]');
test("All opens Habits with the tapped habit. A second choice and marks stay on Today", async () => {
  await tap(page.locator('[data-slot="day-habits"] [data-id="seed-habit-water"] [data-slot="tt"]'));
  await side("water").waitFor();
  await tap(page.locator('[data-id="seed-habit-walk"][data-habit] [data-slot="tt"]'));
  await side("walk").waitFor();
  await tap(page.locator('[data-id="seed-habit-water"][data-habit] [data-slot="tt"]'));
  await side("water").waitFor();
  expect(new URL(page.url()).pathname).toBe("/");
  const row = page.locator("[data-habit][aria-current=true]");
  expect(await row.getAttribute("data-id")).toBe("seed-habit-water");
  await tap(row.locator('[data-slot="habit-step"] button').last());
  await row.getByText(/4\s*\/\s*8/).waitFor();
  await tap(row.locator('[data-slot="habit-step"] button').first());
  await row.getByText(/3\s*\/\s*8/).waitFor();
  await tap(slot("hmonth").locator("button[data-today]"));
  await slot("hday").waitFor();
});
test("All habits and direct links keep both columns on the surface", async () => {
  for (const viewport of [
    landscape,
    { width: 820, height: 1180 },
    { width: 744, height: 1000 },
    { width: 1133, height: 660 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto(E2E_URL + "/habits/seed-habit-walk");
    await side("walk").waitFor();
    const list = await slot("habit-list").boundingBox(),
      detail = await slot("habit-side").boundingBox();
    expect(list!.x + list!.width).toBeLessThan(detail!.x);
    expect(
      await slot("habit-pair").evaluate((el) => el.scrollWidth - el.clientWidth),
    ).toBeLessThanOrEqual(1);
    await tap(
      page.locator('[data-slot="habit-row"][data-id="seed-habit-water"] [data-slot="habit-name"]'),
    );
    await side("water").waitFor();
  }
  expect(app.errors).toEqual([]);
}, 90000);

test("an archive choice is visible, and closing the archive returns to the active list", async () => {
  await page.goto(E2E_URL + "/habits");
  await slot("habit-side").waitFor();
  const first = await slot("habit-side").getAttribute("data-id");
  await tap(
    page.locator('[data-slot="habit-row"][data-id="seed-habit-water"] [data-slot="habit-more"]'),
  );
  await page.getByRole("menuitem", { name: copy.habits.list.archive }).tap();
  const archive = slot("habit-archive").locator(":scope > button");
  await tap(archive);
  await tap(slot("habit-ended").locator('[data-slot="habit-name"]').first());
  await side("water").waitFor();
  await tap(archive);
  expect(await slot("habit-side").getAttribute("data-id")).toBe(first);
  await page.goto(E2E_URL + "/habits/seed-habit-water");
  await side("water").waitFor();
  expect(await archive.getAttribute("aria-expanded")).toBe("true");
  await slot("habit-ended")
    .getByRole("button", { name: copy.habits.list.restore("Water") })
    .tap();
  await slot("habit-archive").waitFor({ state: "detached" });
});

test("a day before the first plan has no detail column", async () => {
  await page.goto(E2E_URL);
  await untilLaidOut(page);
  await slot("habit-side").waitFor();
  await tap(slot("date-btn"));
  const past = addDays(today(), -21);
  const card = slot("cal").locator(`[data-slot="day"][data-d="${past}"]`);
  await card.tap();
  await page.getByRole("button", { name: copy.calendar.openDay }).tap();
  await slot("cal").waitFor({ state: "detached" });
  await page.getByText(copy.today.emptyHabits, { exact: true }).waitFor();
  expect(await slot("habit-side").count()).toBe(0);
});
