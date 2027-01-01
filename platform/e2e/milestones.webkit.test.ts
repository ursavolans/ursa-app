// Stages of a project: one row that opens its list in place (#861), new names typed in the list (#870), and one
// stage as a form in a sheet.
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
const summary = () => page.locator('[data-slot="stages-row"]');
const current = () => summary().locator("b");
const rows = () => page.locator('[data-slot="stage-list"] [data-stage]');
const row = (title: string) => rows().filter({ hasText: title });
const circle = (title: string) => row(title).getByRole("checkbox");
const undo = () =>
  page.locator('[data-slot="toast"][data-on]').getByRole("button", { name: words.undo });
const onPage = (text: string) => page.getByRole("button", { name: text, exact: true });
const button = (text: string) => sheet().getByRole("button", { name: text, exact: true });
const name = () => sheet().getByLabel(words.nameLabel, { exact: true });
const states = () => rows().evaluateAll((els) => els.map((el) => el.getAttribute("data-state")));
const untilStates = (want: string[]) =>
  page.waitForFunction(
    (list) =>
      [...document.querySelectorAll('[data-slot="stage-list"] [data-stage]')]
        .map((el) => el.getAttribute("data-state"))
        .join() === list,
    want.join(),
  );
/** A finger on the middle of the element */
async function touch(el: Locator) {
  await el.waitFor();
  await el.scrollIntoViewIfNeeded();
  const box = (await el.boundingBox())!;
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
}
async function bigEnough(el: Locator) {
  const box = (await el.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
}
const gone = () => page.locator('[data-slot="sheet"]').waitFor({ state: "detached" });
const edit = (title: string) => touch(row(title).locator('[data-slot="stage-open"]'));

async function save() {
  await button(copy.common.save).click();
  await gone();
}
const field = () => page.getByLabel(words.typing, { exact: true });
const typing = () => field().evaluate((el) => el === document.activeElement);
const titles = () => rows().locator("b").allTextContents();
const paste = (text: string) =>
  field().evaluate((el, pasted) => {
    const clipboardData = new DataTransfer();
    clipboardData.setData("text/plain", pasted);
    el.dispatchEvent(
      new ClipboardEvent("paste", { clipboardData, bubbles: true, cancelable: true }),
    );
  }, text);
async function reload() {
  await page.reload();
  await page.waitForLoadState("networkidle");
  await touch(summary());
}

test("several stages are typed in a row, without a sheet and without losing the caret", async () => {
  await page.goto(BASE + "/projects");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: copy.projects.addButton }).click();
  await page.getByPlaceholder(copy.projects.sheet.titlePlaceholder).fill(PROJECT);
  await page.getByRole("button", { name: copy.projects.sheet.create }).click();
  await page.getByRole("heading", { level: 1, name: PROJECT, exact: true }).waitFor();
  await gone();

  await bigEnough(onPage(words.addStagesButton));
  await touch(onPage(words.addStagesButton));
  await field().waitFor();
  expect(await typing()).toBe(true);
  expect(await page.locator('[data-slot="sheet"]').count()).toBe(0);
  // Left empty, or with Escape, it gives its place back
  await field().fill("Dropped fictitious stage");
  await page.keyboard.press("Escape");
  await onPage(words.addStagesButton).waitFor();
  expect(await summary().count()).toBe(0);

  await touch(onPage(words.addStagesButton));
  await page.keyboard.type(ALPHA);
  await saved(page, ALPHA, () => page.keyboard.press("Enter"));
  await summary().getByText(words.count(0, 1)).waitFor();
  expect(await current().textContent()).toBe(ALPHA);
  expect(await field().inputValue()).toBe("");
  expect(await typing()).toBe(true);

  await page.keyboard.type(BETA);
  await touch(onPage(words.typingButton));
  await row(BETA).waitFor();
  expect(await typing()).toBe(true);
  // The last name is kept by leaving the field
  await page.keyboard.type(GAMMA);
  await saved(page, GAMMA, () => field().blur());
  await onPage(words.newStageButton).waitFor();
  await untilStates(["current", "ahead", "ahead"]);
  expect(await titles()).toEqual([ALPHA, BETA, GAMMA]);
  await reload();
  expect(await titles()).toEqual([ALPHA, BETA, GAMMA]);

  // The circle is only in the open list
  await bigEnough(circle(BETA));
  await bigEnough(row(BETA).locator('[data-slot="stage-open"]'));
  await touch(summary());
  expect(await page.getByRole("checkbox", { name: ALPHA }).count()).toBe(0);
  expect(await rows().count()).toBe(0);
  await touch(summary());
}, 60_000);

test("a pasted list makes a stage of every line; Undo takes them back at once", async () => {
  await touch(onPage(words.newStageButton));
  // Two stages are written and taken back
  let left = 4;
  const written = new Promise<void>((ok) =>
    page.on("response", (r) => {
      if (r.request().method() === "POST" && --left === 0) ok();
    }),
  );
  await paste("- Fictitious Delta\n- Fictitious Epsilon\n");
  await page.getByText(words.pasted(2), { exact: true }).waitFor();
  await row("Fictitious Epsilon").waitFor();
  expect(await titles()).toEqual([ALPHA, BETA, GAMMA, "Fictitious Delta", "Fictitious Epsilon"]);
  await touch(undo());
  await row("Fictitious Epsilon").waitFor({ state: "detached" });
  await written;
  await reload();
  expect(await titles()).toEqual([ALPHA, BETA, GAMMA]);
}, 60_000);

test("a circle finishes a stage at once and the next one becomes current; a second tap opens it again", async () => {
  await untilStates(["current", "ahead", "ahead"]);
  await saved(page, "achieved", () => touch(circle(ALPHA)));
  await untilStates(["reached", "current", "ahead"]);
  await row(ALPHA).getByText(words.dayPattern).waitFor();
  await summary().getByText(words.count(1, 3)).waitFor();
  expect(await current().textContent()).toBe(BETA);
  await page.getByText(words.finished(ALPHA), { exact: true }).waitFor();
  await saved(page, "achieved", () => touch(undo()));
  await untilStates(["current", "ahead", "ahead"]);

  await saved(page, "achieved", () => touch(circle(ALPHA)));
  await reload();
  expect(await states()).toEqual(["reached", "current", "ahead"]);
  await saved(page, "achieved", () => touch(circle(ALPHA)));
  await page.getByText(words.reopened(ALPHA), { exact: true }).waitFor();
  await untilStates(["current", "ahead", "ahead"]);

  // The rest of the row opens the form, also right beside the circle
  const edge = (await row(BETA).locator('[data-slot="stage-open"]').boundingBox())!;
  await page.touchscreen.tap(edge.x + 4, edge.y + edge.height / 2);
  await button(words.markFinished).waitFor();
  await button(copy.common.cancel).click();
  await gone();
}, 60_000);

test("Make current needs no Save; the chosen stage is current until it is finished", async () => {
  await edit(GAMMA);
  await name().fill("Renamed fictitious stage");
  await saved(page, "currentStageId", () => touch(button(words.makeCurrent)));
  await button(words.makeCurrent).waitFor({ state: "detached" });
  await page.getByText(words.madeCurrent(GAMMA), { exact: true }).waitFor();
  await untilStates(["ahead", "ahead", "current"]);
  await saved(page, "currentStageId", () => touch(undo()));
  await button(words.makeCurrent).waitFor();
  await untilStates(["current", "ahead", "ahead"]);
  expect(await name().inputValue()).toBe("Renamed fictitious stage");

  await saved(page, "currentStageId", () => touch(button(words.makeCurrent)));
  // A tap outside instead of Save
  await page.touchscreen.tap(20, 20);
  await gone();
  await reload();
  expect(await states()).toEqual(["ahead", "ahead", "current"]);
  expect(await rows().last().locator("b").textContent()).toBe(GAMMA);

  // Undo makes the chosen stage current again
  await saved(page, "achieved", () => touch(circle(GAMMA)));
  await untilStates(["current", "ahead", "reached"]);
  await saved(page, "currentStageId", () => touch(undo()));
  await untilStates(["ahead", "ahead", "current"]);

  // Saving the name of another stage leaves the choice
  await edit(ALPHA);
  await name().fill(`${ALPHA} 2`);
  await save();
  await row(`${ALPHA} 2`).waitFor();
  expect(await states()).toEqual(["ahead", "ahead", "current"]);
  await edit(ALPHA);
  await name().fill(ALPHA);
  await save();
}, 60_000);

test("Mark finished in the form needs no Save; the name does", async () => {
  await edit(BETA);
  await name().fill("Renamed fictitious stage");
  await saved(page, "achieved", () => touch(button(words.markFinished)));
  await button(words.reopen).waitFor();
  await touch(undo());
  await button(words.markFinished).waitFor();
  expect(await name().inputValue()).toBe("Renamed fictitious stage");

  await saved(page, "achieved", () => touch(button(words.markFinished)));
  await page.touchscreen.tap(20, 20);
  await gone();
  await untilStates(["ahead", "reached", "current"]);
  expect(await rows().nth(1).locator("b").textContent()).toBe(BETA);

  await edit(BETA);
  await saved(page, "achieved", () => touch(button(words.reopen)));
  await button(copy.common.cancel).click();
  await gone();
  await untilStates(["ahead", "ahead", "current"]);
}, 60_000);

test("Cancel drops the draft; the arrows move the stage; delete asks first", async () => {
  await edit(BETA);
  await sheet()
    .getByRole("heading", { name: words.stageTitle(2) })
    .waitFor();
  await name().fill("Renamed fictitious stage");
  await button(words.moveUp).click();
  await button(copy.common.cancel).click();
  await gone();
  expect(await titles()).toEqual([ALPHA, BETA, GAMMA]);

  await edit(GAMMA);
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
  expect(await titles()).toEqual([GAMMA, ALPHA, BETA]);

  await edit(BETA);
  await button(words.deleteButton).click();
  const confirm = page.getByRole("alertdialog");
  await confirm.getByRole("heading", { name: words.deleteTitle }).waitFor();
  await confirm.getByText(BETA, { exact: true }).waitFor();
  await confirm.getByRole("button", { name: words.deleteButton }).click();
  await row(BETA).waitFor({ state: "detached" });
  await gone();
}, 60_000);

test("the list stays open over the tabs; a finished stage opens its day from its form", async () => {
  await saved(page, "achieved", () => touch(circle(ALPHA)));
  await edit(ALPHA);
  await touch(button(words.openInHistory));
  await gone();
  const entry = page
    .locator('[data-slot="ph-stage"]')
    .getByText(copy.projects.history.stageFinished(ALPHA));
  await entry.waitFor();
  await page.waitForTimeout(600); // The jump to the day
  expect((await entry.boundingBox())!.y).toBeLessThan(700);
  expect(await summary().getAttribute("aria-expanded")).toBe("true");
  await page
    .getByRole("group", { name: copy.projects.screen.showGroup })
    .getByRole("button", { name: copy.projects.tabs.project, exact: true })
    .click();
}, 60_000);

test("all finished: the project can be completed; then its stages can only be looked at", async () => {
  expect(await onPage(words.completeProject).count()).toBe(0);
  await saved(page, "achieved", () => touch(circle(GAMMA)));
  await summary().getByText(words.allFinished).waitFor();
  await saved(page, "status", () => touch(onPage(words.completeProject)));
  await page
    .getByRole("button", {
      name: copy.projects.screen.statusButton(copy.projects.statuses.done),
    })
    .waitFor();
  await onPage(words.newStageButton).waitFor({ state: "detached" });
  expect(await circle(GAMMA).isDisabled()).toBe(true);
  await edit(GAMMA);
  await page.locator('[data-slot="ph-stage"]').first().waitFor();
  expect(await page.locator('[data-slot="sheet"]').count()).toBe(0);
}, 60_000);
