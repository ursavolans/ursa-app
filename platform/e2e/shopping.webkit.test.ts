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
  const rows = await db<{ photo_id: string | null }[]>`
    delete from ursa.shopping_items
    returning photo_id
  `;
  const photoIds = rows.map((r) => r.photo_id).filter((id): id is string => Boolean(id));
  if (photoIds.length > 0) {
    await db`delete from ursa.photos where id = any(${photoIds})`;
  }
};

const SAMPLE_PHOTO = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAABQAAAAyCAIAAADTHmxxAAAA6UlEQVR4nJ3CMSsEAACG4e/nGAwGSpEoRaKuSNQViboiUVfeRF2RqCsSdUWiFIm6IlFXJMpgMBgMBoPB4Ef4D+/TkyZe9TTzoqeFJz2tPOhpp6Gnk3s93dzq6eVaTz91PYNc6SlwoWeEMz1jnOopcqJnkiM90xzoKVHTM8e+ngV29ZTZ1gNVPSts6amwoWedNT2bVPRUWdWzw7KePZb01CjrOWRRzzHzek6Z1XNOSc8lM3rqTOm5YULPHUU9Dcb1PDKq55lhPa8U9LwxpOedAT0f9On5pFfPFz16vunS80OHnl/a9fzRpv8DkkXeQOsDSlMAAAAASUVORK5CYII=",
  "base64",
);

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
const BREAD = "Sourdough bread";
const OAT_MILK = "Oat milk";
const APRON = "Linen apron";
const APRON_META = "example.com · Olive green";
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
  await page.getByLabel(shopping.quickInput, { exact: true }).fill(BREAD);
  await press(shopping.quickSubmit);
  await page.locator('[data-slot="shop-row-body"]').filter({ hasText: BREAD }).waitFor();

  // Paste Markdown list with headings
  await press(shopping.pasteList);
  const paste = page.locator('[data-slot="shop-paste-ed"]');
  await paste.waitFor();
  await sheetSettled(paste);
  await paste
    .getByLabel(shopping.pasteField, { exact: true })
    .fill("## Produce\n- [ ] Apples\n- Spinach\n\n## Dairy\n* Oat milk");
  await paste.getByText(shopping.pasteSummary(3, 2)).waitFor();
  await press(shopping.importCount(3));
  await closed();

  // Verify section headings and items
  const headings = await page.locator('[data-slot="shop-sec-head"] h2').allTextContents();
  expect(headings).toEqual(["General", "Produce", "Dairy"]);
  await page.locator('[data-slot="shop-row-body"]').filter({ hasText: OAT_MILK }).waitFor();

  // Check Oat milk -> moves under Bought · 1 -> Clear bought -> Undo restores it
  await page.getByRole("button", { name: shopping.markBought(OAT_MILK), exact: true }).tap();
  await page.getByRole("heading", { name: shopping.boughtHeading(1), exact: true }).waitFor();
  await press(shopping.clearBought);
  await page.getByText(shopping.clearedBought(1)).waitFor();
  expect(await page.locator('[data-slot="shop-bought"]').count()).toBe(0);
  await press(copy.inbox.undo);
  await page.getByText(copy.kinds.restored).waitFor();
  await page.getByRole("heading", { name: shopping.boughtHeading(1), exact: true }).waitFor();
}, 60_000);

test("Wishlist categories, item details, one-tap → Buy now with Undo, edit/delete, and Search", async () => {
  await press(shopping.wishlistTab);
  await page.getByText(shopping.emptyWishlist, { exact: true }).waitFor();

  // Create a wish in Home with optional small photo, link, and note
  await press(shopping.newWish);
  const ed = page.locator('[data-slot="shop-ed"]');
  await ed.waitFor();
  await sheetSettled(ed);
  await ed.getByLabel(shopping.fieldName, { exact: true }).fill(APRON);
  await ed.getByRole("button", { name: shopping.categoryHome, exact: true }).tap();
  await ed.getByLabel(shopping.fieldPhoto, { exact: true }).setInputFiles({
    name: "fictitious-apron.png",
    mimeType: "image/png",
    buffer: SAMPLE_PHOTO,
  });
  await ed.locator('[data-slot="shop-thumb"] img').waitFor();
  await ed.getByLabel(shopping.fieldLink, { exact: true }).fill("https://example.com/apron");
  await ed.getByLabel(shopping.fieldNote, { exact: true }).fill("Olive green");
  await press(copy.common.save);
  await closed();

  // Verify it renders under Home with thumbnail, metadata, external link, and full-screen photo viewer
  const wishRow = page.locator('[data-slot="shop-wish-row"]').filter({ hasText: APRON });
  await wishRow.waitFor();
  await wishRow.locator('[data-slot="shop-thumb"] img').waitFor();
  await page.getByText(APRON_META).waitFor();
  await wishRow.locator('[data-slot="shop-thumb"]').tap();
  await page.locator('[data-slot="project-photo-viewer"] img').waitFor();
  await page.keyboard.press("Escape");
  await page.locator('[data-slot="project-photo-viewer"]').waitFor({ state: "detached" });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

  // One-tap → Buy now + Undo returns it to Wishlist
  await press(shopping.toBuyNow);
  await page.getByText(shopping.movedToBuyNow).waitFor();
  await page.getByText(shopping.emptyWishlist, { exact: true }).waitFor();
  await press(copy.inbox.undo);
  await page.getByText(copy.kinds.restored).waitFor();
  await page.locator('[data-slot="shop-wish-row"]').filter({ hasText: APRON }).waitFor();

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
