// Menu (#332, #661): tiles of what works and a list of what is planned, directly on the sky;
// hidden items close up, and with everything hidden one card leads to Settings.
import { afterAll, beforeAll, expect, test } from "bun:test";
import { chromium, type Page } from "playwright";
import { redChannel } from "./support/pixels";
import { copy } from "./support/copy";
import { type AppSession, E2E_URL, openApp, signIn } from "./support/session";

const HIDDEN_KEY = "ursa.menu-hidden";
const SOON = ["events", "shopping", "subscriptions", "medicine", "pets", "breathing"];
const ALL = ["habits", "inbox", "ideas", "notes", ...SOON];

let session: AppSession;
let page: Page;

beforeAll(async () => {
  session = await openApp();
  page = session.page;
}, 60_000);

afterAll(async () => {
  await page?.evaluate((key) => localStorage.removeItem(key), HIDDEN_KEY);
  await session?.close();
});

async function openMenu(hidden: string[] = []) {
  await page.evaluate(({ key, value }) => localStorage.setItem(key, value), {
    key: HIDDEN_KEY,
    value: JSON.stringify(hidden),
  });
  await page.goto(E2E_URL + "/menu");
  await page.waitForLoadState("networkidle");
  await page.getByRole("heading", { level: 1, name: copy.menu.title }).waitFor();
}

const tiles = () => page.locator('[data-slot="menu-grid"] > [data-menu-tile]');

test("Menu has no panel: four tiles, the planned list, and navigation to habits", async () => {
  const nav = page.getByRole("navigation", { name: copy.nav.label });
  await nav.getByRole("link", { name: copy.nav.menu }).click();
  await page.waitForURL(E2E_URL + "/menu");
  await page.getByRole("heading", { level: 1, name: copy.menu.title }).waitFor();
  await page.waitForLoadState("networkidle");
  await openMenu();

  expect(await page.locator('[data-slot="panel"]').count()).toBe(0);
  expect(await tiles().count()).toBe(4);
  expect(await page.locator("[data-menu-tile][data-soon]").count()).toBe(SOON.length);
  expect(await page.getByText(copy.menu.soonPattern).isVisible()).toBe(true);
  expect(await page.locator('[data-slot="menu-group-label"]').allTextContents()).toEqual([
    copy.menu.groups.mindTime,
    copy.menu.groups.moneyStuff,
    copy.menu.groups.careCalm,
  ]);
  const gear = page.locator('[data-slot="sky"] button[data-slot="round"]');
  expect(await gear.getAttribute("aria-label")).toBe(copy.settings.openButton);
  const box = (await tiles().first().boundingBox())!;
  expect([box.y, box.width, box.height]).toEqual([88, 170, 96]);

  await page.getByRole("link", { name: copy.menu.habits }).click();
  await page.waitForURL(E2E_URL + "/habits");
  await page.getByRole("heading", { level: 1, name: copy.habits.allTitle }).waitFor();
  expect(await nav.getByRole("link", { name: copy.nav.menu }).getAttribute("aria-current")).toBe(
    "page",
  );
  await page.getByRole("button", { name: copy.common.back, exact: true }).click();
  await page.waitForURL(E2E_URL + "/menu");
}, 45_000);

test("Inbox opens a sheet; planned items are not buttons", async () => {
  await openMenu();
  await page.getByRole("button", { name: copy.menu.inbox }).click();
  await page.getByRole("dialog", { name: copy.inbox.title }).waitFor();
  await page.getByRole("button", { name: copy.common.close }).click();
  await page.getByRole("dialog", { name: copy.inbox.title }).waitFor({ state: "detached" });

  expect(await page.locator("[data-soon]:is(a, button, [tabindex])").count()).toBe(0);
  await page.locator('[data-menu-tile="events"]').click();
  expect(page.url()).toEndWith("/menu");
}, 45_000);

test("hidden items close up; with all hidden one card opens Settings", async () => {
  await openMenu(["inbox", ...SOON]);
  expect(await tiles().count()).toBe(3);
  expect(await page.getByText(copy.menu.soonPattern).count()).toBe(0);
  expect(await page.locator('[data-slot="menu-group-label"]').count()).toBe(0);

  await openMenu(ALL);
  expect(await page.locator("[data-menu-tile]").count()).toBe(0);
  await page.getByText(copy.menu.allHidden).waitFor();
  await page.getByRole("button", { name: copy.menu.openSettings }).click();
  await page.getByRole("dialog", { name: copy.settings.title }).waitFor();
}, 45_000);

test("tiles blur the lake; the list fades only where there is something to scroll to (#678)", async () => {
  const look = () =>
    page.evaluate(() => {
      const list = document.querySelector<HTMLElement>('[data-slot="menu-sections"]')!;
      const css = (el: Element, pseudo?: string) =>
        getComputedStyle(el, pseudo) as CSSStyleDeclaration & {
          webkitMaskImage: string;
        };
      const tile = css(document.querySelector('[data-slot="menu-grid"] > *')!);
      const fade = list.hasAttribute("data-grid-visible") ? tile : css(list);
      const mask = fade.maskImage || fade.webkitMaskImage;
      return {
        blur: tile.backdropFilter,
        top: mask !== "none",
        bottom: css(list.parentElement!, "::after").opacity === "1",
      };
    });
  await openMenu(SOON);
  await page.waitForTimeout(300);
  expect(await look()).toEqual({ blur: "blur(17px) saturate(1.19)", top: false, bottom: false });

  await page.setViewportSize({ width: 390, height: 568 });
  await openMenu();
  await page.waitForTimeout(300);
  expect(await look()).toEqual({ blur: "blur(17px) saturate(1.19)", top: false, bottom: true });
  await page
    .locator('[data-slot="menu-sections"]')
    .evaluate((el) => el.scrollTo(0, el.scrollHeight));
  await page.waitForTimeout(300);
  expect(await look()).toEqual({ blur: "blur(17px) saturate(1.19)", top: true, bottom: false });
  await page.setViewportSize({ width: 390, height: 844 });
}, 45_000);

// Feed the scene, never the material. Reverse both boundaries without moving the tiles:
// a static substitute can blur its own image but cannot follow this change (#739).
async function probeGlass(target: Page, scroll: number, override = "") {
  const list = target.locator('[data-slot="menu-sections"]');
  await list.evaluate((el, y) => el.scrollTo(0, y), scroll);
  await target.waitForFunction(
    (scrolled) =>
      document.querySelector('[data-slot="menu-sections"]')?.hasAttribute("data-scrolled") ===
      scrolled,
    scroll > 0,
  );
  const grid = target.locator('[data-slot="menu-grid"] > [data-menu-tile]');
  const boxes = await grid.evaluateAll((els) =>
    els.map((el) => {
      const rect = el.getBoundingClientRect();
      return { x: Math.round(rect.left + rect.width / 2), y: Math.round(rect.top) + 18 };
    }),
  );
  expect(boxes).toHaveLength(4);
  const clip = { x: 0, y: boxes[0]!.y, width: 390, height: boxes[3]!.y - boxes[0]!.y + 1 };
  const folder = process.env.MENU_GLASS_SHOTS;
  const engine = target.context().browser()!.browserType().name();
  const shot = folder && !override ? `${folder}/${engine}-${scroll}` : undefined;
  if (shot) await target.screenshot({ path: `${shot}-menu.png` });
  const read = async (a: string, b: string) => {
    const style = await target.addStyleTag({
      content: `
      [data-slot="landscape"][data-screen="menu"] {
        background: linear-gradient(to right, ${a} ${boxes[0]!.x}px, ${b} ${boxes[0]!.x}px ${boxes[1]!.x}px, ${a} ${boxes[1]!.x}px) !important;
      }
      ${override}
    `,
    });
    try {
      if (shot) await target.screenshot({ path: `${shot}-${a}.png` });
      return await redChannel(target, clip);
    } finally {
      await style.evaluate((el) => el.parentNode?.removeChild(el));
    }
  };
  const first = await read("black", "white");
  const second = await read("white", "black");
  const delta = (i: number) => first[i]! - second[i]!;
  // The gap sees the input directly. Each tile must transmit it with opposite signs
  // on the two sides. A blurred edge changes much less near its centre.
  expect(Math.abs(delta(195))).toBeGreaterThan(150);
  return boxes.map(({ x, y }, index) => {
    const i = (y - clip.y) * clip.width + x;
    const direction = index % 2 ? -1 : 1;
    return {
      transmits: direction * delta(i - 42) < -50 && direction * delta(i + 42) > 50,
      soft: Math.abs(delta(i + 3) - delta(i - 4)) < 90,
    };
  });
}

test("all four tiles transmit the changing scene at rest and on scroll in WebKit (#739)", async () => {
  await page.setViewportSize({ width: 390, height: 568 });
  try {
    await openMenu();
    for (const scroll of [0, 20]) {
      const tiles = await probeGlass(page, scroll);
      expect(tiles.map((t) => t.transmits)).toEqual([true, true, true, true]);
    }
  } finally {
    await page.setViewportSize({ width: 390, height: 844 });
  }
}, 45_000);

// Headless macOS WebKit can capture even an isolated native backdrop blur as sharp.
// Require the full optical check in Chromium in addition to WebKit transmission.
test("Menu glass both transmits and softens the scene in Chromium (#739)", async () => {
  const browser = await chromium.launch();
  try {
    const target = await browser.newPage({
      viewport: { width: 390, height: 568 },
      reducedMotion: "reduce",
    });
    await signIn(target);
    await target.goto(E2E_URL + "/menu");
    await target.waitForLoadState("networkidle");
    for (const scroll of [0, 20]) {
      expect(await probeGlass(target, scroll)).toEqual(
        Array(4).fill({ transmits: true, soft: true }),
      );
    }
    const blocked = await probeGlass(target, 20, "[data-menu-tile]{background:black!important}");
    expect(blocked.every((t) => !t.transmits)).toBe(true);
    const sharp = await probeGlass(target, 20, "[data-menu-tile]{backdrop-filter:none!important}");
    expect(sharp).toEqual(Array(4).fill({ transmits: true, soft: false }));
  } finally {
    await browser.close();
  }
}, 45_000);
