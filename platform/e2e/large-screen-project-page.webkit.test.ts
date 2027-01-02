// The page of a project on a large screen (#844): one page without tabs, the folded list, finished
// tasks, the menu of the next step, the pinned note and the jumps into the history, with real touches.
// Own fictitious records are removed at the end.
import { afterAll, beforeAll, expect, test } from "bun:test";
import type { Locator } from "playwright";
import postgres from "postgres";
import { addDays, today } from "~/lib/dates";
import { currentYear } from "~/lib/projects";
import { copy } from "./support/copy";
import {
  type AppSession,
  DEFAULT_VIEWPORT,
  E2E_URL,
  openApp,
  saveTask,
  saved,
  sheetSettled,
  taskForm,
  untilLaidOut,
} from "./support/session";

const STAMP = Date.now().toString(36);
const P = `e2e-page-${STAMP}`;
const LONG = `${P}-long`;
const FRESH = `${P}-fresh`;
const FROZEN = `${P}-frozen`;
const ENDED = `${P}-ended`;
const PINNED = "Fictitious floor stays";
const OLD_NOTE = "Fictitious wall is wide";
const STAGE_DAY = addDays(today(), -9);
const COVER =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
const title = (n: number) => `Dummy tile ${n} ${STAMP}`;
const LANDSCAPE = { width: 1180, height: 820 };

let app: AppSession;
const db = postgres(process.env.DATABASE_URL ?? "", { max: 1, onnotice: () => {} });
const label = copy.largeScreen;
const words = copy.projects;

const page = () => app.page.locator('[data-slot="pj-page"]');
const button = (name: string | RegExp) => page().getByRole("button", { name, exact: true });
const slot = () => page().locator('[data-list][data-slot="pjslot"]');
const openRows = () => page().locator('[data-slot="pj-tasks"] [data-slot="twrap"]');
const row = (name: string) => page().locator('[data-slot="twrap"]').filter({ hasText: name });
const ring = (name: string) => row(name).locator('[data-slot="ring"]');
const nextId = async (id = LONG) =>
  (await db`select next_task_id as id from ursa.projects where id = ${id}`)[0]!.id as string | null;
async function untilNext(id: string | null) {
  for (let i = 0; i < 100 && (await nextId()) !== id; i++) await Bun.sleep(100);
  expect(await nextId()).toBe(id);
}
/** Inside the surface, not under its edge */
async function inView(el: Locator) {
  const box = (await el.boundingBox())!;
  const surface = (await app.page.locator('[data-slot="sec-panel"]').boundingBox())!;
  expect(box.y).toBeGreaterThanOrEqual(surface.y);
  expect(box.y + box.height).toBeLessThanOrEqual(surface.y + surface.height);
}

async function open(id = LONG, size = LANDSCAPE) {
  await app.page.setViewportSize(size);
  await app.page.goto(`${E2E_URL}/projects/${id}`);
  await app.page.waitForLoadState("networkidle");
  await untilLaidOut(app.page);
  await page().waitFor();
}

beforeAll(async () => {
  const year = currentYear();
  const project = (id: string, name: string, more: object) =>
    db`insert into ursa.projects ${db({ id, title: `${name} ${STAMP}`, year, years: [year], order: 90, ...more })}`;
  await project(LONG, "Dummy kitchen", {
    vision: "A bright room",
    cover: COVER,
    deadline: addDays(today(), 40),
    links: db.json([{ url: "https://example.org/tiles", title: "Dummy tiles" }]),
  });
  await project(FRESH, "Dummy archive", {});
  await project(FROZEN, "Dummy course", { status: "frozen" });
  await project(ENDED, "Dummy trip", { status: "done", closed_at: new Date() });
  for (let i = 0; i < 11; i++)
    await db`insert into ursa.tasks (id, title, project_id, "order")
      values (${`${P}-t${i}`}, ${title(i)}, ${LONG}, ${i})`;
  await db`insert into ursa.tasks (id, title, project_id) values
    (${`${P}-f`}, ${`Dummy brush ${STAMP}`}, ${FROZEN})`;
  await db`insert into ursa.milestones (id, project_id, title, "order", achieved)
    values (${`${P}-m0`}, ${LONG}, 'Measure', 0, ${STAGE_DAY}), (${`${P}-m1`}, ${LONG}, 'Order', 1, null)`;
  await db`insert into ursa.project_notes (id, project_id, date, text) values
    (${`${P}-n0`}, ${LONG}, ${today()}, ${PINNED}),
    (${`${P}-n1`}, ${LONG}, ${addDays(today(), -4)}, ${`${OLD_NOTE}\n\n\n\n\n\n\n\n\n\nto the end`})`;
  await db`update ursa.projects set next_task_id = ${`${P}-t0`}, pinned_note_id = ${`${P}-n0`}
    where id = ${LONG}`;
  app = await openApp({ hasTouch: true });
}, 60_000);

afterAll(async () => {
  await app?.close();
  const own = `${P}%`;
  await db`update ursa.projects set next_task_id = null, pinned_note_id = null where id like ${own}`;
  await db`delete from ursa.project_notes where project_id like ${own}`;
  await db`delete from ursa.milestones where project_id like ${own}`;
  await db`delete from ursa.tasks where project_id like ${own}`;
  await db`delete from ursa.projects where id like ${own}`;
  await db.end();
});

test("tasks, history, vision, note and links stand on one page; a narrow window has the tabs", async () => {
  await open();
  expect(await app.page.locator('[data-slot="pj-tabs"]').count()).toBe(0);
  const work = (await page().locator('[data-slot="pj-work"]').boundingBox())!;
  const side = (await page().locator('[data-slot="pj-side"]').boundingBox())!;
  expect(Math.round(side.x - work.x - work.width)).toBe(28);
  expect(work.width / side.width).toBeCloseTo(1.5, 1);
  for (const part of ['[data-slot="pj-history"]', '[data-slot="ph-list"]'])
    expect((await page().locator(part).boundingBox())!.width).toBeCloseTo(work.width, 0);
  for (const part of ['[data-slot="pj-text"]', "[data-pinned]", '[data-slot="pl-row"]'])
    expect((await page().locator(part).boundingBox())!.x).toBeGreaterThanOrEqual(side.x);
  await inView(slot());

  await app.page.setViewportSize(DEFAULT_VIEWPORT);
  const tabs = app.page.getByRole("group", { name: words.screen.showGroup });
  await tabs.getByRole("button", { name: words.tabs.history, exact: true }).waitFor();
  expect(await page().count()).toBe(0);
  await app.page.setViewportSize(LANDSCAPE);
  await page().waitFor();
}, 60_000);

test("the head tells the deadline, and the cover opens from it", async () => {
  await open();
  const deadline = page().locator('[data-slot="pj-name"] [data-slot="pj-deadline"]');
  expect(await deadline.textContent()).toMatch(/^40 d left · /);
  await button(label.viewCover).tap();
  await app.page.getByRole("dialog", { name: words.notes.photoDialog }).waitFor();
  await app.page.keyboard.press("Escape");
}, 60_000);

test("five open tasks, the rest in place; finished ones make room and can be returned", async () => {
  await open();
  await page().getByText(label.tasks(10), { exact: true }).waitFor();
  expect(await openRows().count()).toBe(5);
  await button(label.showMore(5)).tap();
  expect(await openRows().count()).toBe(10);
  await button(label.showFewer).tap();
  for (const n of [1, 2, 3]) await ring(title(n)).tap();
  await button(label.showMore(2)).waitFor();
  expect(await openRows().count()).toBe(5);
  // Finished tasks stand open by default (#877); tapping folds and reopens
  await row(title(3)).waitFor();
  await button(label.done(3)).tap();
  await row(title(3)).waitFor({ state: "detached" });
  await button(label.done(3)).tap();
  await app.page.waitForTimeout(600);
  await inView(row(title(3)));
  // With Fold finished tasks enabled in Settings, ✓ N done starts closed (#877)
  try {
    await app.page.evaluate(() => {
      localStorage.setItem("lifeapp.v.foldDone", "folded");
      window.dispatchEvent(new Event("ursa:variant"));
    });
    await row(title(3)).waitFor({ state: "detached" });
    expect(await button(label.done(3)).getAttribute("aria-expanded")).toBe("false");
    await button(label.done(3)).tap();
    await row(title(3)).waitFor();
  } finally {
    await app.page.evaluate(() => {
      localStorage.removeItem("lifeapp.v.foldDone");
      window.dispatchEvent(new Event("ursa:variant"));
    });
  }
  await row(title(3)).waitFor();
  for (const n of [1, 2, 3]) await ring(title(n)).tap();
  await page().getByText(label.tasks(10), { exact: true }).waitFor();
  expect(await page().locator('[data-slot="done-fold"]').count()).toBe(0);

  await app.page.setViewportSize({ width: 1024, height: 1366 });
  await button(label.showMore(3)).waitFor();
  expect(await openRows().count()).toBe(7);
  await app.page.waitForLoadState("networkidle");
}, 60_000);

test("a new task is shown, although the list was folded", async () => {
  const name = `Dummy new ${STAMP}`;
  await open();
  await button(label.newTask).tap();
  const form = taskForm(app.page);
  await sheetSettled(form);
  await form.getByRole("textbox").first().fill(name);
  await saveTask(app.page);
  await row(name).waitFor();
  await inView(row(name));
  await button(label.showFewer).waitFor();
  await db`delete from ursa.tasks where title = ${name}`;
}, 60_000);

test("the next step is chosen from the menu, cleared, and has no heir when finished", async () => {
  await open();
  const pick = (name: string) => app.page.getByRole("menuitemradio", { name, exact: true }).tap();
  await button(label.changeStep).tap();
  await pick(title(4));
  await slot().getByText(title(4)).waitFor();
  await untilNext(`${P}-t4`);
  await row(title(0)).waitFor();
  // Finished: it goes to the finished tasks (open by default, #877)
  await ring(title(4)).tap();
  await button(label.chooseStep).waitFor();
  expect(await slot().count()).toBe(0);
  await button(label.done(1)).waitFor();
  await ring(title(4)).tap();
  await slot().waitFor();
  await button(label.changeStep).tap();
  await app.page.getByRole("menuitem", { name: label.clearStep, exact: true }).tap();
  await button(label.chooseStep).waitFor();
  await untilNext(null);
  await button(label.chooseStep).tap();
  await pick(title(0));
  await untilNext(`${P}-t0`);
}, 60_000);

test("a task held and dragged to the heading becomes the next step", async () => {
  await db`update ursa.projects set next_task_id = null where id = ${LONG}`;
  await open();
  const from = (await row(title(2)).boundingBox())!;
  const to = (await page().locator('[data-slot="pjslot"]').boundingBox())!;
  const x = from.x + 200;
  const y = from.y + from.height / 2;
  await app.page.mouse.move(x, y);
  await app.page.mouse.down();
  await app.page.waitForTimeout(500);
  for (let i = 1; i <= 10; i++) {
    await app.page.mouse.move(x, y + ((to.y + to.height / 2 - y) * i) / 10);
    await app.page.waitForTimeout(30);
  }
  await app.page.mouse.up();
  await slot().getByText(title(2)).waitFor();
  await untilNext(`${P}-t2`);
  await db`update ursa.projects set next_task_id = ${`${P}-t0`} where id = ${LONG}`;
}, 60_000);

/** The day of the finished stage, from its form */
async function stageDay() {
  await page().locator('[data-stage][data-state="reached"] [data-slot="stage-open"]').first().tap();
  await app.page
    .locator('[data-slot="sheet"][data-state="open"]')
    .getByRole("button", { name: words.milestones.openInHistory, exact: true })
    .tap();
}

test("the pinned note is told once, and the jumps stay on the page", async () => {
  await open();
  const pinned = page().locator(`[data-note-id="${P}-n0"]`);
  const scroll = app.page.locator('[data-slot="sec-scroll"]');
  const lit = (el: Locator) => el.evaluate((e) => e.getAnimations().length);
  expect(await page().getByText(PINNED).count()).toBe(1);
  await button(label.pinnedLine).tap();
  await inView(page().locator("[data-pinned]"));
  expect(await lit(page().locator("[data-pinned]"))).toBe(1);

  await button(words.history.notesOnly).tap();
  await page().getByText(PINNED).nth(1).waitFor();
  await scroll.evaluate((el) => (el.scrollTop = 0));
  await button(words.history.openInHistory).tap();
  await inView(pinned);

  // The open list moves only the right column
  const gap = () =>
    page().evaluate((el) => {
      const top = (slot: string) =>
        el.querySelector(`[data-slot="${slot}"]`)!.getBoundingClientRect().top;
      return top("pj-work") - top("pj-name");
    });
  const before = await gap();
  await page().locator('[data-slot="stages-row"]').tap();
  await page().locator('[data-slot="stages-at"] [data-stage]').first().waitFor();
  expect(await gap()).toBe(before);
  // A day with a stage only is not among the notes: the whole history returns
  await scroll.evaluate((el) => (el.scrollTop = 0));
  await stageDay();
  const day = page().locator(`[data-slot="ph-day"][data-day="${STAGE_DAY}"]`);
  await day.waitFor();
  await inView(day);

  await app.page.emulateMedia({ reducedMotion: "reduce" });
  await day.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  await scroll.evaluate((el) => (el.scrollTop = 0));
  await stageDay();
  await inView(day);
  expect(await lit(day)).toBe(0);
  await app.page.emulateMedia({ reducedMotion: null });
}, 60_000);

test("a new, a frozen and an ended project say what fits them", async () => {
  await open(FRESH);
  for (const name of [
    label.firstTask,
    words.milestones.addStagesButton,
    words.screen.addVision,
    words.links.newButton,
    words.notes.newButton,
  ])
    expect(await button(name).count()).toBe(1);
  expect(await button(label.newTask).count()).toBe(0);
  expect((await button(label.firstTask).boundingBox())!.height).toBeGreaterThanOrEqual(52);

  // The first stages are typed at the top of the right column; the caret stays for the next one (#870)
  await button(words.milestones.addStagesButton).tap();
  const field = page().getByLabel(words.milestones.typing, { exact: true });
  await field.fill("Fictitious first stage");
  await saved(app.page, "Fictitious first stage", () => field.press("Enter"));
  await page().locator('[data-slot="stages-at"] [data-stage]').waitFor();
  expect(await field.evaluate((el) => el === document.activeElement)).toBe(true);
  expect(await field.inputValue()).toBe("");

  await open(FROZEN);
  await button(words.screen.statusButton(words.statuses.frozen)).waitFor();
  expect(await page().locator('[data-slot="pj-cover"]').count()).toBe(1);
  expect(await page().locator("[data-next]").count()).toBe(0);
  expect(await button(words.milestones.addStagesButton).count()).toBe(1);
  expect(await button(label.newTask).count()).toBe(1);

  // Main link appears under Vision on the large screen while Links keeps the other links (#872)
  await app.page.getByRole("button", { name: words.screen.moreButton, exact: true }).tap();
  await app.page.getByRole("menuitem", { name: words.screen.projectSettings }).tap();
  const sheet = app.page.locator('[data-slot="sheet"][data-state="open"]');
  await sheet.waitFor();
  await sheet.getByLabel(words.sheet.linkField, { exact: true }).fill("garden.example");
  await saved(app.page, "garden.example", () =>
    sheet.getByRole("button", { name: copy.forms.save }).tap(),
  );
  await sheet.waitFor({ state: "hidden" });
  const mainLink = page().locator('[data-slot="pj-main-link"]');
  await mainLink.waitFor();
  expect((await mainLink.textContent())?.trim()).toContain("garden.example");
  await app.page.getByRole("button", { name: words.screen.moreButton, exact: true }).tap();
  await app.page.getByRole("menuitem", { name: words.screen.projectSettings }).tap();
  await sheet.waitFor();
  await sheet.getByLabel(words.sheet.linkField, { exact: true }).fill("");
  await saved(app.page, "Dummy course", () =>
    sheet.getByRole("button", { name: copy.forms.save }).tap(),
  );
  await sheet.waitFor({ state: "hidden" });
  await mainLink.waitFor({ state: "detached" });

  await open(ENDED);
  await button(words.screen.statusButton(words.statuses.done)).waitFor();
  expect(await button(label.newTask).count()).toBe(0);
  expect(await button(label.firstTask).count()).toBe(0);
  expect(await button(words.milestones.addStagesButton).count()).toBe(0);
  expect(await button(words.screen.addResults).count()).toBe(1);
  expect(app.errors).toEqual([]);
}, 60_000);
