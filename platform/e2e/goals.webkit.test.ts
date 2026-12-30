// #804: goals of a year on the Projects board. WebKit, iPhone 390×844. Fictitious goals.
import { afterAll, beforeAll, expect, test } from "bun:test";
import type { Page } from "playwright";
import postgres from "postgres";
import { currentYear } from "../src/lib/projects";
import { copy } from "./support/copy";
import { type AppSession, E2E_URL, openApp, sheetSettled } from "./support/session";

const db = postgres(process.env.DATABASE_URL ?? "", { max: 1, onnotice: () => {} });
const CY = currentYear();
const LAKE = "Dummy goal: a year by the lake";
const CHOIR = "Dummy goal: sing in a choir";
const PROJECT = "Dummy goal project";
const WHY = "Dummy reason to rest";
let app: AppSession;
let page: Page;

const clear = async () => {
  await db`delete from ursa.goals`;
  await db`delete from ursa.project_spheres where project_id in
    (select id from ursa.projects where title like 'Dummy goal%')`;
  await db`delete from ursa.projects where title like 'Dummy goal%'`;
};
beforeAll(async () => {
  await clear();
  await db`insert into ursa.projects (id, title, year, "order")
    values ('e2e-goal-project', ${PROJECT}, ${CY + 1}, 97)`;
  app = await openApp({
    waitForPath: "/projects",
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

const { goals } = copy;
const button = (name: string | RegExp) =>
  page.getByRole("button", { name, exact: typeof name === "string" }).first();
const form = () => page.locator("[data-goal-form]");
const closed = () => page.locator('[data-slot="sheet"]').waitFor({ state: "detached" });
const row = (title: string) =>
  page.locator('[data-slot="goals"] [data-slot="prow"]').filter({ hasText: title });
const saved = async (title: string) =>
  (await db`select * from ursa.goals where title = ${title} and deleted_at is null`)[0];

async function until(ok: () => Promise<boolean>) {
  for (let i = 0; i < 80 && !(await ok()); i++) await Bun.sleep(100);
  expect(await ok()).toBe(true);
}
async function board(year: number) {
  await page.waitForTimeout(300);
  await page.goto(E2E_URL + "/projects");
  await page.waitForLoadState("networkidle");
  if (year !== CY) await button(String(year)).tap();
  await page.locator('[data-slot="goals"]').waitFor();
}
async function openGoal(title: string) {
  await row(title).tap();
  await form().waitFor();
  await sheetSettled(form());
}
async function newGoal(title: string) {
  await button(goals.create).tap();
  await form().waitFor();
  await sheetSettled(form());
  await page.getByLabel(goals.name, { exact: true }).fill(title);
}

test("a goal of the coming year is written down with its name and why", async () => {
  await board(CY + 1);
  await page.getByText(goals.ask(CY + 1)).waitFor();
  await newGoal(LAKE);
  await page.getByLabel(goals.why, { exact: true }).fill(WHY);
  await button(copy.common.save).tap();
  await closed();
  await row(LAKE).waitFor();
  expect(await row(LAKE).textContent()).toContain(goals.noProject);
  expect(await saved(LAKE)).toMatchObject({ why: WHY, years: [CY + 1], status: "open" });
});

test("→ Project fills in New project and links it, the goal stays", async () => {
  await openGoal(LAKE);
  await button(goals.toProject).tap();
  const name = page.getByLabel(goals.projectName, { exact: true });
  await name.waitFor();
  await sheetSettled(name);
  expect(await name.inputValue()).toBe(LAKE);
  expect(await page.getByLabel(goals.projectVision, { exact: true }).inputValue()).toBe(WHY);
  expect(await button(String(CY + 1)).getAttribute("aria-pressed")).toBe("true");
  // Nothing exists before Create
  expect((await db`select 1 from ursa.projects where title = ${LAKE}`).length).toBe(0);
  await button(goals.createProject).tap();
  await page.waitForURL(/\/projects\/.+/);
  const [made] = await db`select id, year from ursa.projects where title = ${LAKE}`;
  expect(made?.year).toBe(CY + 1);
  await until(async () => (await saved(LAKE))?.project_ids?.[0] === made?.id);
  await button(goals.ofProject(LAKE)).tap();
  await form().waitFor();
  await sheetSettled(form());
  await button(copy.common.cancel).tap();
  await closed();
});

test("cancelling New project of one goal does not carry it into the next goal", async () => {
  await board(CY + 1);
  await newGoal(CHOIR);
  await button(copy.common.save).tap();
  await closed();
  for (const title of [LAKE, CHOIR]) {
    await openGoal(title);
    await button(goals.toProject).tap();
    const name = page.getByLabel(goals.projectName, { exact: true });
    await name.waitFor();
    await sheetSettled(name);
    expect(await name.inputValue()).toBe(title);
    await button(copy.common.cancel).tap();
    await closed();
  }
  expect((await saved(CHOIR))?.project_ids).toEqual([]);
});

test("an existing project is linked and stands in the row of the goal", async () => {
  await openGoal(CHOIR);
  await button(goals.linkExisting).tap();
  const list = page.getByRole("group", { name: goals.toLink });
  await list.getByRole("button", { name: PROJECT }).tap();
  await button(copy.common.save).tap();
  await closed();
  await until(async () => ((await row(CHOIR).textContent()) ?? "").includes("1 project"));
  expect((await saved(CHOIR))?.project_ids).toEqual(["e2e-goal-project"]);
});

test("Reached closes the goal, Undo opens it again", async () => {
  await openGoal(CHOIR);
  await button(goals.outcome).tap();
  // The year has not come yet: there is nothing to continue
  expect(await button(goals.continueInto(CY + 2)).count()).toBe(0);
  await button(goals.reached).tap();
  await closed();
  await until(async () => (await saved(CHOIR))?.status === "reached");
  expect(await row(CHOIR).textContent()).toContain(goals.reached);
  await button(goals.undo).tap();
  await until(async () => (await saved(CHOIR))?.status === "open");
});

test("a goal of this year continues into the next and stays on both boards", async () => {
  await db`update ursa.goals set years = ${[CY]}, updated_at = now() where title = ${CHOIR}`;
  await board(CY);
  await openGoal(CHOIR);
  await button(goals.outcome).tap();
  await button(goals.continueInto(CY + 1)).tap();
  await closed();
  await until(async () => (await saved(CHOIR))?.years?.length === 2);
  await until(async () =>
    ((await row(CHOIR).textContent()) ?? "").includes(goals.continued(CY + 1)),
  );
  await button(String(CY + 1)).tap();
  await until(async () => ((await row(CHOIR).textContent()) ?? "").includes("1 project"));
});

test("a deleted goal comes back with Undo, its project is not touched", async () => {
  await openGoal(CHOIR);
  await button(goals.deleteButton).tap();
  await closed();
  await until(async () => !(await saved(CHOIR)));
  await button(goals.undo).tap();
  await until(async () => (await saved(CHOIR))?.project_ids?.[0] === "e2e-goal-project");
  expect(app.errors).toEqual([]);
});
