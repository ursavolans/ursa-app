// Projects on a large screen (#844): a row for a project with its stages and last active day, the groups,
// the way to Goals, the summary, the years and the order. Own fictitious projects with real touches.
import { afterAll, beforeAll, expect, test } from "bun:test";
import postgres from "postgres";
import { addDays, today } from "~/lib/dates";
import { currentYear } from "~/lib/projects";
import { copy } from "./support/copy";
import { tapHandle, waitPanel } from "./support/pulldown";
import {
  type AppSession,
  DEFAULT_VIEWPORT,
  E2E_URL,
  openApp,
  untilLaidOut,
} from "./support/session";

const STAMP = Date.now().toString(36);
const P = `e2e-rows-${STAMP}`;
const YEAR = currentYear();
const LANDSCAPE = { width: 1180, height: 820 };
const name = (key: string) => `Dummy ${key} ${STAMP}`;
const { stages, lastActive, next } = copy.largeScreen;

let app: AppSession;
const db = postgres(process.env.DATABASE_URL ?? "", { max: 1, onnotice: () => {} });

const loc = (selector: string) => app.page.locator(selector);
const row = (key: string) => loc(`[data-slot="pov"][data-id="${P}-${key}"]`);
const values = (key: string) => row(key).locator('[data-slot="pov-value"]').allInnerTexts();
const order = async (key: string) =>
  Number((await db`select "order" from ursa.projects where id = ${`${P}-${key}`}`)[0]!.order);

async function open(size = LANDSCAPE) {
  await app.page.setViewportSize(size);
  await app.page.goto(`${E2E_URL}/projects`);
  await app.page.waitForLoadState("networkidle");
  await untilLaidOut(app.page);
}

beforeAll(async () => {
  const project = (key: string, at: number, more: object = {}) =>
    db`insert into ursa.projects ${db({
      id: `${P}-${key}`,
      title: name(key),
      year: YEAR,
      years: [YEAR],
      order: at,
      created_at: new Date(Date.now() - 5 * 86_400_000),
      ...more,
    })}`;
  await project("focus", -90, { focus_years: [YEAR] });
  await project("first", -80);
  await project("second", -70);
  for (const i of [1, 2, 3, 4])
    await db`insert into ursa.milestones ${db({
      id: `${P}-m${i}`,
      project_id: `${P}-focus`,
      title: `Dummy stage ${i}`,
      order: i,
      achieved: i === 1 ? addDays(today(), -4) : null,
    })}`;
  const task = (key: string, project: string, done: boolean) =>
    db`insert into ursa.tasks ${db({
      id: `${P}-${key}`,
      title: name(key),
      project_id: `${P}-${project}`,
      status: done ? "done" : "open",
      done_at: done ? new Date() : null,
    })}`;
  await task("step", "focus", false);
  await task("made", "focus", true);
  await db`update ursa.projects set next_task_id = ${`${P}-step`} where id = ${`${P}-focus`}`;
  app = await openApp({ hasTouch: true });
}, 60_000);

afterAll(async () => {
  await app?.close();
  await db`update ursa.projects set next_task_id = null where id like ${`${P}%`}`;
  await db`delete from ursa.tasks where id like ${`${P}%`}`;
  await db`delete from ursa.milestones where id like ${`${P}%`}`;
  await db`delete from ursa.projects where id like ${`${P}%`}`;
  await db.end();
});

test("a row shows the line, the stages and the last active day; the columns stand on one place", async () => {
  await open();
  await row("focus").waitFor();
  expect(await values("focus")).toEqual([`1 / 4\n${stages}`, `${copy.today.title}\n${lastActive}`]);
  expect(await row("focus").innerText()).toContain(next + name("step"));
  // Without stages, and nothing has happened since it was made
  expect(await values("first")).toEqual(["–", "5 d ago"]);
  expect(await loc('[data-slot="pov-head"]').allInnerTexts()).toEqual([`${stages}\n${lastActive}`]);

  const list = (await loc('[data-slot="projects-list"]').boundingBox())!;
  const lines = [row("focus"), row("first")];
  const xs = async (at: number) =>
    Promise.all(
      lines.map(async (l) => (await l.locator('[data-slot="pov-value"]').nth(at).boundingBox())!.x),
    );
  for (const at of [0, 1]) {
    const [above, under] = await xs(at);
    expect(above).toBeCloseTo(under!, 0);
  }
  for (const [line, height] of [
    [lines[0]!, 65],
    [lines[1]!, 58],
  ] as const) {
    const box = (await line.boundingBox())!;
    expect([box.x, box.width, box.height].map(Math.round)).toEqual(
      [list.x, list.width, height].map(Math.round),
    );
    // No picture: the list beside it shows it
    expect(await line.locator('[data-slot="pfocus-media"]').count()).toBe(0);
  }
}, 60_000);

test("while no shown project has stages there is no column for them", async () => {
  const gone =
    await db`update ursa.milestones set deleted_at = now() where deleted_at is null returning id`;
  try {
    await open();
    await row("focus").waitFor();
    expect(await values("first")).toEqual(["5 d ago"]);
    expect(await values("focus")).toEqual([`${copy.today.title}\n${lastActive}`]);
    expect(await loc('[data-slot="pov-head"]').allInnerTexts()).toEqual([lastActive]);
  } finally {
    await db`update ursa.milestones set deleted_at = null where id in ${db(gone.map((m) => m.id))}`;
  }
}, 60_000);

test("the star puts a project among the others and does not open it", async () => {
  await open();
  const star = loc('[data-slot="pfocus-sec"] [data-slot="pfocus-wrap"]')
    .filter({ hasText: name("focus") })
    .getByRole("button", { name: copy.projects.screen.removeFromFocus });
  const at = (await star.boundingBox())!;
  const card = (await row("focus").boundingBox())!;
  expect(at.x + at.width).toBeLessThan(card.x + card.width);
  await star.tap();
  await loc('[data-slot="pactive-sec"]').getByText(name("focus")).waitFor();
  expect(new URL(app.page.url()).pathname).toBe("/projects");
  await db`update ursa.projects set focus_years = ${[YEAR]} where id = ${`${P}-focus`}`;
}, 60_000);

/** Presses a row where it has come to rest and holds it until it is lifted */
async function hold(key: string) {
  const top = async () => (await row(key).boundingBox())!.y;
  for (let last = -1, now = await top(); last !== now; now = await top()) {
    last = now;
    await app.page.waitForTimeout(150);
  }
  const box = (await row(key).boundingBox())!;
  const at = { x: box.x + 120, y: box.y + box.height / 2 };
  await app.page.mouse.move(at.x, at.y);
  await app.page.mouse.down();
  await loc(`[data-slot="pfocus-wrap"].is-drag[data-id="${P}-${key}"]`).waitFor();
  return at;
}
/** "first" stands above or below "second", on the screen and in the database */
async function untilFirst(where: "above" | "below") {
  const is = async () =>
    (await order("first")) < (await order("second")) === (where === "above") &&
    (await row("first").boundingBox())!.y < (await row("second").boundingBox())!.y ===
      (where === "above");
  for (let i = 0; i < 50 && !(await is()); i++) await Bun.sleep(100);
  expect(await is()).toBe(true);
}

test("a held row changes its place", async () => {
  await open();
  const { mouse } = app.page;
  const at = await hold("first");
  const under = (await row("second").boundingBox())!;
  await mouse.move(at.x, under.y + under.height / 2 + 4, { steps: 8 });
  await mouse.up();
  await loc('[data-slot="pfocus-wrap"].is-drag').waitFor({ state: "detached" });
  await untilFirst("below");

  // Released before a frame has shown the last movement: the place still counts
  const from = await hold("first");
  const over = (await row("second").boundingBox())!;
  await row("first").evaluate(
    (el, { x, y }) => {
      for (const type of ["pointermove", "pointerup"])
        el.dispatchEvent(
          new PointerEvent(type, {
            bubbles: true,
            pointerType: "mouse",
            pointerId: 1,
            clientX: x,
            clientY: y,
          }),
        );
    },
    { x: from.x, y: over.y + over.height / 2 - 4 },
  );
  await mouse.move(1, 1);
  await mouse.up();
  await untilFirst("above");
}, 60_000);

test("Goals, the summary, a year ahead and a new project work as on the phone", async () => {
  await open();
  await tapHandle(app.page, copy.projects.showSummary);
  await waitPanel(app.page, true);
  // The filter of the summary: the projects without a next step
  await loc('[data-slot="pd-row"][data-k="awaiting"]').tap();
  await loc('[data-slot="pnotice"]').waitFor({ state: "attached" });
  expect(await loc(`[data-slot="prow"][data-id="${P}-first"]`).count()).toBe(1);
  expect(await loc(`[data-slot="prow"][data-id="${P}-focus"]`).count()).toBe(0);
  await loc('[data-slot="pd-row"][data-k="awaiting"]').tap();
  await loc('[data-slot="pnotice"]').waitFor({ state: "detached" });
  await tapHandle(app.page, copy.projects.hideSummary);
  await waitPanel(app.page, false);
  expect(await loc('[data-slot="goals-row"]').count()).toBe(1);
  expect(await app.page.getByRole("button", { name: copy.projects.addButton }).count()).toBe(1);
  await loc('[data-slot="years"]')
    .getByRole("button", { name: String(YEAR + 1) })
    .tap();
  await app.page.getByText(copy.projects.emptyYear(YEAR + 1)).waitFor();
  await loc('[data-slot="years"]')
    .getByRole("button", { name: String(YEAR), exact: true })
    .tap();
  await row("first").tap();
  await app.page.waitForURL(`${E2E_URL}/projects/${P}-first`);
  await loc('[data-slot="pj-page"]').waitFor();
  await app.page.waitForLoadState("networkidle");
}, 60_000);

test("a phone keeps its cards", async () => {
  await open(DEFAULT_VIEWPORT);
  await loc('[data-slot="pfocus-card"]').first().waitFor();
  expect(await loc('[data-slot="pov"]').count()).toBe(0);
  expect(app.errors).toEqual([]);
}, 60_000);
