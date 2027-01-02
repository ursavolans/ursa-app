// Today on a large screen (#844): tasks beside habits and day notes, the line of finished tasks, a past
// day, the tabs and the modes, moving a task, with real touches. Own fictitious tasks.
import { afterAll, beforeAll, expect, test } from "bun:test";
import postgres from "postgres";
import { addDays, today } from "~/lib/dates";
import { copy } from "./support/copy";
import { type AppSession, E2E_URL, openApp, setMode, untilLaidOut } from "./support/session";

const STAMP = Date.now().toString(36);
const T = `e2e-day-${STAMP}`;
const YESTERDAY = addDays(today(), -1);
const { filters, groupModes } = copy.today;
const label = copy.largeScreen;
const name = (key: string) => `Dummy ${key} ${STAMP}`;
const TASKS = [
  ["one", "morning", "open", today()],
  ["two", "morning", "open", today()],
  ["noon", "day", "open", today()],
  ["late", "evening", "done", today()],
  ["past", "day", "done", YESTERDAY],
] as const;

let app: AppSession;
const db = postgres(process.env.DATABASE_URL ?? "", { max: 1, onnotice: () => {} });

const loc = (selector: string) => app.page.locator(selector);
const row = (key: string) =>
  loc('[data-slot="twrap"]:not([data-habit])').filter({ hasText: name(key) });
const part = (key: string) => loc(`[data-slot="part"][data-g="${key}"]`);
const fold = () => loc('[data-slot="done-fold"]');
const tab = (title: string) =>
  app.page
    .getByRole("group", { name: copy.today.tabsLabel })
    .getByRole("button", { name: title, exact: true });
const box = async (selector: string) => (await loc(selector).first().boundingBox())!;
/** The write of a move comes after the row is already in its new place */
async function untilSaved(key: string, field: "day_part" | "now", value: string) {
  let last: unknown;
  for (let i = 0; i < 50; i++) {
    const [task] =
      await db`select day_part, now_day::text as now from ursa.tasks where id = ${`${T}-${key}`}`;
    last = task?.[field];
    if (last === value) return;
    await Bun.sleep(100);
  }
  expect(last).toBe(value);
}

async function open(size = { width: 1180, height: 820 }) {
  await app.page.setViewportSize(size);
  await app.page.goto(E2E_URL);
  await app.page.waitForLoadState("networkidle");
  await untilLaidOut(app.page);
  await loc('[data-slot="day-cols"]').waitFor();
}
/** Holds a row and carries it to a point with the mouse */
async function carry(key: string, x: number, y: number) {
  const from = (await row(key).boundingBox())!;
  const x0 = from.x + 120;
  const y0 = from.y + from.height / 2;
  await app.page.mouse.move(x0, y0);
  await app.page.mouse.down();
  await loc('[data-slot="twrap"].is-drag').waitFor();
  for (let i = 1; i <= 10; i++) {
    await app.page.mouse.move(x0 + ((x - x0) * i) / 10, y0 + ((y - y0) * i) / 10);
    await app.page.waitForTimeout(30);
  }
  await app.page.mouse.up();
  await loc('[data-slot="twrap"].is-drag').waitFor({ state: "detached" });
}

beforeAll(async () => {
  for (const [i, [key, dayPart, status, date]] of TASKS.entries())
    await db`insert into ursa.tasks (id, title, date, first_planned_date, day_part, status, done_at, "order")
      values (${`${T}-${key}`}, ${name(key)}, ${date}, ${date}, ${dayPart}, ${status},
        ${status === "done" ? new Date() : null}, ${i - 50})`;
  await db`insert into ursa.time_entries (task_id, day, minutes) values (${`${T}-late`}, ${today()}, 65)`;
  app = await openApp({ hasTouch: true, waitForSelector: '[data-slot="parts"]' });
  await setMode(app.page, groupModes.parts);
}, 60_000);

afterAll(async () => {
  await app?.close();
  await db`delete from ursa.time_entries where task_id like ${`${T}%`}`;
  await db`delete from ursa.tasks where id like ${`${T}%`}`;
  await db.end();
});

test("All: tasks beside habits and notes; Tasks: the same rows over the full width", async () => {
  await open();
  const work = await box('[data-slot="day-cols"] > :first-child');
  const side = await box('[data-slot="day-cols"] > :last-child');
  expect(Math.round(side.x - work.x - work.width)).toBe(16);
  expect(work.width / side.width).toBeCloseTo(1.5, 1);
  // Behind the line between the columns, one under the other
  const habits = await box('[data-slot="day-habits"]');
  expect(Math.round(habits.x - side.x)).toBe(17);
  const notes = await box('[data-slot="daylogs"]');
  expect(notes.x).toBe(habits.x);
  expect(await part("morning").locator("[data-habit]").count()).toBe(0);
  // The name of a part stands beside its first task, level with its title
  const title = (await row("one").locator('[data-slot="tt"]').boundingBox())!;
  const head = (await part("morning").locator('[data-slot="part-name"]').boundingBox())!;
  expect(head.x + head.width).toBeLessThanOrEqual(title.x);
  expect(Math.abs(head.y + head.height / 2 - title.y - title.height / 2)).toBeLessThanOrEqual(4);

  await tab(filters.tasks).tap();
  await loc('[data-slot="day-habits"]').waitFor({ state: "detached" });
  expect((await box('[data-slot="day-cols"] > :first-child')).width).toBeCloseTo(
    side.x + side.width - work.x,
    0,
  );
  expect(await loc('[data-slot="daylogs"]').count()).toBe(0);
  await tab(filters.all).tap();
}, 60_000);

test("finished tasks stand open by default under their line with time and can be returned or folded (#877)", async () => {
  await open();
  const line = fold().locator("> button");
  const count = async () => Number(/\d+/.exec((await line.innerText())!)![0]);
  const before = await count();
  // Open by default on today (#877)
  expect(await line.getAttribute("aria-expanded")).toBe("true");
  expect(await row("late").count()).toBe(1);
  expect(await line.locator("small").innerText()).toMatch(/h/);
  await row("one").locator('[data-slot="ring"]').tap();
  await line.getByText(label.done(before + 1), { exact: true }).waitFor();
  expect(
    await fold()
      .locator('[data-slot="twrap"]')
      .filter({ hasText: name("one") })
      .count(),
  ).toBe(1);
  // Tapping the line folds and reopens it
  await line.tap();
  expect(await line.getAttribute("aria-expanded")).toBe("false");
  expect(await row("one").count()).toBe(0);
  await line.tap();
  await app.page.waitForTimeout(600);
  const surface = await box('[data-slot="panel-scroll"]');
  const last = (await fold().locator('[data-slot="twrap"]').last().boundingBox())!;
  expect(last.y + last.height).toBeLessThanOrEqual(surface.y + surface.height);
  await row("one").locator('[data-slot="ring"]').tap();
  await part("morning").getByText(name("one"), { exact: true }).waitFor();
  expect(await count()).toBe(before);
  await app.page.waitForLoadState("networkidle");
}, 60_000);

test("Settings can keep finished tasks folded on today while a past day stays open (#877)", async () => {
  await open();
  try {
    expect(await fold().locator("> button").getAttribute("aria-expanded")).toBe("true");
    // Toggle Fold finished tasks in Settings
    await app.page.getByRole("button", { name: copy.settings.openButton, exact: true }).tap();
    const sheet = app.page.locator('[data-slot="sheet"][data-state="open"]');
    await sheet.waitFor();
    const toggle = sheet.getByRole("switch", { name: copy.settings.foldFinishedTasks });
    await toggle.tap();
    expect(await toggle.getAttribute("aria-checked")).toBe("true");
    await sheet.getByRole("button", { name: copy.common.done }).tap();
    await sheet.waitFor({ state: "hidden" });
    expect(await fold().locator("> button").getAttribute("aria-expanded")).toBe("false");
    expect(await row("late").count()).toBe(0);

    // Past day still opens from the start
    const strip = loc(`[data-slot="days"] [data-d="${YESTERDAY}"]`);
    await strip.scrollIntoViewIfNeeded();
    await strip.tap();
    await row("past").waitFor();
    expect(await fold().locator("> button").getAttribute("aria-expanded")).toBe("true");
  } finally {
    await app.page.evaluate(() => localStorage.removeItem("lifeapp.v.foldDone"));
  }
}, 60_000);

test("a task is carried to another part of the day, and from Later to Now beside it", async () => {
  await open();
  const evening = await box('[data-slot="part"][data-g="evening"]');
  await carry("noon", evening.x + 200, evening.y + evening.height - 12);
  await part("evening").getByText(name("noon"), { exact: true }).waitFor();
  await untilSaved("noon", "day_part", "evening");

  await setMode(app.page, groupModes.now);
  const now = await box('[data-slot="part"][data-g="now"]');
  const later = await box('[data-slot="part"][data-g="later"]');
  expect(Math.abs(now.y - later.y)).toBeLessThanOrEqual(1);
  expect(later.x).toBeGreaterThan(now.x + now.width);
  await carry("two", now.x + now.width / 2, now.y + now.height / 2);
  await part("now").getByText(name("two"), { exact: true }).waitFor();
  await untilSaved("two", "now", today());
}, 60_000);

test("Habits stand beside the first habit; the other modes show the list of the phone", async () => {
  await app.page.setViewportSize({ width: 1180, height: 820 });
  await setMode(app.page, groupModes.parts);
  await tab(filters.habits).tap();
  await loc('[data-slot="habits-end"]').waitFor();
  const first = loc('[data-slot="parts"] [data-habit]').first();
  const side = loc('[data-slot="habit-side"]');
  await side.waitFor();
  expect(await side.getAttribute("data-id")).toBe(await first.getAttribute("data-id"));
  const row = (await first.boundingBox())!;
  expect((await side.boundingBox())!.x).toBeGreaterThan(row.x + row.width);
  const icon = await box('[data-slot="habit-title"] [data-slot="habit-tile"]');
  expect((await box('[data-slot="habit-title"] h2')).x).toBeGreaterThan(icon.x + icon.width);
  await setMode(app.page, groupModes.now);
  const later = await box('[data-slot="part"][data-g="later"]');
  const now = await box('[data-slot="part"][data-g="now"]');
  expect(later.y).toBeGreaterThanOrEqual(now.y + now.height);
  expect(later.x + later.width).toBeLessThan((await side.boundingBox())!.x);
  await tab(filters.all).tap();
  for (const mode of [groupModes.projects, groupModes.spheres, groupModes.timeline]) {
    await setMode(app.page, mode);
    expect(await loc('[data-slot="day-cols"]').count()).toBe(0);
    expect(await fold().count()).toBe(0);
  }
  await setMode(app.page, groupModes.parts);
  await loc('[data-slot="day-cols"]').waitFor();
  expect(app.errors).toEqual([]);
}, 60_000);

test("the name of a running timer leads to its task from another tab", async () => {
  await open({ width: 1133, height: 660 });
  await row("noon").locator('[data-slot="row-timer"]').tap();
  const pill = loc('[data-slot="timer-pill"]');
  await pill.waitFor();
  await tab(filters.notes).tap();
  await row("noon").waitFor({ state: "detached" });
  await pill.getByRole("button", { name: copy.timer.showOnToday(name("noon")) }).tap();
  await row("noon").waitFor();
  expect(await tab(filters.all).getAttribute("aria-pressed")).toBe("true");
  await app.page.waitForTimeout(500);
  const at = (await row("noon").boundingBox())!;
  const surface = await box('[data-slot="panel"]');
  expect(at.y).toBeGreaterThanOrEqual(surface.y);
  expect(at.y + at.height).toBeLessThanOrEqual((await pill.boundingBox())!.y);
  // Under 5 seconds nothing is recorded
  await pill.getByRole("button", { name: copy.timer.stopAndSave }).tap();
  await pill.waitFor({ state: "detached" });
}, 60_000);
