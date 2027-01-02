// Projects (#565, #567): years, summary, quiet Wave 1 list, starred In focus, folded shelves.
// WebKit, iPhone 390×844. Data from db:seed (fictitious).
import { afterAll, beforeAll, expect, test } from "bun:test";
import { type Browser, type Page, webkit } from "playwright";
import postgres from "postgres";
import { plateOf } from "../src/lib/project-plate";
import { currentYear } from "../src/lib/projects";
import { copy } from "./support/copy";
import { tapHandle } from "./support/pulldown";
import { saved, signIn } from "./support/session";

const BASE = process.env.E2E_URL ?? "http://127.0.0.1:3000";

let browser: Browser;
let page: Page;

beforeAll(async () => {
  browser = await webkit.launch();
  page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
    reducedMotion: "no-preference",
  });

  await signIn(page);
  await page.goto(BASE + "/projects");
  await page.waitForLoadState("networkidle");
  await page.getByRole("heading", { level: 1, name: copy.projects.title, exact: true }).waitFor();
  await page.locator('[data-slot="years"] button[aria-pressed="true"]').waitFor();
}, 60_000);

afterAll(async () => {
  await browser?.close();
});

test("header has no view switcher, active project renders in 2-column cover gallery, shelves are folded", async () => {
  expect(await page.getByRole("heading", { level: 1 }).textContent()).toBe(copy.projects.title);
  expect(await page.locator('[data-slot="viewsw"]').count()).toBe(0);
  expect(await page.getByRole("button", { name: copy.projects.addButton }).count()).toBe(1);
  // In focus is hidden when nothing is starred
  expect(await page.locator('[data-slot="pfocus-sec"]').count()).toBe(0);

  const card = page
    .locator('[data-slot="pfocus-card"][data-project-card]')
    .filter({ hasText: copy.seed.projects.garden });
  await card.waitFor();
  expect(await card.locator('[data-slot="pfocus-ctx"]').textContent()).toContain("1 of 2");

  // Frozen shelf is folded with a count
  const frozen = page
    .locator('[data-slot="pshelf"]')
    .filter({ hasText: copy.projects.sections.frozen });
  await frozen.waitFor();
  expect(await frozen.getAttribute("aria-expanded")).toBe("false");

  // Nothing wider than the screen: the page must not pan sideways (#499)
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    ),
  ).toBe(0);
}, 30_000);

test("starring a project moves it to In focus and unstarring hides the section (#567, #583)", async () => {
  const card = page
    .locator('[data-slot="pfocus-card"][data-project-card]')
    .filter({ hasText: copy.seed.projects.garden });
  await card.click();
  await page.waitForURL(/\/projects\/seed-project-garden/);
  // The address changes before the list with its own star buttons leaves the screen
  await page.locator("[data-project-screen]").waitFor();
  await page.locator('[data-slot="pfocus-star"]').first().waitFor({ state: "detached" });

  await saved(page, "seed-project-garden", () =>
    page.getByRole("button", { name: copy.projects.screen.addToFocus, exact: true }).click(),
  );

  await page.goto(BASE + "/projects");
  await page.waitForLoadState("networkidle");
  const focusCard = page
    .locator('[data-slot="pfocus-sec"] [data-slot="pfocus-card"]')
    .filter({ hasText: copy.seed.projects.garden });
  await focusCard.waitFor();
  expect(await page.locator('[data-slot="pfocus-sec"] h2').textContent()).toBe("In focus");

  // Unstar it again so seed state stays clean for subsequent tests
  await focusCard.click();
  await page.waitForURL(/\/projects\/seed-project-garden/);
  // The address changes before the list with its own star buttons leaves the screen
  await page.locator("[data-project-screen]").waitFor();
  await page.locator('[data-slot="pfocus-star"]').first().waitFor({ state: "detached" });
  await saved(page, "seed-project-garden", () =>
    page.getByRole("button", { name: copy.projects.screen.removeFromFocus, exact: true }).click(),
  );

  await page.goto(BASE + "/projects");
  await page.waitForLoadState("networkidle");
  expect(await page.locator('[data-slot="pfocus-sec"]').count()).toBe(0);
  await page
    .locator('[data-slot="pactive-sec"] [data-slot="pfocus-card"][data-project-card]')
    .filter({ hasText: copy.seed.projects.garden })
    .waitFor();
}, 30_000);

test("years: neighbours around this year, a choice changes the list without moving it (#565)", async () => {
  const cy = currentYear();
  const years = page.locator('[data-slot="years"] button');
  const shown = (await years.allTextContents()).map(Number);
  expect(shown).toContain(cy - 1);
  expect(shown).toContain(cy + 1);
  const panelTop = () =>
    page.locator('[data-slot="panel"]').evaluate((el) => el.getBoundingClientRect().top);
  const before = await panelTop();
  await years.filter({ hasText: String(cy + 1) }).click();
  await page.getByText(copy.projects.emptyYear(cy + 1)).waitFor();
  expect(await panelTop()).toBe(before);
  await years.filter({ hasText: String(cy) }).click();
  await page
    .locator("[data-project-card]")
    .filter({ hasText: copy.seed.projects.garden })
    .waitFor();
}, 30_000);

test("summary: awaiting attention filters the list and lets it go", async () => {
  const id = "e2e-awaiting";
  const title = "Unplanned shelf";
  const db = postgres(process.env.DATABASE_URL ?? "", { max: 1, onnotice: () => {} });
  try {
    // A project without a next step waits for attention
    await db`insert into ursa.projects (id, title, year, "order") values (${id}, ${title}, ${currentYear()}, 99)`;
    await page.reload();
    await page.waitForLoadState("networkidle");
    const unplannedCard = page
      .locator('[data-slot="pfocus-card"][data-project-card]')
      .filter({ hasText: title });
    await unplannedCard.waitFor();

    await tapHandle(page, copy.projects.showSummary);
    const awaiting = page.locator('button[data-slot="pd-row"][data-k="awaiting"]');
    await awaiting.click();
    expect(await awaiting.getAttribute("aria-pressed")).toBe("true");
    const unplannedRow = page
      .locator('[data-slot="prow"][data-project-card]')
      .filter({ hasText: title });
    await unplannedRow.waitFor();
    expect(await unplannedRow.locator('[data-slot="prow-note"]').textContent()).toBe(
      "No next step",
    );
    await page.locator('[data-slot="pnotice"] button').click();
    expect(await awaiting.getAttribute("aria-pressed")).toBe("false");
    await unplannedRow.waitFor({ state: "detached" });
    // The open summary does not make the page pan sideways
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    ).toBe(0);
  } finally {
    await db`delete from ursa.projects where id = ${id}`;
    await db.end();
    await page.reload();
    await page.waitForLoadState("networkidle");
  }
}, 30_000);

test("add project opens New project sheet", async () => {
  await page.getByRole("button", { name: copy.projects.addButton }).click();
  await page
    .getByRole("heading", { level: 3, name: copy.projects.sheet.newTitle, exact: true })
    .waitFor();
  expect(await page.getByPlaceholder(copy.projects.sheet.titlePlaceholder).count()).toBe(1);
  expect(await page.getByRole("button", { name: copy.projects.sheet.create }).isDisabled()).toBe(
    true,
  );
  await page.locator('[data-slot="pf-coverbtn"]').click();
  const picker = page.locator('[data-slot="hf-look"]');
  await picker.locator('[data-slot="hf-all-icons"]').click();
  expect(await picker.locator('[data-slot="hf-icons"] button').count()).toBeGreaterThanOrEqual(264);
  const luggage = picker.getByRole("button", {
    name: copy.projects.sheet.luggageIcon,
    exact: true,
  });
  await luggage.click();
  expect(await luggage.getAttribute("aria-pressed")).toBe("true");
  await page.getByRole("button", { name: copy.common.cancel }).click();
  await page
    .getByRole("heading", { level: 3, name: copy.projects.sheet.newTitle, exact: true })
    .waitFor({
      state: "hidden",
    });
}, 30_000);

test("icon over photo adapts to cropped corner without circle, 2-line titles stretch rows, and new project picks an unused drawing (#874)", async () => {
  const year = currentYear();
  const photos = await page.evaluate(() => {
    const make = (draw: (g: CanvasRenderingContext2D) => void) => {
      const c = document.createElement("canvas");
      c.width = 160;
      c.height = 100;
      draw(c.getContext("2d")!);
      return c.toDataURL("image/png");
    };
    const white = make((g) => {
      g.fillStyle = "#ffffff";
      g.fillRect(0, 0, 160, 100);
    });
    const dark = make((g) => {
      g.fillStyle = "#121010";
      g.fillRect(0, 0, 160, 100);
    });
    const busy = make((g) => {
      for (let y = 0; y < 100; y += 8) {
        for (let x = 0; x < 160; x += 8) {
          g.fillStyle = (x / 8 + y / 8) % 2 === 0 ? "#ffffff" : "#0b0b0b";
          g.fillRect(x, y, 8, 8);
        }
      }
    });
    // Mixed photo: bright sky top half, very dark water bottom half -> cropped top-left corner is light
    const mixed = make((g) => {
      g.fillStyle = "#d8ecfa";
      g.fillRect(0, 0, 160, 42);
      g.fillStyle = "#0a1420";
      g.fillRect(0, 42, 160, 58);
    });
    return { white, dark, busy, mixed };
  });

  const ids = [
    "e2e-cover-white",
    "e2e-cover-dark",
    "e2e-cover-busy",
    "e2e-cover-mixed",
    "e2e-plate-1",
    "e2e-plate-2",
    "e2e-plate-3",
  ];
  const db = postgres(process.env.DATABASE_URL!, { max: 1, onnotice: () => {} });
  const freePlate = plateOf("seed-project-garden") === 4 ? 3 : 4;
  const takenPlates = [1, 2, 3, 4].filter((n) => n !== freePlate);
  const now = new Date();
  const sampleBox = async (clip: { x: number; y: number; width: number; height: number }) => {
    const shot = await page.screenshot({ clip, scale: "css" });
    return page.evaluate(async (data) => {
      const img = new Image();
      img.src = "data:image/png;base64," + data;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const g = c.getContext("2d")!;
      g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, img.width, img.height).data;
      let minLuma = 255;
      let maxLuma = 0;
      let maxWarm = -255;
      let maxRed = 0;
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i]!;
        const gr = d[i + 1]!;
        const b = d[i + 2]!;
        const l = 0.2126 * r + 0.7152 * gr + 0.0722 * b;
        if (l < minLuma) minLuma = l;
        if (l > maxLuma) maxLuma = l;
        if (r > maxRed) maxRed = r;
        if (r - b > maxWarm) maxWarm = r - b;
      }
      return { minLuma, maxLuma, maxRed, maxWarm };
    }, shot.toString("base64"));
  };

  try {
    const rows = [
      {
        id: ids[0]!,
        title: "White photo",
        icon: "camera",
        cover: photos.white,
        plate: null,
        order: -10,
      },
      {
        id: ids[1]!,
        title: "Long evening pottery course title that wraps onto two lines cleanly",
        icon: "coffee",
        cover: photos.dark,
        plate: null,
        order: -9,
      },
      {
        id: ids[2]!,
        title: "Busy spots",
        icon: "book",
        cover: photos.busy,
        plate: null,
        order: -8,
      },
      {
        id: ids[3]!,
        title: "Mixed lake",
        icon: "send",
        cover: photos.mixed,
        plate: null,
        order: -7,
      },
      {
        id: ids[4]!,
        title: "Plate one",
        icon: "leaf",
        cover: null,
        plate: takenPlates[0]!,
        order: 50,
      },
      {
        id: ids[5]!,
        title: "Plate two",
        icon: "star",
        cover: null,
        plate: takenPlates[1]!,
        order: 51,
      },
      {
        id: ids[6]!,
        title: "Plate three",
        icon: "sun",
        cover: null,
        plate: takenPlates[2]!,
        order: 52,
      },
    ];
    for (const r of rows) {
      await db`
        insert into ursa.projects
          (id, title, icon, cover, plate, year, years, "order", created_at, updated_at)
        values
          (${r.id}, ${r.title}, ${r.icon}, ${r.cover}, ${r.plate}, ${year}, ${[year]}, ${r.order}, ${now}, ${now})
      `;
    }
    await page.reload();
    await page.waitForLoadState("networkidle");

    // Wait for cropped-corner tone detection to settle on all four photo cards
    const cardOf = (id: string) => page.locator(`[data-slot="pfocus-card"][data-id="${id}"]`);
    const mediaOf = (id: string) => cardOf(id).locator('[data-slot="pfocus-media"]');
    await page.waitForFunction(
      ([w, d, b, m]) =>
        document
          .querySelector(`[data-slot="pfocus-card"][data-id="${w}"] [data-slot="pfocus-media"]`)
          ?.getAttribute("data-photo-icon") === "light" &&
        document
          .querySelector(`[data-slot="pfocus-card"][data-id="${d}"] [data-slot="pfocus-media"]`)
          ?.getAttribute("data-photo-icon") === "dark" &&
        document
          .querySelector(`[data-slot="pfocus-card"][data-id="${b}"] [data-slot="pfocus-media"]`)
          ?.hasAttribute("data-photo-busy") &&
        document
          .querySelector(`[data-slot="pfocus-card"][data-id="${m}"] [data-slot="pfocus-media"]`)
          ?.getAttribute("data-photo-icon") === "light",
      [ids[0]!, ids[1]!, ids[2]!, ids[3]!],
    );

    // 2-line title wrapping and equal card heights in the first row (White photo beside Long title)
    const whiteBox = (await cardOf(ids[0]!).boundingBox())!;
    const darkBox = (await cardOf(ids[1]!).boundingBox())!;
    expect(Math.abs(whiteBox.height - darkBox.height)).toBeLessThanOrEqual(1.5);
    const longTitleBox = (await cardOf(ids[1]!)
      .locator('[data-slot="pfocus-title"]')
      .boundingBox())!;
    const shortTitleBox = (await cardOf(ids[0]!)
      .locator('[data-slot="pfocus-title"]')
      .boundingBox())!;
    expect(longTitleBox.height).toBeGreaterThan(shortTitleBox.height + 8);
    expect(longTitleBox.height).toBeLessThanOrEqual(shortTitleBox.height * 2.2);

    // Rendered pixels in Frosted Light: dark icon on white photo (without dark corner scrim) and bright icon on dark photo
    const whiteIconBox = (await mediaOf(ids[0]!).locator("svg").boundingBox())!;
    const whitePixels = await sampleBox(whiteIconBox);
    expect(whitePixels.minLuma).toBeLessThan(130);
    // Spot to the right of the icon remains pure white (no corner darkening)
    const whiteBg = await sampleBox({
      x: whiteIconBox.x + whiteIconBox.width + 12,
      y: whiteIconBox.y + 4,
      width: 12,
      height: 12,
    });
    expect(whiteBg.minLuma).toBeGreaterThan(240);

    const darkIconBox = (await mediaOf(ids[1]!).locator("svg").boundingBox())!;
    const darkFrosted = await sampleBox(darkIconBox);
    expect(darkFrosted.maxLuma).toBeGreaterThan(190);

    // Switch to Celestial Atlas: dark photo icon uses warm brass (--plate-ink)
    await page.evaluate(() => document.documentElement.setAttribute("data-skin", "atlas"));
    await page.waitForTimeout(100);
    const darkAtlas = await sampleBox(darkIconBox);
    expect(darkAtlas.maxRed).toBeGreaterThan(175);
    expect(darkAtlas.maxWarm).toBeGreaterThan(35);
    await page.evaluate(() => document.documentElement.setAttribute("data-skin", "frosted"));

    // New project picks the sole unused drawing in this year
    await page.getByRole("button", { name: copy.projects.addButton }).tap();
    const sheet = page.locator('[data-slot="sheet"][data-state="open"]');
    await sheet.waitFor();
    const freeTile = sheet
      .getByRole("group", { name: copy.projects.sheet.coverGroup })
      .getByRole("button", { name: copy.projects.sheet.builtInCover(freePlate) });
    expect(await freeTile.getAttribute("aria-pressed")).toBe("true");
    await sheet.getByRole("button", { name: copy.common.cancel }).tap();
    await sheet.waitFor({ state: "hidden" });

    // Project screen cover also renders the icon over a photo with adaptive tone
    await cardOf(ids[0]!).tap();
    await page.locator('[data-slot="pj-cover"][data-photo-icon="light"] > svg').waitFor();
    await page.waitForTimeout(200);
    const headIconBox = (await page.locator('[data-slot="pj-cover"] > svg').boundingBox())!;
    const headPixels = await sampleBox(headIconBox);
    expect(headPixels.minLuma).toBeLessThan(130);
    await page.getByRole("button", { name: copy.projects.back }).tap();
  } finally {
    await db`delete from ursa.projects where id = any(${ids})`;
    await db.end();
    await page.reload();
    await page.waitForLoadState("networkidle");
  }
}, 45_000);
