// Project cover: mobile image compression, whole-border tone detection, and cropped-corner
// brightness/contrast detection for icons over photos (#874).

export type CornerTone = { light: boolean; busy: boolean };

/** Fractional box inside the cropped cover where the icon sits. */
export type CornerPatch = {
  /** Aspect ratio (width / height) of the rendered cover container. */
  aspect: number;
  /** object-position / background-position X in [0, 1]. */
  posX: number;
  /** object-position / background-position Y in [0, 1]. */
  posY: number;
  /** Sample box origin and size as fractions of the rendered cover. */
  x: number;
  y: number;
  w: number;
  h: number;
};

/** Presets matching the CSS cover boxes: card (170×105, 50% 62%), head (351×132, 50% 60%), form square (1:1), and large-screen sideCard (1:1 top-left). */
export const COVER_PATCHES = {
  card: { aspect: 170 / 105, posX: 0.5, posY: 0.62, x: 0.04, y: 0.06, w: 0.2, h: 0.3 },
  head: { aspect: 351 / 132, posX: 0.5, posY: 0.6, x: 0.03, y: 0.08, w: 0.13, h: 0.3 },
  square: { aspect: 1, posX: 0.5, posY: 0.5, x: 0.3, y: 0.3, w: 0.4, h: 0.4 },
  sideCard: { aspect: 1, posX: 0.5, posY: 0.5, x: 0.06, y: 0.06, w: 0.26, h: 0.26 },
} as const satisfies Record<string, CornerPatch>;

export type CoverPatchKind = keyof typeof COVER_PATCHES;

const toneCache = new Map<string, boolean>();
const cornerCache = new Map<string, CornerTone>();

/** Source rectangle in image pixels for a fractional patch inside an object-fit: cover box. */
export function coverCropRect(
  naturalWidth: number,
  naturalHeight: number,
  patch: CornerPatch,
): { sx: number; sy: number; sw: number; sh: number } {
  const imgAspect = naturalWidth / naturalHeight;
  let visW: number;
  let visH: number;
  let visX: number;
  let visY: number;
  if (imgAspect > patch.aspect) {
    visH = naturalHeight;
    visW = naturalHeight * patch.aspect;
    visX = (naturalWidth - visW) * patch.posX;
    visY = 0;
  } else {
    visW = naturalWidth;
    visH = naturalWidth / patch.aspect;
    visX = 0;
    visY = (naturalHeight - visH) * patch.posY;
  }
  return {
    sx: visX + visW * patch.x,
    sy: visY + visH * patch.y,
    sw: Math.max(1, visW * patch.w),
    sh: Math.max(1, visH * patch.h),
  };
}

/** Pure luminance & contrast analysis over an RGBA pixel buffer (0..255). */
export function analyzeCornerPixels(data: Uint8ClampedArray): CornerTone {
  const n = Math.floor(data.length / 4);
  if (!n) return { light: false, busy: false };
  let sum = 0;
  let sumSq = 0;
  for (let i = 0; i < n * 4; i += 4) {
    const l = (0.2126 * data[i]! + 0.7152 * data[i + 1]! + 0.0722 * data[i + 2]!) / 255;
    sum += l;
    sumSq += l * l;
  }
  const mean = sum / n;
  const std = Math.sqrt(Math.max(0, sumSq / n - mean * mean));
  return { light: mean > 0.56, busy: std > 0.18 };
}

/** Measure brightness and contrast of the cropped icon corner of a cover photo (#874). */
export function cornerTone(
  src: string,
  kind: CoverPatchKind,
  cb: (tone: CornerTone) => void,
  onError?: () => void,
): void {
  const key = `${kind}:${src.length}:${src.slice(-48)}`;
  const cached = cornerCache.get(key);
  if (cached) {
    cb(cached);
    return;
  }
  const img = new Image();
  img.onload = () => {
    try {
      const nw = img.naturalWidth;
      const nh = img.naturalHeight;
      if (!nw || !nh) return cb({ light: false, busy: false });
      const { sx, sy, sw, sh } = coverCropRect(nw, nh, COVER_PATCHES[kind]);
      const cv = document.createElement("canvas");
      cv.width = 24;
      cv.height = 24;
      const g = cv.getContext("2d");
      if (!g) return cb({ light: false, busy: false });
      g.drawImage(img, sx, sy, sw, sh, 0, 0, 24, 24);
      const tone = analyzeCornerPixels(g.getImageData(0, 0, 24, 24).data);
      cornerCache.set(key, tone);
      cb(tone);
    } catch {
      cb({ light: false, busy: false });
    }
  };
  img.onerror = () => (onError ? onError() : cb({ light: false, busy: false }));
  img.src = src;
}

/** Whether cover image edges are light: samples 24×24 brightness around the border (skips center). */
export function coverTone(src: string, cb: (light: boolean) => void, onError?: () => void): void {
  const key = src.length + ":" + src.slice(-48);
  if (toneCache.has(key)) {
    cb(toneCache.get(key)!);
    return;
  }
  const img = new Image();
  img.onload = () => {
    try {
      const cv = document.createElement("canvas");
      cv.width = 24;
      cv.height = 24;
      const g = cv.getContext("2d");
      if (!g) {
        cb(false);
        return;
      }
      g.drawImage(img, 0, 0, 24, 24);
      const d = g.getImageData(0, 0, 24, 24).data;
      let sum = 0;
      let n = 0;
      for (let y = 0; y < 24; y++) {
        for (let x = 0; x < 24; x++) {
          if (y > 5 && y < 14) continue;
          const i = (y * 24 + x) * 4;
          sum += 0.2126 * d[i]! + 0.7152 * d[i + 1]! + 0.0722 * d[i + 2]!;
          n++;
        }
      }
      const light = sum / n / 255 > 0.62;
      toneCache.set(key, light);
      cb(light);
    } catch {
      cb(false);
    }
  };
  img.onerror = () => (onError ? onError() : cb(false));
  img.src = src;
}

/** Compress phone photo to a JPEG data URL under ~160 KB (matches shrink in prototype). */
export function shrinkCover(file: File): Promise<string> {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      let w = 900;
      let q = 0.78;
      let out = "";
      for (let i = 0; i < 6; i++) {
        const k = Math.min(1, w / img.naturalWidth);
        const cv = document.createElement("canvas");
        cv.width = Math.round(img.naturalWidth * k);
        cv.height = Math.round(img.naturalHeight * k);
        cv.getContext("2d")!.drawImage(img, 0, 0, cv.width, cv.height);
        out = cv.toDataURL("image/jpeg", q);
        if (out.length < 160_000) break;
        w = Math.round(w * 0.8);
        q = Math.max(0.55, q - 0.06);
      }
      URL.revokeObjectURL(url);
      res(out);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      rej(new Error("img"));
    };
    img.src = url;
  });
}
