// The list of a large screen (#844): cards of the projects with their picture and one line, Today that stands
// still, the open project in view, the edge that dissolves only while there is more. Real touches.
// Own fictitious projects are removed at the end.
import { afterAll, beforeAll, expect, test } from "bun:test";
import postgres from "postgres";
import { addDays, today } from "~/lib/dates";
import { currentYear } from "~/lib/projects";
import { copy } from "./support/copy";
import { redChannel } from "./support/pixels";
import { type AppSession, E2E_URL, openApp, untilLaidOut } from "./support/session";

const LANDSCAPE = { width: 1180, height: 820 };
const PORTRAIT = { width: 820, height: 1180 };
const STAMP = Date.now().toString(36);
const id = (key: string) => `e2e-list-${STAMP}-${key}`;
const text = copy.largeScreen;
/** One white pixel: the hardest photo for light words */
const WHITE =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4//8/AAX+Av4N70a4AAAAAElFTkSuQmCC";

type Card = {
  key: string;
  title: string;
  cover?: string;
  deadline?: string;
  task?: string;
  next?: true;
  line: string;
};
const NOW = today();
const CARDS: Card[] = [
  { key: "a", title: "Dummy next", task: "Dummy step", next: true, line: `${text.next}Dummy step` },
  { key: "b", title: "Dummy choose", task: "Dummy other", line: text.chooseNext },
  { key: "c", title: "Dummy empty", line: text.addTask },
  { key: "d", title: "Dummy late", deadline: addDays(NOW, -3), line: text.wasDue },
  { key: "e", title: "Dummy now", deadline: NOW, line: text.dueToday },
  {
    key: "f",
    title: "Dummy far",
    deadline: addDays(NOW, 60),
    task: "Dummy distant",
    next: true,
    line: `${text.next}Dummy distant`,
  },
  {
    key: "g",
    title: "Dummy white photo with a name that does not fit into one line of its card",
    cover: WHITE,
    line: text.addTask,
  },
  { key: "h", title: "Dummy last", line: text.addTask },
];
const LAST = CARDS.at(-1)!.title;

let app: AppSession;
const db = postgres(process.env.DATABASE_URL ?? "", { max: 1, onnotice: () => {} });

const list = () => app.page.getByRole("navigation", { name: text.list });
const card = (title: string) => list().getByRole("link").filter({ hasText: title });
const scroller = () => list().locator('[data-slot="ls-scroll"]');
const box = async (title: string) => (await card(title).boundingBox())!;
const todayBox = async () => (await list().locator('[data-slot="prow"]').boundingBox())!;
const settled = () => app.page.waitForTimeout(300);

async function open(path: string, size: { width: number; height: number }) {
  await app.page.setViewportSize(size);
  await app.page.goto(E2E_URL + path);
  await app.page.waitForLoadState("networkidle");
  await untilLaidOut(app.page);
  await card(LAST).waitFor();
  await settled();
}

beforeAll(async () => {
  const year = currentYear();
  for (const [i, c] of CARDS.entries()) {
    await db`insert into ursa.projects (id, title, icon, cover, deadline, year, years, "order")
      values (${id(c.key)}, ${c.title}, 'leaf', ${c.cover ?? null}, ${c.deadline ?? null}, ${year}, ${[year]}, ${900 + i})`;
    if (!c.task) continue;
    await db`insert into ursa.tasks (id, title, project_id) values (${id(`${c.key}-task`)}, ${c.task}, ${id(c.key)})`;
    if (c.next)
      await db`update ursa.projects set next_task_id = ${id(`${c.key}-task`)} where id = ${id(c.key)}`;
  }
  app = await openApp({ hasTouch: true, reducedMotion: "reduce" });
}, 60_000);

afterAll(async () => {
  await app?.close();
  await db`update ursa.projects set next_task_id = null where id like ${`${id("")}%`}`;
  await db`delete from ursa.tasks where id like ${`${id("")}%`}`;
  await db`delete from ursa.projects where id like ${`${id("")}%`}`;
  await db.end();
});

test("a card tells the next step, what is missing for it, or a near deadline", async () => {
  await open("/projects", LANDSCAPE);
  for (const c of CARDS) expect(await card(c.title).textContent()).toContain(c.line);
  expect(await card("Dummy far").textContent()).not.toContain(" d left");
}, 60_000);

test("landscape: the projects scroll, Today stands still", async () => {
  await open("/projects", LANDSCAPE);
  const today_ = await todayBox();
  const first = await box("Dummy next");
  expect([first.width, first.height].map(Math.round)).toEqual([322, 72]);
  expect(await scroller().getAttribute("data-more")).not.toBeNull();

  await list()
    .locator('[data-slot="ls-cards"]')
    .evaluate((el) => el.scrollTo({ top: el.scrollHeight }));
  await settled();
  expect(await todayBox()).toEqual(today_);
  expect((await box("Dummy next")).y).toBeLessThan(first.y);
  // The end of the list: the last card is whole and nothing dissolves
  expect(await scroller().getAttribute("data-more")).toBeNull();
  const shell = (await list().boundingBox())!;
  const last = await box(LAST);
  expect(last.y + last.height).toBeLessThan(shell.y + shell.height);
}, 60_000);

test("the open project comes into view, in landscape and on the shelf, and when the window turns", async () => {
  await open("/projects", LANDSCAPE);
  const shell = (await list().boundingBox())!;
  const before = await todayBox();
  // Opened from Projects, not from the list
  await app.page.locator(`[data-slot="pov"][data-id="${id("h")}"]`).tap();
  await app.page.waitForURL(`${E2E_URL}/projects/${id("h")}`);
  await settled();
  expect(await card(LAST).getAttribute("aria-current")).toBe("page");
  expect(await list().locator('[aria-current="page"]').count()).toBe(1);
  let at = await box(LAST);
  expect(at.y).toBeGreaterThan(before.y + before.height);
  expect(at.y + at.height).toBeLessThan(shell.y + shell.height);
  expect(await todayBox()).toEqual(before);

  await app.page.setViewportSize(PORTRAIT);
  await settled();
  at = await box(LAST);
  expect([at.width, at.height].map(Math.round)).toEqual([212, 60]);
  expect(at.x).toBeGreaterThan(20);
  expect(at.x + at.width).toBeLessThanOrEqual(800);

  // A card at the edge of the shelf comes to its middle
  const middle = await box("Dummy far");
  await app.page.touchscreen.tap(Math.max(middle.x, 24) + 30, middle.y + 30);
  await app.page.waitForURL(`${E2E_URL}/projects/${id("f")}`);
  await settled();
  at = await box("Dummy far");
  expect(Math.abs(at.x + at.width / 2 - 410)).toBeLessThan(2);
}, 60_000);

test("with motion a chosen card glides to its place and arrives there", async () => {
  await app.page.emulateMedia({ reducedMotion: "no-preference" });
  await open(`/projects/${id("a")}`, PORTRAIT);
  const edge = () => card("Dummy choose").evaluate((el) => el.getBoundingClientRect().left);
  const start = await edge();
  await card("Dummy choose").tap({ position: { x: 20, y: 30 } });
  await app.page.waitForURL(`${E2E_URL}/projects/${id("b")}`);
  await app.page.waitForTimeout(1200);
  expect(await edge()).toBeLessThan(start);
  expect(Math.abs((await edge()) + 106 - 410)).toBeLessThan(2);

  await open(`/projects/${id("a")}`, LANDSCAPE);
  // The last card in view lies under the dissolving edge
  const cut = await box("Dummy far");
  await app.page.touchscreen.tap(cut.x + 40, cut.y + 8);
  await app.page.waitForURL(`${E2E_URL}/projects/${id("f")}`);
  await app.page.waitForTimeout(1200);
  const shell = (await list().boundingBox())!;
  const at = await box("Dummy far");
  expect(at.y).toBeLessThan(cut.y);
  expect(at.y + at.height + 47).toBeLessThanOrEqual(shell.y + shell.height);
  await app.page.emulateMedia({ reducedMotion: "reduce" });
}, 60_000);

test("words stay readable over a white photo", async () => {
  await open(`/projects/${id("g")}`, LANDSCAPE);
  const at = await box("Dummy white photo");
  // The strip above the words, where a long name reaches: white is 255
  const strip = await redChannel(app.page, {
    x: Math.round(at.x) + 46,
    y: Math.round(at.y) + 6,
    width: 250,
    height: 6,
  });
  expect(Math.max(...strip)).toBeLessThan(150);
  // The photo is there: the veil alone would be darker at the right end
  expect(strip[249]! - strip[0]!).toBeGreaterThan(40);
  expect(app.errors).toEqual([]);
}, 60_000);
