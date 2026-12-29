// #72: Shopping (Buy now checklist + Markdown paste, Wishlist by category + → Buy now).
// WebKit, iPhone 390×844 with real touch input. Fictitious items only.
import { afterAll, beforeAll, expect, test } from "bun:test";
import type { Page } from "playwright";
import postgres from "postgres";
import { copy } from "./support/copy";
import { type AppSession, E2E_URL, openApp, sheetSettled } from "./support/session";

const db = postgres(process.env.DATABASE_URL ?? "", { max: 1, onnotice: () => {} });
let app: AppSession;
let page: Page;

const clear = async () => {
  await db`delete from ursa.shopping_items`;
};

beforeAll(async () => {
  await clear();
  app = await openApp({
    waitForPath: "/menu",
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

const { shopping } = copy;
const press = (name: string | RegExp) =>
  page
    .getByRole("button", { name, exact: typeof name === "string" })
    .first()
    .tap();
const closed = () => page.locator('[data-slot="sheet"]').waitFor({ state: "detached" });

test("Menu opens Shopping; Buy now quick add, Markdown paste, Bought, and Clear bought with Undo", async () => {
  await page.goto(E2E_URL + "/menu");
  await page.waitForLoadState("networkidle");
  await page.getByRole("link", { name: shopping.title }).tap();
  await page.waitForURL(E2E_URL + "/shopping");
  await page.getByRole("heading", { level: 1, name: shopping.title }).waitFor();
  await page.getByText(shopping.emptyBuy, { exact: true }).waitFor();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

  // Quick add a single item
  await page.getByLabel(shopping.quickInput, { exact: true }).fill("Sourdough bread");
  await press(shopping.quickSubmit);
  await page
    .locator('[data-slot="shop-row-body"]')
    .filter({ hasText: "Sourdough bread" })
    .waitFor();

  // Paste Markdown list with headings
  await press(shopping.pasteList);
  const paste = page.locator('[data-slot="shop-paste-ed"]');
  await paste.waitFor();
  await sheetSettled(paste);
  await paste
    .getByLabel(shopping.pasteField, { exact: true })
    .fill("## Produce\n- [ ] Apples\n- Spinach\n\n## Dairy\n* Oat milk");
  await paste.getByText("3 items · 2 sections").waitFor();
  await press(shopping.importCount(3));
  await closed();

  // Verify section headings and items
  const headings = await page.locator('[data-slot="shop-sec-head"] h2').allTextContents();
  expect(headings).toEqual(["General", "Produce", "Dairy"]);
  await page.locator('[data-slot="shop-row-body"]').filter({ hasText: "Oat milk" }).waitFor();

  // Check Oat milk -> moves under Bought · 1 -> Clear bought -> Undo restores it
  await page.getByRole("button", { name: "Mark “Oat milk” as bought", exact: true }).tap();
  await page.getByRole("heading", { name: shopping.boughtHeading(1), exact: true }).waitFor();
  await press(shopping.clearBought);
  await page.getByText("Cleared 1 bought item").waitFor();
  expect(await page.locator('[data-slot="shop-bought"]').count()).toBe(0);
  await press(copy.inbox.undo);
  await page.getByText(copy.kinds.restored).waitFor();
  await page.getByRole("heading", { name: shopping.boughtHeading(1), exact: true }).waitFor();
}, 60_000);

test("Wishlist categories, item details, one-tap → Buy now with Undo, edit/delete, and Search", async () => {
  await press(shopping.wishlistTab);
  await page.getByText(shopping.emptyWishlist, { exact: true }).waitFor();

  // Create a wish in Home with price, link, and note
  await press(shopping.newWish);
  const ed = page.locator('[data-slot="shop-ed"]');
  await ed.waitFor();
  await sheetSettled(ed);
  await ed.getByLabel("Name", { exact: true }).fill("Linen apron");
  await ed.getByRole("button", { name: "Home", exact: true }).tap();
  await ed.getByLabel("Price (optional)", { exact: true }).fill("€35");
  await ed.getByLabel("Link (optional)", { exact: true }).fill("https://example.com/apron");
  await ed.getByLabel("Note (optional)", { exact: true }).fill("Olive green");
  await press(copy.common.save);
  await closed();

  // Verify it renders under Home with metadata and external link
  await page.locator('[data-slot="shop-wish-row"]').filter({ hasText: "Linen apron" }).waitFor();
  await page.getByText("€35 · example.com · Olive green").waitFor();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

  // One-tap → Buy now + Undo returns it to Wishlist
  await press(shopping.toBuyNow);
  await page.getByText(shopping.movedToBuyNow).waitFor();
  await page.getByText(shopping.emptyWishlist, { exact: true }).waitFor();
  await press(copy.inbox.undo);
  await page.getByText(copy.kinds.restored).waitFor();
  await page.locator('[data-slot="shop-wish-row"]').filter({ hasText: "Linen apron" }).waitFor();

  // Global search finds the shopping item and opens its sheet over results
  await page.getByRole("link", { name: copy.search.title, exact: true }).tap();
  await page.getByRole("searchbox", { name: copy.search.title }).fill("olive apron");
  await page.locator('[data-slot="search-part"][data-kind="shoppingItems"] button').tap();
  await ed.waitFor();
  await sheetSettled(ed);
  await press(shopping.deleteItem);
  await closed();
  await page.getByText(shopping.deleted).waitFor();
  await press(copy.inbox.undo);
  await page.getByText(copy.kinds.restored).waitFor();
  expect(app.errors).toEqual([]);
}, 60_000);
