// Stages of a project: the list, one stage as a form, and the path on the project screen.
// WebKit, iPhone 390×844; all records are fictitious.
import { afterAll, beforeAll, expect, test } from "bun:test";
import { type Browser, type Locator, type Page, webkit } from "playwright";
import { copy } from "./support/copy";
import { saved, signIn } from "./support/session";

const BASE = process.env.E2E_URL ?? "http://127.0.0.1:3000";
const PROJECT = "Fictitious milestones project";
const ALPHA = "Fictitious milestone Alpha";
const BETA = "Fictitious milestone Beta";
const GAMMA = "Fictitious milestone Gamma";
const words = copy.projects.milestones;

let browser: Browser;
let page: Page;

beforeAll(async () => {
  browser = await webkit.launch();
  page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
    reducedMotion: "reduce",
  });
  await signIn(page);
}, 60_000);

afterAll(async () => {
  await browser?.close();
});

const sheet = () => page.locator('[data-slot="sheet"][data-state="open"]').last();
const rows = () => sheet().locator('[data-slot="stage-list"] [data-stage]');
const row = (title: string) => rows().filter({ hasText: title });
const circle = (title: string) => row(title).getByRole("checkbox");
const undo = () =>
  page.locator('[data-slot="toast"][data-on]').getByRole("button", { name: words.undo });
const button = (name: string) => sheet().getByRole("button", { name, exact: true });
const name = () => sheet().getByLabel(words.nameLabel, { exact: true });
const marks = () => page.locator('[data-slot="pj-marks"] button');
const states = () => marks().evaluateAll((els) => els.map((el) => el.getAttribute("data-state")));
const untilStates = (want: string[]) =>
  page.waitForFunction(
    (list) =>
      [...document.querySelectorAll('[data-slot="pj-marks"] button')]
        .map((el) => el.getAttribute("data-state"))
        .join() === list,
    want.join(),
  );
/** A finger on the middle of the element */
async function touch(el: Locator) {
  await el.waitFor();
  const box = (await el.boundingBox())!;
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
}
const listShown = () => sheet().locator('[data-slot="stage-form"]').waitFor({ state: "detached" });

async function save() {
  await button(copy.common.save).click();
  await listShown();
}

async function addStage(title: string) {
  await button(words.newStageButton).click();
  await name().fill(title);
  await save();
  await row(title).waitFor();
}

async function closeSheet() {
  await button(copy.common.close).click();
  await page.locator('[data-slot="sheet"]').waitFor({ state: "detached" });
}

async function newProject(title: string) {
  await page.goto(BASE + "/projects");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: copy.projects.addButton }).click();
  await page.getByPlaceholder(copy.projects.sheet.titlePlaceholder).fill(title);
  await page.getByRole("button", { name: copy.projects.sheet.create }).click();
  await page.getByRole("heading", { level: 1, name: title, exact: true }).waitFor();
}

async function bigEnough(el: Locator) {
  const box = (await el.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
}

test("new stages stand last; Save needs a name; rows keep their size", async () => {
  await newProject(PROJECT);

  await page.getByRole("button", { name: words.addStagesButton }).click();
  await sheet().getByRole("heading", { level: 3, name: words.sectionTitle }).waitFor();
  await button(words.newStageButton).click();
  expect(await button(copy.common.save).isDisabled()).toBe(true);
  await name().fill("Dropped fictitious stage");
  await button(copy.common.cancel).click();
  await listShown();
  expect(await rows().count()).toBe(0);

  await addStage(ALPHA);
  await addStage(BETA);
  await addStage(GAMMA);
  expect(await rows().locator("b").allTextContents()).toEqual([ALPHA, BETA, GAMMA]);
  const box = await rows().first().boundingBox();
  expect(box!.height).toBe(64);
  expect((await button(words.newStageButton).boundingBox())!.height).toBe(48);
  expect((await rows().first().locator("i").boundingBox())!.width).toBe(22);
}, 60_000);

test("finishing the current stage leaves none current; made current again it opens", async () => {
  await row(ALPHA).click();
  await button(words.makeCurrent).click();
  await save();
  await row(ALPHA).getByText(words.current, { exact: true }).waitFor();

  await row(ALPHA).click();
  await button(words.markFinished).click();
  await save();
  await row(ALPHA).getByText(words.finishedPattern).waitFor();
  expect(await sheet().getByText(words.current, { exact: true }).count()).toBe(0);

  await row(ALPHA).click();
  await button(words.reopen).click();
  await button(words.makeCurrent).click();
  await save();
  await row(ALPHA).getByText(words.current, { exact: true }).waitFor();
}, 60_000);

test("Cancel drops the draft; the arrows move the stage in the path", async () => {
  await row(BETA).click();
  await sheet()
    .getByRole("heading", { name: words.stageTitle(2) })
    .waitFor();
  await name().fill("Renamed fictitious stage");
  await button(words.moveUp).click();
  await button(copy.common.cancel).click();
  await listShown();
  expect(await rows().locator("b").allTextContents()).toEqual([ALPHA, BETA, GAMMA]);
  await row(BETA).getByText(words.open, { exact: true }).waitFor();

  await row(GAMMA).click();
  await sheet().getByText(words.position(3, 3)).waitFor();
  expect(await button(words.moveDown).isDisabled()).toBe(true);
  await button(words.moveUp).click();
  await button(words.moveUp).click();
  expect(await button(words.moveUp).isDisabled()).toBe(true);
  await save();
  await page.waitForFunction(
    (title) => document.querySelector('[data-slot="stage-list"] b')?.textContent === title,
    GAMMA,
  );
  await closeSheet();
  expect(await marks().locator("[data-name]").allTextContents()).toEqual([GAMMA, ALPHA, BETA]);
  expect(await states()).toEqual(["ahead", "current", "ahead"]);
}, 60_000);

test("the circle of a row finishes the stage at once; Undo and a second tap open it again", async () => {
  await page.getByRole("button", { name: words.editStagesButton, exact: true }).click();
  const box = (await circle(ALPHA).boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);

  // The current stage: Undo makes it current again
  await touch(circle(ALPHA));
  await row(ALPHA).getByText(words.finishedPattern).waitFor();
  expect(await sheet().locator('[data-slot="stage-form"]').count()).toBe(0);
  await untilStates(["ahead", "reached", "ahead"]);
  await page.getByText(words.finished(ALPHA), { exact: true }).waitFor();
  await touch(undo());
  await row(ALPHA).getByText(words.current, { exact: true }).waitFor();
  expect(await sheet().count()).toBe(1);

  await saved(page, "achieved", () => touch(circle(BETA)));
  await closeSheet();
  await page.reload();
  await page.waitForLoadState("networkidle");
  expect(await states()).toEqual(["ahead", "current", "reached"]);

  await page.getByRole("button", { name: words.editStagesButton, exact: true }).click();
  expect(await circle(BETA).getAttribute("aria-checked")).toBe("true");
  await saved(page, "achieved", () => touch(circle(BETA)));
  await row(BETA).getByText(words.open, { exact: true }).waitFor();
  await page.getByText(words.reopened(BETA), { exact: true }).waitFor();

  // The rest of the row still opens the form, also right beside the circle
  const edge = (await row(BETA).locator('[data-slot="stage-open"]').boundingBox())!;
  await page.touchscreen.tap(edge.x + 4, edge.y + edge.height / 2);
  await button(words.markFinished).waitFor();
}, 60_000);

test("Mark finished in the form needs no Save; the name does", async () => {
  await name().fill("Renamed fictitious stage");
  await saved(page, "achieved", () => touch(button(words.markFinished)));
  await button(words.reopen).waitFor();
  await touch(undo());
  await button(words.markFinished).waitFor();
  expect(await name().inputValue()).toBe("Renamed fictitious stage");

  await saved(page, "achieved", () => touch(button(words.markFinished)));
  // A tap outside instead of Save
  await page.touchscreen.tap(20, 20);
  await page.locator('[data-slot="sheet"]').waitFor({ state: "detached" });
  expect(await states()).toEqual(["ahead", "current", "reached"]);
  expect(await marks().last().locator("[data-name]").textContent()).toBe(BETA);

  await page.getByRole("button", { name: words.editStagesButton, exact: true }).click();
  await row(BETA).click();
  await saved(page, "achieved", () => touch(button(words.reopen)));
  await button(copy.common.cancel).click();
  await row(BETA).getByText(words.open, { exact: true }).waitFor();
  await closeSheet();
}, 60_000);

test("Make current and Clear current need no Save; Undo returns the stage that was current", async () => {
  const at = (title: string) => page.getByText(title, { exact: true });
  await page.getByRole("button", { name: words.editStagesButton, exact: true }).click();
  await row(BETA).click();
  await name().fill("Renamed fictitious stage");
  await saved(page, "currentStageId", () => touch(button(words.makeCurrent)));
  await button(words.clearCurrent).waitFor();
  await at(words.madeCurrent(BETA)).waitFor();
  await untilStates(["ahead", "ahead", "current"]);
  await saved(page, "currentStageId", () => touch(undo()));
  await button(words.makeCurrent).waitFor();
  await untilStates(["ahead", "current", "ahead"]);
  expect(await name().inputValue()).toBe("Renamed fictitious stage");

  await saved(page, "currentStageId", () => touch(button(words.makeCurrent)));
  // A tap outside instead of Save
  await page.touchscreen.tap(20, 20);
  await page.locator('[data-slot="sheet"]').waitFor({ state: "detached" });
  await page.reload();
  await page.waitForLoadState("networkidle");
  expect(await states()).toEqual(["ahead", "ahead", "current"]);
  expect(await marks().last().locator("[data-name]").textContent()).toBe(BETA);

  await page.getByRole("button", { name: words.editStagesButton, exact: true }).click();
  await row(BETA).click();
  await saved(page, "currentStageId", () => touch(button(words.clearCurrent)));
  await at(words.notCurrent(BETA)).waitFor();
  await button(copy.common.cancel).click();
  await row(BETA).getByText(words.open, { exact: true }).waitFor();
  expect(await sheet().getByText(words.current, { exact: true }).count()).toBe(0);

  // In a new stage everything waits for Save
  await button(words.newStageButton).click();
  await name().fill("Dropped fictitious stage");
  await button(words.makeCurrent).click();
  await button(words.clearCurrent).waitFor();
  await button(copy.common.cancel).click();
  await listShown();
  expect(await rows().count()).toBe(3);
  expect(await sheet().getByText(words.current, { exact: true }).count()).toBe(0);
  await closeSheet();
}, 60_000);

test("delete asks first; a reached stage opens its day; many stages leave only marks", async () => {
  await page.getByRole("button", { name: words.editStagesButton, exact: true }).click();
  await row(BETA).click();
  await button(words.deleteButton).click();
  const confirm = page.getByRole("alertdialog");
  await confirm.getByRole("heading", { name: words.deleteTitle }).waitFor();
  await confirm.getByText(BETA, { exact: true }).waitFor();
  await confirm.getByRole("button", { name: words.deleteButton }).click();
  await row(BETA).waitFor({ state: "detached" });

  await row(ALPHA).click();
  await button(words.markFinished).click();
  await save();
  await closeSheet();
  expect(await states()).toEqual(["ahead", "reached"]);
  const reached = page.locator('[data-slot="pj-marks"] button[data-state="reached"]');
  await reached.click();
  await page
    .locator('[data-slot="ph-stage"]')
    .getByText(copy.projects.history.stageFinished(ALPHA))
    .waitFor();

  await page
    .getByRole("group", { name: copy.projects.screen.showGroup })
    .getByRole("button", { name: copy.projects.tabs.project, exact: true })
    .click();
  await page.getByRole("button", { name: words.editStagesButton, exact: true }).click();
  for (let i = 1; i <= 4; i += 1) await addStage(`Extra fictitious stage ${i}`);
  await sheet().getByText(words.count(1, 6)).waitFor();
  await closeSheet();

  const caption = page.locator('[data-slot="pj-caption"]');
  await page.locator('[data-slot="pj-path"][data-compact]').waitFor();
  // With marks only the first tap names the stage, the second opens its day
  await reached.click();
  await caption.getByText(ALPHA).waitFor();
  expect(await page.locator('[data-slot="ph-stage"]').count()).toBe(0);
  await reached.click();
  await page.locator('[data-slot="ph-stage"]').waitFor();
}, 60_000);

test("with marks only a stage is finished once its name is shown; an ended project finishes none", async () => {
  const caption = page.locator('[data-slot="pj-caption"]');
  const reached = () => states().then((all) => all.filter((s) => s === "reached").length);
  const extra = (i: number) => `Extra fictitious stage ${i}`;
  await page
    .getByRole("group", { name: copy.projects.screen.showGroup })
    .getByRole("button", { name: copy.projects.tabs.project, exact: true })
    .click();
  await marks().first().scrollIntoViewIfNeeded();
  // GAMMA, ALPHA and four more; ALPHA is finished
  await bigEnough(marks().nth(2));
  await touch(marks().nth(2));
  await caption.getByText(extra(1)).waitFor();
  expect(await reached()).toBe(1);
  await saved(page, "achieved", () => touch(marks().nth(2)));
  await untilStates(["ahead", "reached", "reached", "ahead", "ahead", "ahead"]);
  await caption.getByText(extra(1)).waitFor();

  // The name of the current stage is there already
  await page.getByRole("button", { name: words.editStagesButton, exact: true }).click();
  await row(extra(2)).click();
  await saved(page, "currentStageId", () => touch(button(words.makeCurrent)));
  await button(copy.common.cancel).click();
  await listShown();
  await closeSheet();
  await page.reload();
  await page.waitForLoadState("networkidle");
  await caption.getByText(extra(2)).waitFor();
  await saved(page, "achieved", () => touch(marks().nth(3)));
  await untilStates(["ahead", "reached", "reached", "reached", "ahead", "ahead"]);

  await page.getByRole("button", { name: copy.projects.screen.moreButton, exact: true }).click();
  await page.getByRole("menuitem", { name: copy.projects.screen.projectStatus }).click();
  await sheet().locator('[data-status="done"]').click();
  await page.getByRole("button", { name: words.editStagesButton }).waitFor({ state: "detached" });
  await touch(marks().nth(4));
  await caption.getByText(extra(3)).waitFor();
  await touch(marks().nth(4));
  expect(await reached()).toBe(3);
}, 60_000);

test("with names a tap on the path finishes an open stage at once; Undo opens it again", async () => {
  const caption = page.locator('[data-slot="pj-caption"]');
  await newProject("Fictitious project of short stages");
  await page.getByRole("button", { name: words.addStagesButton }).click();
  for (const title of ["Alpha", "Beta", "Gamma"]) await addStage(title);
  await closeSheet();
  expect(await page.locator('[data-slot="pj-path"][data-compact]').count()).toBe(0);
  await bigEnough(marks().nth(1));

  await saved(page, "achieved", () => touch(marks().nth(1)));
  await untilStates(["ahead", "reached", "ahead"]);
  await page.getByText(words.finished("Beta"), { exact: true }).waitFor();
  expect(await caption.count()).toBe(0);
  await saved(page, "achieved", () => touch(undo()));
  await untilStates(["ahead", "ahead", "ahead"]);

  await saved(page, "achieved", () => touch(marks().nth(2)));
  await page.reload();
  await page.waitForLoadState("networkidle");
  expect(await states()).toEqual(["ahead", "ahead", "reached"]);
  await page.getByRole("button", { name: words.editStagesButton, exact: true }).click();
  await row("Gamma").getByText(words.finishedPattern).waitFor();
  await closeSheet();

  // A finished stage opens its day, as before
  await touch(marks().nth(2));
  await page.locator('[data-slot="ph-stage"]').waitFor();
  expect(await states()).toEqual(["ahead", "ahead", "reached"]);
}, 60_000);
