// #744: the application loads a new version by itself on the return. WebKit, iPhone 390×844.
// The server of the test always runs one version, so its answer at /version is replaced.
import { afterAll, beforeAll, beforeEach, expect, test } from "bun:test";
import type { Page, Route } from "playwright";
import { getDb } from "../src/db/client";
import { timers } from "../src/db/schema";
import { copy } from "./support/copy";
import { type AppSession, E2E_URL, openApp, sheetSettled } from "./support/session";

const PROJECT = "Fictitious project with a draft";
const DRAFT = "Fictitious text that was not saved";

let app: AppSession;
let page: Page;
let running = "";
/** What the server answers: a version, or something that is not one */
let answer: (route: Route) => Promise<void>;
let asked = 0;
let reloads = 0;
let loads = 0;
let n = 0;

const version = (name: string) => (route: Route) =>
  route.fulfill({ contentType: "text/plain", body: name });
/** Every test deploys a version of its own: one version is loaded only once. */
const deploy = () => {
  answer = version(`test${String(++n).padStart(4, "0")}`);
};

beforeAll(async () => {
  app = await openApp({ hasTouch: true });
  page = app.page;
  running = await (await page.request.get(E2E_URL + "/version")).text();
  await page.route("**/version", async (route) => {
    asked++;
    await answer(route);
  });
  page.on("request", (r) => {
    if (r.isNavigationRequest() && r.frame() === page.mainFrame()) reloads++;
  });
  page.on("load", () => loads++);
}, 60_000);

afterAll(async () => {
  await page?.evaluate(() => localStorage.removeItem("lifeapp.timer")).catch(() => {});
  const { db, sql } = getDb();
  await db.delete(timers).catch(() => {});
  await sql.end().catch(() => {});
  await app?.close();
});

beforeEach(async () => {
  answer = version(running);
  await page.waitForLoadState("networkidle");
  await message().waitFor({ state: "detached" });
  // A write counts for a second after its answer
  await page.waitForTimeout(1_100);
  asked = 0;
  reloads = loads = 0;
});

const message = () => page.locator('[data-slot="toast"][data-on]');
/** The application comes to the front: what the phone tells the page then. */
const comeBack = () =>
  page.evaluate(() => void document.dispatchEvent(new Event("visibilitychange")));

async function until(done: () => boolean, ms = 10_000) {
  for (const end = Date.now() + ms; !done(); await Bun.sleep(25))
    if (Date.now() > end) throw new Error("Nothing happened in time");
}
/** The server was asked, and nothing was reloaded after its answer. */
async function stays(times = 1) {
  await until(() => asked >= times);
  await page.waitForTimeout(500);
  expect(reloads).toBe(0);
}
async function reloaded() {
  await until(() => reloads > 0 && loads > 0);
  await page.waitForLoadState("networkidle");
  expect(reloads).toBe(1);
}

const link = (name: string) =>
  page.getByRole("navigation", { name: copy.nav.label }).getByRole("link", { name, exact: true });
const quickAdd = () => page.getByRole("dialog", { name: copy.quickAdd.title });
const quickField = () => quickAdd().getByLabel(copy.quickAdd.text, { exact: true });
const noSheet = () => page.locator('[data-slot="sheet"]').waitFor({ state: "detached" });
async function openQuickAdd() {
  await page.getByRole("button", { name: copy.nav.quickAddButton, exact: true }).click();
  await quickField().waitFor();
}

test("the same version: the screen stays as it was left", async () => {
  await comeBack();
  await stays();
}, 30_000);

test("another version: loaded once, on the same screen, with the timer going on", async () => {
  const row = page.locator('[data-slot="twrap"]').filter({ hasText: copy.seed.tasks.callFriend });
  await row
    .getByRole("button", { name: copy.timer.startButton(copy.seed.tasks.callFriend) })
    .click();
  const pill = page.locator('[data-slot="timer-pill"]');
  await pill.waitFor();
  await link(copy.nav.projects).click();
  await page.waitForURL(E2E_URL + "/projects");
  await page.waitForLoadState("networkidle");
  // Wait for the timer start write to clear the 1 s write-settle window
  await page.waitForTimeout(1_100);
  const readTimer = async () => {
    const { db, sql } = getDb();
    try {
      return await db.select({ id: timers.id, startedAt: timers.startedAt }).from(timers);
    } finally {
      await sql.end();
    }
  };
  const before = await readTimer();
  expect(before).toHaveLength(1);

  deploy();
  await comeBack();
  await reloaded();
  expect(new URL(page.url()).pathname).toBe("/projects");
  await pill.waitFor();
  expect(await pill.getAttribute("data-state")).toBe("running");
  expect(await readTimer()).toEqual(before);

  // The server still names that version, and the page still runs the one of the test
  asked = 0;
  reloads = loads = 0;
  await comeBack();
  await stays();
  await link(copy.nav.today).click();
  await page.waitForURL(E2E_URL + "/");
  await page.waitForTimeout(500);
  expect(reloads).toBe(0);

  await pill.getByRole("button", { name: copy.timer.stopAndSave }).click();
  await pill.waitFor({ state: "detached" });
}, 60_000);

test("an open form stays; the next section brings the update, and the text is still there", async () => {
  await openQuickAdd();
  await quickField().fill(DRAFT);
  deploy();
  await comeBack();
  await stays();
  expect(await quickField().inputValue()).toBe(DRAFT);

  await page.keyboard.press("Escape");
  await noSheet();
  await link(copy.nav.spheres).click();
  await reloaded();
  expect(new URL(page.url()).pathname).toBe("/spheres");
  await openQuickAdd();
  expect(await quickField().inputValue()).toBe(DRAFT);
  await quickField().fill("");
  await page.keyboard.press("Escape");
  await noSheet();
}, 60_000);

test("a return while a screen is still opening: the update waits for it", async () => {
  await page.goto(E2E_URL + "/");
  await page.waitForLoadState("networkidle");
  const code = /projects\.index/;
  await page.route(code, async (route) => {
    await Bun.sleep(1_200);
    await route.fallback().catch(() => {});
  });
  reloads = loads = 0;
  deploy();
  await link(copy.nav.projects).click();
  await comeBack();
  await until(() => asked > 0);
  await page.waitForTimeout(300);
  expect(reloads).toBe(0);
  await reloaded();
  expect(new URL(page.url()).pathname).toBe("/projects");
  await page.unroute(code);
}, 40_000);

test("the reload cuts off reads that are running, and the old screen says nothing about it", async () => {
  await page.goto(E2E_URL + "/");
  await page.waitForLoadState("networkidle");
  await openQuickAdd();
  deploy();
  await comeBack();
  reloads = loads = 0;
  await stays();
  await page.keyboard.press("Escape");
  await noSheet();

  // Slow records and a slow page: the old screen stays in sight for a while after the reload began
  const slow = async (route: Route) => {
    await Bun.sleep(1_500);
    await route.fallback().catch(() => {});
  };
  const reads = "**/_serverFn/**";
  const document = E2E_URL + "/projects";
  await page.route(reads, slow);
  await page.route(document, slow);
  await page.evaluate(() => {
    const root = window.document.documentElement;
    new MutationObserver(() => {
      if (root.dataset.offline !== undefined || root.querySelector('[role="alert"]'))
        sessionStorage.setItem("test.alert", "seen");
    }).observe(root, { attributes: true, childList: true, subtree: true });
  });
  await link(copy.nav.projects).click();
  await reloaded();
  expect(await page.evaluate(() => sessionStorage.getItem("test.alert"))).toBeNull();
  await page.unroute(reads);
  await page.unroute(document);
}, 40_000);

test("a query in Search stays", async () => {
  await page.goto(E2E_URL + "/search");
  await page.waitForLoadState("networkidle");
  reloads = loads = 0;
  const field = page.getByRole("searchbox", { name: copy.search.title });
  await field.fill("fictitious");
  deploy();
  await comeBack();
  await stays();
  expect(await field.inputValue()).toBe("fictitious");
  await page.getByRole("button", { name: copy.search.clear, exact: true }).click();
}, 30_000);

test("a write on its way and the message about its failure are waited for", async () => {
  await page.goto(E2E_URL + "/");
  await page.waitForLoadState("networkidle");
  reloads = loads = 0;
  const { promise: held, resolve: letGo } = Promise.withResolvers<void>();
  await page.route("**/_serverFn/**", async (route) => {
    if (route.request().method() === "GET") return route.fallback();
    await held;
    await route.abort();
  });
  await page
    .locator('[data-slot="twrap"]')
    .filter({ hasText: copy.seed.tasks.callFriend })
    .locator('[data-slot="ring"]')
    .click();
  deploy();
  await page.waitForTimeout(1_100);
  await comeBack();
  await stays();
  expect(await message().count()).toBe(0);

  letGo();
  await message().filter({ hasText: copy.errors.saveFailedPrefix }).waitFor();
  await page.waitForTimeout(1_100);
  await comeBack();
  await stays(2);
  expect(await message().count()).toBe(1);

  await message().waitFor({ state: "detached" });
  await comeBack();
  await reloaded();
  await page.unroute("**/_serverFn/**");
}, 60_000);

test("a late answer does not reload the screen under the finger", async () => {
  deploy();
  const now = answer;
  answer = async (route) => {
    await Bun.sleep(700);
    await now(route);
  };
  await comeBack();
  await until(() => asked > 0);
  // The middle of the bottom bar's edge: a touch that opens nothing
  await page.touchscreen.tap(2, 420);
  await page.waitForTimeout(1_200);
  expect(reloads).toBe(0);

  answer = now;
  await link(copy.nav.projects).click();
  await reloaded();
  expect(new URL(page.url()).pathname).toBe("/projects");
}, 30_000);

test("without a connection or with a wrong answer nothing is reloaded", async () => {
  answer = (route) => route.abort();
  await comeBack();
  // Asked once more after three seconds, then not again
  await stays(2);
  await page.waitForTimeout(3_500);
  expect(asked).toBe(2);

  for (const wrong of [
    { status: 502, body: "test9999" },
    { status: 200, contentType: "text/html", body: "<!DOCTYPE html><title>Sign in</title>" },
  ]) {
    asked = 0;
    answer = (route) => route.fulfill(wrong);
    await comeBack();
    await stays();
  }
}, 40_000);

test("a missed update without a connection: the section opens, nothing is reloaded", async () => {
  await openQuickAdd();
  deploy();
  const deployed = answer;
  await comeBack();
  await stays();
  await page.keyboard.press("Escape");
  await noSheet();
  answer = (route) => route.abort();
  await link(copy.nav.today).click();
  await page.waitForURL(E2E_URL + "/");
  await stays(2);
  // The connection is back
  answer = deployed;
  await link(copy.nav.projects).click();
  await reloaded();
}, 40_000);

test("the draft of a project note waits until its form is opened again", async () => {
  await page.getByRole("button", { name: copy.projects.addButton }).click();
  await page.getByPlaceholder(copy.projects.sheet.titlePlaceholder).fill(PROJECT);
  await page.getByRole("button", { name: copy.projects.sheet.create }).click();
  await page.getByRole("heading", { level: 1, name: PROJECT, exact: true }).waitFor();
  const project = new URL(page.url()).pathname;
  const field = page.getByRole("textbox", { name: copy.projects.notes.textLabel });
  const openNote = async () => {
    await page
      .getByRole("button", { name: copy.projects.notes.newButton, exact: true })
      .first()
      .click();
    await field.waitFor();
    await sheetSettled(field);
  };
  await openNote();
  await field.fill(DRAFT);
  await page.keyboard.press("Escape");
  await noSheet();

  await link(copy.nav.today).click();
  await page.waitForURL(E2E_URL + "/");
  await message().waitFor({ state: "detached" });
  await page.waitForTimeout(1_100);
  reloads = loads = 0;
  deploy();
  await comeBack();
  await reloaded();

  await page.goto(E2E_URL + project);
  await page.waitForLoadState("networkidle");
  await openNote();
  expect(await field.inputValue()).toBe(DRAFT);
  await page
    .getByRole("dialog")
    .getByRole("button", { name: copy.common.cancel, exact: true })
    .click();
  await noSheet();
}, 60_000);
