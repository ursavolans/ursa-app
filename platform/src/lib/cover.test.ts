import { describe, expect, test } from "bun:test";
import { COVER_PATCHES, analyzeCornerPixels, cornerTone, coverCropRect, coverTone } from "./cover";

function solid(r: number, g: number, b: number, count = 64): Uint8ClampedArray {
  const out = new Uint8ClampedArray(count * 4);
  for (let i = 0; i < count; i++) {
    out[i * 4] = r;
    out[i * 4 + 1] = g;
    out[i * 4 + 2] = b;
    out[i * 4 + 3] = 255;
  }
  return out;
}

describe("cover corner analysis (#874)", () => {
  test("classifies white as light and calm, black as dark and calm", () => {
    expect(analyzeCornerPixels(solid(255, 255, 255))).toEqual({ light: true, busy: false });
    expect(analyzeCornerPixels(solid(12, 16, 24))).toEqual({ light: false, busy: false });
  });

  test("flags high-contrast black-and-white pattern as busy", () => {
    const mixed = new Uint8ClampedArray(64 * 4);
    for (let i = 0; i < 64; i++) {
      const v = i % 2 === 0 ? 250 : 15;
      mixed[i * 4] = v;
      mixed[i * 4 + 1] = v;
      mixed[i * 4 + 2] = v;
      mixed[i * 4 + 3] = 255;
    }
    const tone = analyzeCornerPixels(mixed);
    expect(tone.busy).toBe(true);
  });

  test("computes cropped corner rectangle inside object-fit: cover box", () => {
    // Tall 400×600 image inside 170×105 card (50% 62%): cropped vertically
    const r = coverCropRect(400, 600, COVER_PATCHES.card);
    const visH = 400 / COVER_PATCHES.card.aspect;
    const visY = (600 - visH) * 0.62;
    expect(r.sx).toBeCloseTo(400 * COVER_PATCHES.card.x, 4);
    expect(r.sy).toBeCloseTo(visY + visH * COVER_PATCHES.card.y, 4);
    expect(r.sw).toBeCloseTo(400 * COVER_PATCHES.card.w, 4);
    expect(r.sh).toBeCloseTo(visH * COVER_PATCHES.card.h, 4);

    // Wide 900×300 image inside 1:1 square (50% 50%): cropped horizontally
    const sq = coverCropRect(900, 300, COVER_PATCHES.square);
    expect(sq.sx).toBeCloseTo(300 + 300 * 0.3, 4);
    expect(sq.sy).toBeCloseTo(300 * 0.3, 4);
  });

  test("invokes onError without clobbering failure when image loading fails (#887)", () => {
    const prevImage = globalThis.Image;
    class FailingImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_value: string) {
        this.onerror?.();
      }
    }
    globalThis.Image = FailingImage as unknown as typeof Image;
    try {
      let cornerCb = 0;
      let cornerErr = 0;
      cornerTone(
        "data:image/png;base64,broken-corner",
        "card",
        () => cornerCb++,
        () => cornerErr++,
      );
      expect(cornerCb).toBe(0);
      expect(cornerErr).toBe(1);

      let coverCb = 0;
      let coverErr = 0;
      coverTone(
        "data:image/png;base64,broken-cover",
        () => coverCb++,
        () => coverErr++,
      );
      expect(coverCb).toBe(0);
      expect(coverErr).toBe(1);
    } finally {
      globalThis.Image = prevImage;
    }
  });
});
