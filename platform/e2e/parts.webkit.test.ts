// Shared parts on /design against docs/design-reference.md: sizes, colors and edges in both themes.
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { type Locator, type Page } from "playwright";
import { copy } from "./support/copy";
import { type AppSession, E2E_URL, openApp } from "./support/session";

let session: AppSession;
let page: Page;

beforeAll(async () => {
  session = await openApp();
  page = session.page;
}, 60_000);

afterAll(async () => {
  await session?.close();
});

type Look = {
  w: number;
  h: number;
  x: number;
  right: number;
  bottom: number;
  radius: string;
  size: string;
  weight: string;
  color: string;
  bg: string;
  image: string;
  shadow: string;
  border: string;
  opacity: string;
  font: string;
  blur: string;
};

/** Box and computed look of a part; the page is 390 px wide. */
const look = (target: Locator, pseudo?: string): Promise<Look> =>
  target.first().evaluate((el, pseudoName) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el, pseudoName || undefined);
    const n = (v: number) => Math.round(v * 10) / 10;
    return {
      w: n(r.width),
      h: n(r.height),
      x: n(r.x),
      right: n(r.right),
      bottom: n(r.bottom),
      radius: s.borderTopLeftRadius,
      size: s.fontSize,
      weight: s.fontWeight,
      color: s.color,
      bg: s.backgroundColor,
      image: s.backgroundImage,
      shadow: s.boxShadow,
      border: s.borderTopColor,
      opacity: s.opacity,
      font: s.fontFamily,
      blur:
        s.backdropFilter || (s as unknown as { webkitBackdropFilter: string }).webkitBackdropFilter,
    };
  }, pseudo ?? "");

const slot = (name: string) => page.locator(`[data-slot="${name}"]`);
const button = (name: string) => page.getByRole("button", { name, exact: true });
const sheet = () => page.locator('[data-slot="sheet"][data-state="open"]');
const NONE = "rgba(0, 0, 0, 0)";

/** Waits until nothing under the locator is moving. */
const settled = (target: Locator) =>
  target
    .first()
    .evaluate((el) =>
      Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished.catch(() => null))),
    );

const THEMES = {
  frosted: {
    ctl: "14px",
    thumb: "12px",
    card: "18px",
    sheet: "26px",
    menu: "17px",
    segH: 38,
    chipH: 31.5,
    noticeH: 62,
    goal: "rgb(156, 238, 226)",
    accent: "rgb(226, 242, 255)",
    danger: "rgb(255, 208, 171)",
    dangerFill: "rgba(255, 208, 171, 0.12)",
    dangerEdge: "rgba(255, 208, 171, 0.34)",
    primaryInk: "rgb(255, 255, 255)",
    primaryFill: /^none$/,
    ghost: "rgba(238, 248, 255, 0.12)",
    ghostEdge: NONE,
    ghostInk: "rgb(230, 244, 255)",
    field: "rgba(28, 44, 68, 0.42)",
    fieldEdge: NONE,
    track: "rgba(238, 248, 255, 0.1)",
    trackEdge: NONE,
    thumbFill: "rgba(242, 250, 255, 0.22)",
    segInk: "rgb(255, 255, 255)",
    chipOnFill: "rgba(242, 250, 255, 0.22)",
    chipOnInk: "rgb(255, 255, 255)",
    primaryBg: "rgba(214, 234, 252, 0.07)",
    switchOn: "rgb(156, 238, 226)",
    knobOnBg: "rgb(29, 53, 76)",
    knobOnImage: /^none$/,
    switchOff: "rgba(232, 246, 255, 0.18)",
    sheetFill: /rgba\(52, 79, 111, 0\.84\)/,
    sheetGrain: "grain.png",
    sheetBlur: "blur(36px) saturate(1.2)",
    sheetEdge: NONE,
    menuFill: "rgba(56, 80, 114, 0.97)",
    menuEdge: NONE,
    toast: "rgba(46, 68, 98, 0.94)",
    toastEdge: "rgba(240, 249, 255, 0.28)",
    titleWeight: "300",
    titleFont: /^"?Manrope/,
  },
  atlas: {
    ctl: "10px",
    thumb: "8px",
    card: "10px",
    sheet: "16px",
    menu: "10px",
    segH: 40,
    chipH: 33.5,
    noticeH: 64,
    goal: "rgb(232, 198, 141)",
    accent: "rgb(232, 198, 141)",
    danger: "rgb(230, 155, 122)",
    dangerFill: "rgba(230, 155, 122, 0.1)",
    dangerEdge: "rgba(230, 155, 122, 0.3)",
    primaryInk: "rgb(17, 30, 47)",
    primaryFill: /^none$/,
    primaryBg: "rgb(232, 198, 141)",
    ghost: "rgb(24, 41, 61)",
    ghostEdge: "rgba(218, 229, 240, 0.14)",
    ghostInk: "rgb(245, 237, 224)",
    field: "rgb(13, 25, 39)",
    fieldEdge: "rgba(218, 229, 240, 0.14)",
    track: "rgb(13, 25, 39)",
    trackEdge: "rgba(218, 229, 240, 0.12)",
    thumbFill: "rgb(33, 53, 76)",
    segInk: "rgb(245, 237, 224)",
    chipOnFill: "rgb(33, 53, 76)",
    chipOnInk: "rgb(245, 237, 224)",
    switchOn: "rgb(142, 199, 184)",
    knobOnBg: "rgb(16, 29, 46)",
    knobOnImage: /^none$/,
    switchOff: "rgb(30, 49, 71)",
    sheetFill: /rgb\(26, 44, 64\)/,
    sheetGrain: null,
    sheetBlur: "none",
    sheetEdge: NONE,
    menuFill: "rgb(24, 41, 61)",
    menuEdge: "rgba(218, 229, 240, 0.16)",
    toast: "rgb(27, 45, 66)",
    toastEdge: "rgba(218, 229, 240, 0.16)",
    titleWeight: "400",
    titleFont: /^"?Literata Variable/,
  },
} as const;

for (const skin of ["frosted", "atlas"] as const) {
  const t = THEMES[skin];

  describe(`parts in ${skin}`, () => {
    // The theme is set on the open page only, so the shared test database keeps its own
    beforeAll(async () => {
      await page.goto(E2E_URL + "/design");
      await page.waitForLoadState("networkidle");
      await page.evaluate((s) => (document.documentElement.dataset.skin = s), skin);
      await page.waitForTimeout(300);
    }, 60_000);

    test("buttons", async () => {
      const primary = await look(button(copy.design.primary));
      expect(primary).toMatchObject({
        h: 44,
        radius: t.ctl,
        size: "14.5px",
        weight: "500",
        color: t.primaryInk,
      });
      expect(primary.image).toMatch(t.primaryFill);
      expect(primary.bg).toBe(t.primaryBg);
      // Frosted Light: a line of light along the whole edge (#823)
      const edge = await button(copy.design.primary).evaluate(
        (el) => getComputedStyle(el).boxShadow,
      );
      expect(edge.includes("rgba(236, 247, 255, 0.88) 0px 0px 0px 1.5px inset")).toBe(
        skin === "frosted",
      );
      expect(await look(button(copy.design.ghost))).toMatchObject({
        h: 44,
        radius: t.ctl,
        color: t.ghostInk,
        bg: t.ghost,
        border: t.ghostEdge,
      });
      expect(await look(button(copy.design.danger))).toMatchObject({
        color: t.danger,
        bg: t.dangerFill,
        border: t.dangerEdge,
      });
      expect(await look(button(copy.design.disabled))).toMatchObject({ opacity: "0.34" });
    });

    test("field, its label and an error", async () => {
      const box = page.getByLabel(copy.design.field, { exact: true });
      expect(await look(box)).toMatchObject({
        h: 44,
        radius: t.ctl,
        size: "16px",
        bg: t.field,
        border: t.fieldEdge,
      });
      const label = await look(page.getByText(copy.design.field, { exact: true }));
      expect(label.size).toBe("12px");
      const top = await box.evaluate((el) => el.getBoundingClientRect().top);
      expect(Math.abs(top - label.bottom - 6)).toBeLessThan(0.5);
      const wrong = await look(page.getByLabel(copy.design.wrongField));
      const error = page.getByRole("alert").filter({ hasText: copy.design.error });
      expect(wrong.border).toBe(t.danger);
      expect(await look(error)).toMatchObject({ color: t.danger, size: "12px" });
      const errorTop = await error.evaluate((el) => el.getBoundingClientRect().top);
      expect(Math.abs(errorTop - wrong.bottom - 6)).toBeLessThan(1);
    });

    test("segmented control, chip, stepper and switch", async () => {
      const track = page.getByRole("group", { name: copy.design.segmented });
      expect(await look(track)).toMatchObject({
        h: t.segH,
        radius: t.ctl,
        bg: t.track,
        border: t.trackEdge,
      });
      expect(await look(track.locator('[data-slot="seg-thumb"]'))).toMatchObject({
        radius: t.thumb,
        bg: t.thumbFill,
      });
      expect(
        await look(track.getByRole("button", { name: copy.design.firstSegment })),
      ).toMatchObject({
        size: "13px",
        weight: "500",
        color: t.segInk,
      });

      expect(await look(button(copy.design.chipOn))).toMatchObject({
        h: t.chipH,
        size: "13px",
        color: t.chipOnInk,
        bg: t.chipOnFill,
        border: t.goal,
      });
      expect(await look(button(copy.design.chipOff))).toMatchObject({
        bg: t.track,
        border: t.trackEdge,
      });
      expect(await look(button(copy.design.chipOn).locator("i"))).toMatchObject({ w: 7, h: 7 });

      const stepper = page.getByRole("group", { name: copy.design.stepper });
      expect(await look(stepper)).toMatchObject({ h: 40, bg: t.track, border: t.trackEdge });
      expect(
        await look(stepper.getByRole("button", { name: copy.design.stepperMore })),
      ).toMatchObject({
        w: 30,
        h: 30,
        bg: t.thumbFill,
      });
      expect(await look(stepper.locator("span"))).toMatchObject({
        size: "14px",
        weight: "500",
        color: t.goal,
      });

      const sw = page.getByRole("switch", { name: copy.design.switch });
      const inside = sw.locator('[data-slot="sw"]');
      expect(await look(inside)).toMatchObject({ w: 46, h: 26, bg: t.switchOn });
      const knobOn = await look(inside, "::after");
      expect(knobOn.bg).toBe(t.knobOnBg);
      expect(knobOn.image).toMatch(t.knobOnImage);
      await sw.click();
      await settled(sw);
      expect((await look(inside)).bg).toBe(t.switchOff);
      await sw.click();
    });

    test("notice", async () => {
      expect(await look(slot("notice"))).toMatchObject({ h: t.noticeH, radius: t.card });
      expect(await look(button(copy.design.retry))).toMatchObject({
        h: 40,
        size: "14px",
        weight: "500",
        color: t.accent,
      });
    });

    test("sheet: handle, header, body, and the small menu over it", async () => {
      await button(copy.design.sheet).click();
      await settled(sheet());
      const box = await look(sheet());
      expect(box).toMatchObject({
        x: 0,
        w: 390,
        // It goes on below the screen by --give
        bottom: 844 + 8,
        radius: t.sheet,
        border: t.sheetEdge,
        blur: t.sheetBlur,
      });
      expect(box.image).toMatch(t.sheetFill);
      if (t.sheetGrain) expect(box.image).toContain(t.sheetGrain);
      else expect(box.image).not.toContain("grain");
      if (skin === "atlas") {
        expect((await look(sheet(), "::before")).image).toMatch(
          /linear-gradient\(.*rgba\(236, 214, 176, 0\.24\)/,
        );
      }
      expect(await look(sheet().locator('[data-slot="sheet-grab"]'))).toMatchObject({ h: 26 });
      expect(await look(sheet().locator('[data-slot="sheet-grab"] i'))).toMatchObject({
        w: 42,
        h: 4,
      });
      const title = await look(sheet().locator('[data-slot="sheet-title"]'));
      expect(title).toMatchObject({ x: 20, size: "22px", weight: t.titleWeight });
      expect(title.font).toMatch(t.titleFont);
      expect(await look(button(copy.common.close))).toMatchObject({ w: 32, h: 32, right: 370 });

      // The header stays while the body scrolls, and the text fades under it
      const body = sheet().locator('[data-slot="sheet-body"]');
      await page.setViewportSize({ width: 390, height: 500 });
      const before = (await look(button(copy.common.close))).bottom;
      await body.evaluate((el) => el.scrollTo(0, 60));
      await page.waitForFunction(() => document.querySelector("[data-scrolled]"));
      expect((await look(button(copy.common.close))).bottom).toBe(before);
      await page.setViewportSize({ width: 390, height: 844 });

      await sheet().getByRole("button", { name: copy.design.sheetMenu }).click();
      const menu = slot("menu");
      await settled(menu);
      expect(await look(menu)).toMatchObject({
        w: 254,
        radius: t.menu,
        bg: t.menuFill,
        border: t.menuEdge,
      });
      const row = page.getByRole("menuitem", { name: copy.design.danger });
      const rowLook = await look(row);
      expect(rowLook.h).toBeGreaterThanOrEqual(49);
      expect(rowLook).toMatchObject({ size: "15px", color: t.danger });
      expect(await look(row.locator("svg"))).toMatchObject({ w: 19, h: 19 });
      await page.waitForTimeout(200);
      expect(await look(sheet(), "::after")).toMatchObject({
        bg: "rgba(5, 14, 25, 0.5)",
        opacity: "1",
      });
      await page.keyboard.press("Escape");
      await menu.waitFor({ state: "detached" });
      await button(copy.common.close).click();
      await sheet().waitFor({ state: "detached" });
    }, 30_000);

    test("header of a form", async () => {
      await button(copy.design.form).click();
      await settled(sheet());
      expect(await look(slot("form-head"))).toMatchObject({ h: 52 });
      expect(await look(button(copy.design.formCancel))).toMatchObject({
        x: 20,
        h: 44,
        size: "15px",
      });
      const title = await sheet()
        .locator('[data-slot="sheet-title"]')
        .evaluate((el) => {
          const r = el.getBoundingClientRect();
          return { mid: r.x + r.width / 2, size: getComputedStyle(el).fontSize };
        });
      expect(title).toEqual({ mid: 195, size: "19px" });
      const save = await look(button(copy.design.formSave));
      expect(save).toMatchObject({ h: 40, right: 370, size: "15px", weight: "600" });
      expect(Math.abs(save.w - 71)).toBeLessThan(2);
      // Nothing to save yet
      expect(save.opacity).toBe("0.34");
      await button(copy.design.formCancel).click();
      await sheet().waitFor({ state: "detached" });
    }, 30_000);

    test("question before deleting", async () => {
      await button(copy.design.question).click();
      await settled(sheet());
      const no = await look(sheet().getByRole("button", { name: copy.design.formCancel }));
      const yes = await look(sheet().getByRole("button", { name: copy.design.danger }));
      expect(no.w).toBe(yes.w);
      expect(no.right + 10).toBe(yes.x);
      expect(yes).toMatchObject({ h: 44, color: t.danger, bg: t.dangerFill });
      await sheet().getByRole("button", { name: copy.design.formCancel }).click();
      await sheet().waitFor({ state: "detached" });
    }, 30_000);

    test("toast with an action", async () => {
      await button(copy.design.toast).click();
      await page.waitForTimeout(400);
      expect(await look(slot("toast"))).toMatchObject({
        x: 20,
        right: 370,
        bottom: 768,
        radius: t.card,
        size: "13.5px",
        bg: t.toast,
        border: t.toastEdge,
      });
      const undo = slot("toast-action");
      expect(await look(undo)).toMatchObject({ weight: "600", color: t.accent });
      await undo.click();
      await page.getByText(copy.design.toastAfterUndo).waitFor();
    }, 30_000);
  });
}
