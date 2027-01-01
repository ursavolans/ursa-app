// Spheres on a large screen (#844): the list with the days of the week beside the stars, a chosen star,
// a month, a low window and an account without spheres, with real touches. Own fictitious sphere.
import { afterAll, beforeAll, expect, test } from "bun:test";
import postgres from "postgres";
import { today, weekday } from "~/lib/dates";
import { liveSpheres } from "~/lib/spheres";
import { copy } from "./support/copy";
import {
  type AppSession,
  DEFAULT_VIEWPORT,
  E2E_URL,
  openApp,
  untilLaidOut,
} from "./support/session";

const STAMP = Date.now().toString(36);
const S = `e2e-sph-${STAMP}`;
const LANDSCAPE = { width: 1180, height: 820 };
const PORTRAIT = { width: 820, height: 1180 };
const { dash } = copy.spheres;

let app: AppSession;
const db = postgres(process.env.DATABASE_URL ?? "", { max: 1, onnotice: () => {} });

const loc = (selector: string) => app.page.locator(selector);
const box = async (selector: string) => (await loc(selector).first().boundingBox())!;
const stars = () => loc('[data-slot="compact-stars"]');
const settled = () => loc('[data-slot="compact-stars"][data-settled]').waitFor();
const mine = () => loc(`[data-sphere-card][data-id="${S}"]`);
const marks = () =>
  mine()
    .locator('[data-slot="sphere-week"] i')
    .evaluateAll((dots) => dots.map((d) => d.getAttribute("data-mark")));

async function open(size = LANDSCAPE) {
  await app.page.setViewportSize(size);
  await app.page.goto(`${E2E_URL}/spheres`);
  await app.page.waitForLoadState("networkidle");
  await untilLaidOut(app.page);
}

beforeAll(async () => {
  await db`insert into ursa.spheres ${db({ id: S, title: `Dummy ${STAMP}`, color: "#4db6ac", icon: "star", order: 90 })}`;
  await db`insert into ursa.tasks ${db({ id: S, title: `Dummy task ${STAMP}`, date: today(), status: "done", done_at: new Date() })}`;
  await db`insert into ursa.task_spheres ${db({ task_id: S, sphere_id: S })}`;
  app = await openApp({ hasTouch: true });
}, 60_000);

afterAll(async () => {
  await app?.close();
  await db`delete from ursa.task_spheres where task_id = ${S}`;
  await db`delete from ursa.tasks where id = ${S}`;
  await db`delete from ursa.spheres where id = ${S}`;
  await db.end();
});

test("the list and the stars are in view together, in landscape and in portrait, without a handle", async () => {
  for (const size of [LANDSCAPE, PORTRAIT]) {
    await open(size);
    await stars().waitFor();
    expect(await loc('[data-slot="summary-grip"]').count()).toBe(0);
    const surface = await box('[data-slot="panel"]');
    const list = await box('[data-slot="slist"]');
    const balance = await box('[data-slot="balance"]');
    expect(list.width).toBeCloseTo(balance.width, 0);
    expect(Math.round(balance.x - list.x - list.width)).toBe(20);
    const map = await box('[data-slot="compact-stars"]');
    expect(map.x).toBeGreaterThanOrEqual(surface.x);
    expect(map.x + map.width).toBeLessThanOrEqual(surface.x + surface.width);
    expect(map.y + map.height).toBeLessThan(surface.y + surface.height);
    const row = await box("[data-sphere-card]");
    expect(row.height).toBe(48);
    const more = await box('[data-slot="sphere-more"]');
    expect([more.width, more.height]).toEqual([44, 44]);
  }
}, 60_000);

test("a row has the days of the shown week: active, quiet, still to come", async () => {
  await open();
  await mine().waitFor();
  // Monday first
  const now = weekday(today());
  const expected = Array.from({ length: 7 }, (_, i) =>
    i === now ? "active" : i < now ? "quiet" : "ahead",
  );
  expect(await marks()).toEqual(expected);
  // The initials stand over their dots
  const letter = await box('[data-slot="sphere-days"] i');
  const dot = await box('[data-slot="sphere-week"] i');
  expect(Math.abs(letter.x + letter.width / 2 - dot.x - dot.width / 2)).toBeLessThanOrEqual(1);

  // The week before: nothing is still to come
  const period = app.page.getByRole("group", { name: dash.periodGroup });
  await period.getByRole("button", { name: dash.previousWeek }).tap();
  await mine().locator('[data-mark="ahead"]').first().waitFor({ state: "detached" });
  expect(await marks()).toEqual(Array(7).fill("quiet"));

  // A month does not fit seven of them
  await period.getByRole("button", { name: dash.showMonthPattern }).tap();
  await loc('[data-slot="sphere-week"]').first().waitFor({ state: "detached" });
  expect(await loc('[data-slot="sphere-days"]').count()).toBe(0);
  expect(await stars().count()).toBe(1);
}, 60_000);

test("a star opens its details beside the list, which keeps its place", async () => {
  // A low window and room under the list: something to scroll
  await open({ width: 1133, height: 660 });
  await settled();
  const scroll = loc('[data-slot="panel-scroll"]');
  await loc('[data-slot="slist"]').evaluate((el) => {
    (el as HTMLElement).style.paddingBottom = "20vh";
  });
  const before = await box('[data-slot="compact-stars"]');
  await scroll.evaluate((el) => (el.scrollTop = 60));
  // The stars stay while the list goes under them
  expect((await box('[data-slot="compact-stars"]')).y).toBeCloseTo(before.y, 0);
  const names = await loc("[data-sphere-card] b").allInnerTexts();
  const star = stars().locator(".pearl-point").nth(1);
  const at = (await star.boundingBox())!;
  await app.page.touchscreen.tap(at.x + at.width / 2, at.y + at.height / 2);
  await loc('[data-slot="compact-stars"]:not([data-wide])').waitFor();
  await settled();
  expect(await stars().locator(".pearl-detail h2").innerText()).toBe(names[1]!);
  expect(await scroll.evaluate((el) => el.scrollTop)).toBe(60);

  // Back to all stars; there the button has nothing to do
  const back = stars().locator(".pearl-toggle");
  await back.tap();
  await loc('[data-slot="compact-stars"][data-wide]').waitFor();
  await back.waitFor({ state: "hidden" });
}, 60_000);

test("a row still opens its sphere and its menu", async () => {
  await open();
  await mine().locator('[data-slot="sphere-more"]').tap();
  await app.page.getByRole("button", { name: copy.spheres.list.edit }).waitFor();
  await app.page.keyboard.press("Escape");
  await app.page.getByRole("dialog").waitFor({ state: "detached" });
  await mine().locator('[data-slot="sphere-open"]').tap();
  await app.page.waitForURL(`${E2E_URL}/spheres/${S}`);
  await app.page.getByRole("group", { name: copy.spheres.screen.tabs.group }).waitFor();
  await app.page.waitForLoadState("networkidle");
}, 60_000);

test("without spheres there are no stars, and a phone keeps the summary behind its handle", async () => {
  const ids = liveSpheres(
    (await db`select id, "order", deleted_at as "deletedAt" from ursa.spheres`) as never,
  ).map((s: { id: string }) => s.id);
  await db`update ursa.spheres set deleted_at = now() where id = any(${ids})`;
  try {
    await open();
    await loc('[data-slot="panel-scroll"] > *').first().waitFor();
    expect(await stars().count()).toBe(0);
    expect(await loc('[data-slot="sphere-cols"]').count()).toBe(0);
  } finally {
    await db`update ursa.spheres set deleted_at = null where id = any(${ids})`;
  }
  await open(DEFAULT_VIEWPORT);
  await loc('[data-slot="summary-grip"]').waitFor();
  expect(await loc('[data-slot="sphere-cols"]').count()).toBe(0);
  expect(await loc('[data-slot="sphere-week"]').count()).toBe(0);
  expect(app.errors).toEqual([]);
}, 60_000);
