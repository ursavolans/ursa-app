// Projects visual layer of the Wave 1 themes (#540): sky artwork on Projects and the goals
// gauge in the pull-down, the Halo in Frosted Light and the Sextant in Celestial Atlas.
// WebKit, iPhone 390 width.
import { afterAll, beforeAll, expect, test } from "bun:test";
import { type Page } from "playwright";
import { copy } from "./support/copy";
import { tapHandle, waitPanel } from "./support/pulldown";
import { type AppSession, E2E_URL, openApp, pickTheme } from "./support/session";

let session: AppSession;
let page: Page;

beforeAll(async () => {
  session = await openApp();
  page = session.page;
  await page.goto(E2E_URL + "/projects");
  await page.getByRole("heading", { name: copy.projects.title }).first().waitFor();
  await page.waitForLoadState("networkidle");
}, 60_000);

afterAll(async () => {
  // The theme is stored in the database: restore Frosted Light for the test files that follow
  try {
    await pickTheme(page, copy.settings.themeFrosted);
  } finally {
    await session?.close();
  }
});

/** Which artwork layers and gauge instruments are displayed in the current theme. */
async function shown(selector: string, key: string) {
  return page.evaluate(
    ([sel, k]) =>
      [...document.querySelectorAll<HTMLElement | SVGElement>(sel)]
        .filter((el) => getComputedStyle(el).display !== "none")
        .map((el) => el.dataset[k]),
    [selector, key] as const,
  );
}

test("Frosted Light shows the treeline on Projects", async () => {
  expect(await shown('[data-slot="sky-art"][data-screen="projects"] > [data-art]', "art")).toEqual([
    "treeline",
  ]);
  // The lake picture hangs on the same waterline as the shore (#558)
  const at = await page.evaluate(() => {
    const land = document.querySelector<HTMLElement>('[data-slot="landscape"]')!;
    const cs = getComputedStyle(land);
    const unit = land.getBoundingClientRect().width / 390;
    const shore = document.querySelector('[data-art="treeline"]')!.getBoundingClientRect();
    return {
      image: cs.backgroundImage,
      gap: shore.bottom - parseFloat(cs.backgroundPositionY) - 288 * unit,
    };
  });
  expect(at.image).toContain("frosted-lake-projects.webp");
  expect(Math.abs(at.gap)).toBeLessThan(1);
});

test("the summary shows totals beside the Halo, without tiles (#565)", async () => {
  await tapHandle(page, copy.projects.showSummary);
  await waitPanel(page, true);
  const gauge = page.locator('[data-slot="goals-gauge"]');
  await gauge.waitFor();
  expect(await gauge.getAttribute("aria-label")).toMatch(/on projects$|^No time/);
  expect(await page.locator('[data-slot="pd-totals"] b').count()).toBe(2);
  expect(await shown('[data-slot="goals-gauge"] > svg', "gauge")).toEqual(["halo"]);
  expect(await page.locator('[data-slot="projects-dash"] [data-slot="sum-tile"]').count()).toBe(0);
});

test("Celestial Atlas shows the swift and the Sextant instead", async () => {
  await tapHandle(page, copy.projects.hideSummary);
  await pickTheme(page, copy.settings.themeAtlas);
  await page.goto(E2E_URL + "/projects");
  await page.getByRole("heading", { name: copy.projects.title }).first().waitFor();
  await page.waitForLoadState("networkidle");
  expect(await shown('[data-slot="sky-art"][data-screen="projects"] > [data-art]', "art")).toEqual([
    "chart",
  ]);
  expect(
    await page.locator('[data-slot="sky-art"][data-screen="projects"] [data-art="swift"]').count(),
  ).toBe(1);
  // The Swift stays quiet beside the title and steps back further behind the summary (#811)
  const swift = () =>
    page.locator('[data-art="swift"]').evaluate((el) => Number(getComputedStyle(el).opacity));
  expect(await swift()).toBeCloseTo(0.72, 2);
  await tapHandle(page, copy.projects.showSummary);
  await waitPanel(page, true);
  expect(await swift()).toBeCloseTo(0.3, 2);
  await page.locator('[data-slot="goals-gauge"]').waitFor();
  expect(await shown('[data-slot="goals-gauge"] > svg', "gauge")).toEqual(["sextant"]);
  // Deadline and attention are ruled ledger rows with small-caps labels (#551)
  const row = page.locator('[data-slot="pd-row"][data-k="deadline"]');
  expect(await row.locator("h3").evaluate((el) => getComputedStyle(el).textTransform)).toBe(
    "uppercase",
  );
  // Atlas 2027 (#789): flat precision sextant without bevels or drop-shadow
  const sextant = await page.evaluate(() => {
    const svg = document.querySelector('[data-gauge="sextant"]')!;
    const outer = svg.querySelector('[data-g="outer"]')!;
    const knob = svg.querySelector('[data-g="knob"]');
    const axis = svg.querySelector('[data-g="axis"]');
    return {
      filter: getComputedStyle(svg).filter,
      outerWidth: getComputedStyle(outer).strokeWidth,
      knobR: knob?.getAttribute("r") ?? null,
      axisR: axis?.getAttribute("r") ?? null,
      hasBevels:
        !!svg.querySelector('[data-g="arc-hi"]') || !!svg.querySelector('[data-g="arc-lo"]'),
    };
  });
  expect(sextant.filter).toBe("none");
  expect(sextant.outerWidth).toBe("1px");
  if (sextant.knobR) {
    expect(sextant.knobR).toBe("3.5");
    expect(sextant.axisR).toBe("2.5");
  }
  expect(sextant.hasBevels).toBe(false);
});
