// A project on a large screen (#525): vision beside the pinned note, the day of a task, "→ Today" and
// Undo, with real touches. Own fictitious records are removed at the end.
import { afterAll, beforeAll, expect, test } from "bun:test";
import postgres from "postgres";
import { addDays, today } from "~/lib/dates";
import { dayDateLine } from "~/lib/format";
import { currentYear } from "~/lib/projects";
import { copy } from "./support/copy";
import { type AppSession, DEFAULT_VIEWPORT, E2E_URL, openApp } from "./support/session";

const STAMP = Date.now().toString(36);
const PROJECT = `e2e-large-${STAMP}`;
const NOTE = `${PROJECT}-note`;
const LATER = addDays(today(), 40);
/** Another day of the same month, so that the month opens on it */
const OTHER = ["15", "16"].map((d) => `${LATER.slice(0, 8)}${d}`).find((d) => d !== LATER)!;
const TASKS = {
  next: { id: `${PROJECT}-a`, title: `Dummy dated ${STAMP}`, date: LATER },
  undated: { id: `${PROJECT}-b`, title: `Dummy undated ${STAMP}`, date: null },
  series: { id: `${PROJECT}-c`, title: `Dummy series ${STAMP}`, date: today() },
};

let app: AppSession;
const db = postgres(process.env.DATABASE_URL ?? "", { max: 1, onnotice: () => {} });
const label = copy.largeScreen;

const dateOf = async (id: string) =>
  (
    await db`select date::text, first_planned_date::text as planned, carried_count as carried, "order"
      from ursa.tasks where id = ${id}`
  )[0];
async function until(id: string, date: string | null) {
  for (let i = 0; i < 100 && (await dateOf(id))?.date !== date; i++) await Bun.sleep(100);
  return dateOf(id);
}

const row = (title: string) =>
  app.page.locator('[data-slot="pj-tab"] [data-slot="twrap"]').filter({ hasText: title });
const day = (title: string, name: string) =>
  row(title).getByRole("button", { name: label.day(name), exact: true });
const toToday = (title: string) =>
  row(title).getByRole("button", { name: label.toToday, exact: true });
const undo = () => app.page.getByRole("button", { name: label.undo, exact: true }).tap();
const toast = (text: string) => app.page.getByText(text, { exact: true }).waitFor();

async function open(size = { width: 1180, height: 820 }) {
  await app.page.setViewportSize(size);
  await app.page.goto(`${E2E_URL}/projects/${PROJECT}`);
  await app.page.waitForLoadState("networkidle");
  await row(TASKS.next.title).waitFor();
}

beforeAll(async () => {
  const year = currentYear();
  await db`insert into ursa.projects (id, title, vision, year, years, "order")
    values (${PROJECT}, ${`Dummy terrace ${STAMP}`}, ${"A quiet corner"}, ${year}, ${[year]}, 95)`;
  for (const [i, t] of [TASKS.next, TASKS.undated].entries())
    await db`insert into ursa.tasks (id, title, project_id, date, first_planned_date, carried_count, "order")
      values (${t.id}, ${t.title}, ${PROJECT}, ${t.date}, ${t.date}, ${t.date ? 2 : 0}, ${i + 7})`;
  const { series } = TASKS;
  await db`insert into ursa.tasks (id, title, project_id, date, first_planned_date, "repeat", "order")
    values (${series.id}, ${series.title}, ${PROJECT}, ${series.date}, ${series.date},
      ${db.json({ unit: "day", every: 1 })}, 9)`;
  await db`insert into ursa.project_notes (id, project_id, date, text)
    values (${NOTE}, ${PROJECT}, ${today()}, ${"Fictitious measurements"})`;
  await db`update ursa.projects set next_task_id = ${TASKS.next.id}, pinned_note_id = ${NOTE}
    where id = ${PROJECT}`;
  app = await openApp({ hasTouch: true });
}, 60_000);

afterAll(async () => {
  await app?.close();
  await db`update ursa.projects set next_task_id = null, pinned_note_id = null where id = ${PROJECT}`;
  await db`delete from ursa.project_notes where project_id = ${PROJECT}`;
  await db`delete from ursa.tasks where project_id = ${PROJECT}`;
  await db`delete from ursa.projects where id = ${PROJECT}`;
  await db.end();
});

test("a phone has neither the day nor → Today, and the note stands under the vision", async () => {
  await open(DEFAULT_VIEWPORT);
  expect(await app.page.locator('[data-slot="task-day"]').count()).toBe(0);
  const vision = (await app.page.locator('[data-slot="pj-vision"]').boundingBox())!;
  const note = (await app.page.locator("[data-pinned]").boundingBox())!;
  expect(note.y).toBeGreaterThan(vision.y + vision.height);
}, 60_000);

test("vision and the pinned note stand side by side, the next step is in view", async () => {
  await open();
  const vision = (await app.page.locator('[data-slot="pj-vision"]').boundingBox())!;
  const note = (await app.page.locator("[data-pinned]").boundingBox())!;
  const panel = (await app.page.locator('[data-slot="sec-panel"]').boundingBox())!;
  const next = (await row(TASKS.next.title).boundingBox())!;
  expect(Math.abs(vision.y - note.y)).toBeLessThanOrEqual(1);
  expect(Math.round(note.x - (vision.x + vision.width))).toBe(20);
  expect(Math.abs(note.width - vision.width)).toBeLessThanOrEqual(1);
  expect(next.y + next.height).toBeLessThan(panel.y + panel.height);
}, 60_000);

test("→ Today puts the task on today; Undo takes the date away again", async () => {
  await open();
  const { id, title } = TASKS.undated;
  await day(title, label.noDate).waitFor();
  const button = (await toToday(title).boundingBox())!;
  expect(button.height).toBe(44);
  await toToday(title).tap();
  await toast(label.addedToday);
  await day(title, label.today).waitFor();
  expect(await toToday(title).count()).toBe(0);
  expect((await until(id, today()))?.planned).toBe(today());
  await undo();
  await day(title, label.noDate).waitFor();
  expect(await until(id, null)).toEqual({ date: null, planned: null, carried: 0, order: 8 });
}, 60_000);

test("another day is chosen in the month; Undo returns the date and its history", async () => {
  await open();
  const { id, title } = TASKS.next;
  await day(title, dayDateLine(LATER)).tap();
  const month = app.page.getByRole("dialog");
  await month.locator(`[data-day="${LATER}"][aria-pressed="true"]`).waitFor();
  await month.locator(`[data-day="${OTHER}"]`).tap();
  await month.waitFor({ state: "detached" });
  await toast(label.moved(dayDateLine(OTHER)));
  await day(title, dayDateLine(OTHER)).waitFor();
  expect((await until(id, OTHER))?.carried).toBe(0);
  await undo();
  await day(title, dayDateLine(LATER)).waitFor();
  expect(await until(id, LATER)).toEqual({ date: LATER, planned: LATER, carried: 2, order: 7 });
  // The task sheet did not open under the taps
  expect(await app.page.locator('[data-slot="sheet"]').count()).toBe(0);
}, 60_000);

test("a repeating task opens its sheet; a frozen project has no → Today", async () => {
  await open();
  const { title } = TASKS.series;
  expect(await toToday(title).count()).toBe(0);
  await day(title, label.today).tap();
  await app.page.locator('[data-slot="sheet"][data-state="open"]').waitFor();
  await app.page.keyboard.press("Escape");
  await app.page.locator('[data-slot="sheet"]').waitFor({ state: "detached" });
  await db`update ursa.projects set status = 'frozen' where id = ${PROJECT}`;
  await open();
  await day(TASKS.undated.title, label.noDate).waitFor();
  expect(await toToday(TASKS.undated.title).count()).toBe(0);
  expect(app.errors).toEqual([]);
}, 60_000);
