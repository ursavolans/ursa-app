// #526: Friend access by invite link + 6-digit email verification code, strict per-user isolation,
// returning email sign-in, soft Revoke / Restore, and permanent Delete account & data.
// WebKit, iPhone 390×844 with real touch input. Fictitious friend data only.
import { afterAll, beforeAll, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { type Browser, type BrowserContext, type Page, webkit } from "playwright";
import postgres from "postgres";
import { copy } from "./support/copy";
import { type AppSession, E2E_URL, hydrated, openApp, sheetSettled } from "./support/session";

const db = postgres(process.env.DATABASE_URL ?? "", { max: 1, onnotice: () => {} });
const FRIEND_NAME = "Anna";
const FRIEND_EMAIL = "anna-e2e@example.com";
const FRIEND_ITEM = "Oat latte beans";
const MAIL_FILE = process.env.URSA_MAIL_CAPTURE_FILE ?? "";

let ownerApp: AppSession;
let ownerPage: Page;
let friendBrowser: Browser;
let friendCtx: BrowserContext;
let friendPage: Page;

function latestCodeFor(email: string): string {
  if (!MAIL_FILE) throw new Error("URSA_MAIL_CAPTURE_FILE must be set for friends E2E");
  const raw = readFileSync(MAIL_FILE, "utf8");
  const lines = raw
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line) as { to: string; code: string });
  const hit = lines.filter((m) => m.to === email).at(-1);
  if (!hit) throw new Error(`No verification code captured for ${email}`);
  return hit.code;
}

async function cleanupFriends() {
  const rows = await db<{ id: string }[]>`select id from ursa.users where role = 'friend'`;
  for (const r of rows) {
    await db`delete from ursa.sessions where user_id = ${r.id}`;
    await db`delete from ursa.settings where user_id = ${r.id}`;
    await db`delete from ursa.shopping_items where user_id = ${r.id}`;
    await db`delete from ursa.tasks where user_id = ${r.id}`;
    await db`delete from ursa.email_codes where user_id = ${r.id}`;
    await db`update ursa.invites set accepted_user_id = null where accepted_user_id = ${r.id}`;
    await db`delete from ursa.users where id = ${r.id}`;
  }
  await db`delete from ursa.email_codes where email = ${FRIEND_EMAIL}`;
  await db`delete from ursa.invites`;
}

beforeAll(async () => {
  await cleanupFriends();
  ownerApp = await openApp({
    waitForPath: "/menu",
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  });
  ownerPage = ownerApp.page;
  friendBrowser = await webkit.launch();
  friendCtx = await friendBrowser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  });
  friendPage = await friendCtx.newPage();
}, 60_000);

afterAll(async () => {
  await friendCtx?.close();
  await friendBrowser?.close();
  await ownerApp?.close();
  await cleanupFriends();
  await db.end();
});

const { friends } = copy.settings;

/** Fills the one field of a sign-in step and sends it; `next` waits for the step that follows. */
async function friendStep(
  label: string,
  value: string,
  button: string,
  next: () => Promise<unknown>,
): Promise<void> {
  const field = friendPage.getByLabel(label, { exact: true });
  await hydrated(field);
  await field.fill(value);
  await friendPage.getByRole("button", { name: button, exact: true }).tap();
  await next().catch(async (error: unknown) => {
    const kept = await field.inputValue({ timeout: 1000 }).catch(() => "no field");
    throw new Error(`"${button}" led to ${friendPage.url()}, "${label}": ${kept}`, {
      cause: error,
    });
  });
}
const codeStep = () => friendPage.getByLabel(copy.login.codeLabel, { exact: true }).waitFor();

test("owner creates invite; friend joins with email code into isolated space, returns via email login, gets revoked & deleted", async () => {
  // 1. Owner opens Menu -> Settings -> Friends and creates a personal invite link
  await ownerPage.goto(E2E_URL + "/menu?settings=1");
  await ownerPage.waitForLoadState("networkidle");
  const settingsSheet = ownerPage.locator('[data-slot="sheet"]');
  await settingsSheet.waitFor();
  await sheetSettled(settingsSheet);
  await settingsSheet.getByRole("button", { name: copy.settings.friendsRow }).tap();
  await ownerPage.waitForURL(E2E_URL + "/friends");
  await ownerPage.getByRole("heading", { level: 1, name: friends.title }).waitFor();
  expect(await ownerPage.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    390,
  );

  await ownerPage.getByRole("button", { name: friends.createButton, exact: true }).tap();
  const invSheet = ownerPage.locator('[data-slot="friend-sheet"]');
  await invSheet.waitFor();
  await sheetSettled(invSheet);
  await invSheet.getByLabel(friends.nameField, { exact: true }).fill(FRIEND_NAME);
  await invSheet.getByRole("button", { name: friends.createSubmit, exact: true }).tap();
  await ownerPage.getByRole("heading", { name: friends.linkReady }).waitFor();

  const inviteUrl = (await ownerPage.getByTestId("invite-url").textContent())?.trim() ?? "";
  expect(inviteUrl).toContain("/invite/");
  const invitePath = new URL(inviteUrl).pathname;
  await ownerPage.getByRole("button", { name: copy.common.done, exact: true }).tap();
  await ownerPage.locator('[data-slot="sheet"]').waitFor({ state: "detached" });

  // 2. Friend opens the invite link in a completely separate browser context
  await friendPage.goto(E2E_URL + invitePath);
  await friendPage.waitForLoadState("networkidle");
  await friendPage.getByText(friends.welcome(FRIEND_NAME)).waitFor();
  expect(await friendPage.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    390,
  );

  await friendStep(copy.login.emailLabel, FRIEND_EMAIL, copy.login.sendCode, codeStep);

  const inviteCode = latestCodeFor(FRIEND_EMAIL);
  await friendStep(copy.login.codeLabel, inviteCode, copy.login.verifyEnter, () =>
    friendPage.waitForURL(E2E_URL + "/"),
  );
  await friendPage.waitForLoadState("networkidle");

  // 3. Friend's space is isolated: owner's seeded task is NOT visible
  expect(await friendPage.getByText(copy.seed.tasks.waterSeedlings).count()).toBe(0);

  // Friend adds a shopping item; owner cannot see it
  await friendPage.goto(E2E_URL + "/shopping");
  await friendPage.waitForLoadState("networkidle");
  await friendPage.getByLabel(copy.shopping.quickInput, { exact: true }).fill(FRIEND_ITEM);
  await friendPage.getByRole("button", { name: copy.shopping.quickSubmit, exact: true }).tap();
  await friendPage
    .locator('[data-slot="shop-row-body"]')
    .filter({ hasText: FRIEND_ITEM })
    .waitFor();

  await ownerPage.goto(E2E_URL + "/shopping");
  await ownerPage.waitForLoadState("networkidle");
  expect(await ownerPage.getByText(FRIEND_ITEM).count()).toBe(0);

  // 4. Friend's Settings shows email and Data, hides Agents & Friends, and /friends redirects away
  await friendPage.goto(E2E_URL + "/menu?settings=1");
  await friendPage.waitForLoadState("networkidle");
  const friendSettings = friendPage.locator('[data-slot="sheet"]');
  await friendSettings.waitFor();
  await sheetSettled(friendSettings);
  await friendSettings.getByText(copy.settings.signedInAs(FRIEND_EMAIL)).waitFor();
  expect(await friendSettings.getByRole("button", { name: copy.settings.data }).count()).toBe(1);
  expect(await friendSettings.getByRole("button", { name: copy.settings.agentsRow }).count()).toBe(
    0,
  );
  expect(await friendSettings.getByRole("button", { name: copy.settings.friendsRow }).count()).toBe(
    0,
  );

  // Direct access to owner-only screens redirects friend to Today
  await friendPage.goto(E2E_URL + "/friends");
  await friendPage.waitForURL(E2E_URL + "/");
  await friendPage.goto(E2E_URL + "/agents");
  await friendPage.waitForURL(E2E_URL + "/");

  // Reusing the claimed invite link reports already used
  await friendPage.goto(E2E_URL + invitePath);
  await friendPage.getByText(friends.alreadyUsed).waitFor();

  // 5. Friend signs out and returns via /login -> Sign in with email
  await friendPage.goto(E2E_URL + "/menu?settings=1");
  await friendPage.waitForLoadState("networkidle");
  await friendSettings.waitFor();
  await sheetSettled(friendSettings);
  await friendSettings.getByRole("button", { name: copy.settings.signOut, exact: true }).tap();
  await friendPage.waitForURL(E2E_URL + "/login");

  // A tap on a page that is still loading may be answered with a reload instead of the link (#815)
  const emailSwitch = friendPage.getByRole("link", { name: copy.login.emailSwitch, exact: true });
  await hydrated(emailSwitch);
  await emailSwitch.tap();
  await friendStep(copy.login.emailLabel, FRIEND_EMAIL, copy.login.sendCode, codeStep);

  const loginCode = latestCodeFor(FRIEND_EMAIL);
  await friendStep(copy.login.codeLabel, loginCode, copy.login.submit, () =>
    friendPage.waitForURL(E2E_URL + "/"),
  );

  await friendPage.goto(E2E_URL + "/shopping");
  await friendPage.waitForLoadState("networkidle");
  await friendPage
    .locator('[data-slot="shop-row-body"]')
    .filter({ hasText: FRIEND_ITEM })
    .waitFor();

  // 6. Owner revokes access -> friend is immediately signed out on next request
  await ownerPage.goto(E2E_URL + "/friends");
  await ownerPage.waitForLoadState("networkidle");
  await ownerPage.getByRole("button", { name: friends.friendRow(FRIEND_NAME) }).tap();
  const detailSheet = ownerPage.locator('[data-slot="agent-detail"]');
  await detailSheet.waitFor();
  await sheetSettled(detailSheet);
  await detailSheet.getByRole("button", { name: friends.revokeAccess, exact: true }).tap();
  await detailSheet.getByRole("button", { name: friends.confirmRevoke }).tap();
  await ownerPage.locator('[data-slot="sheet"]').waitFor({ state: "detached" });

  await friendPage.goto(E2E_URL + "/");
  await friendPage.waitForURL(/\/login/);

  // 7. Owner restores then permanently deletes the friend account & all their data
  await ownerPage.getByRole("button", { name: friends.friendRow(FRIEND_NAME) }).tap();
  await detailSheet.waitFor();
  await sheetSettled(detailSheet);
  await detailSheet.getByRole("button", { name: friends.restoreAccess, exact: true }).tap();
  await ownerPage.locator('[data-slot="sheet"]').waitFor({ state: "detached" });

  await ownerPage.getByRole("button", { name: friends.friendRow(FRIEND_NAME) }).tap();
  await detailSheet.waitFor();
  await sheetSettled(detailSheet);
  await detailSheet.getByRole("button", { name: friends.deleteAccount, exact: true }).tap();
  await detailSheet.getByRole("button", { name: friends.confirmDelete }).tap();
  await ownerPage.locator('[data-slot="sheet"]').waitFor({ state: "detached" });
  await ownerPage.getByText(friends.deletedToast(FRIEND_NAME)).waitFor();
  await ownerPage.getByText(friends.empty).waitFor();

  // Owner's seeded data stays untouched
  await ownerPage.goto(E2E_URL + "/");
  await ownerPage.getByText(copy.seed.tasks.waterSeedlings).waitFor();
  expect(ownerApp.errors).toEqual([]);
}, 90_000);
