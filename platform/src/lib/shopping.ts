// Shopping (#72): Buy now checklist (free-form store sections, Markdown list paste, dimmed Bought)
// and Wishlist (categorized slow wants with one-tap promotion to Buy now). Pure logic, no React.

export const SHOPPING_LISTS = ["buy", "wishlist"] as const;
export type ShoppingList = (typeof SHOPPING_LISTS)[number];

export const WISHLIST_CATEGORIES = [
  "home",
  "stationery",
  "clothes",
  "craft",
  "books",
  "courses",
  "joy",
] as const;
export type WishlistCategory = (typeof WISHLIST_CATEGORIES)[number];

export const WISHLIST_CATEGORY_LABELS: Record<WishlistCategory, string> = {
  home: "Home",
  stationery: "Stationery",
  clothes: "Clothes",
  craft: "Craft",
  books: "Books",
  courses: "Courses",
  joy: "Joy",
};

export const MAX_SHOPPING_PHOTO_DATA = 320_000;

export type ShoppingItemLike = {
  id: string;
  list: ShoppingList;
  title: string;
  section: string;
  category: WishlistCategory | null;
  checked: boolean;
  checkedAt: Date | null;
  photoId: string | null;
  url: string;
  note: string;
  order: number | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
};

export type ParsedShoppingLine = {
  title: string;
  section: string;
  checked: boolean;
};

export type BuySectionGroup<T extends ShoppingItemLike = ShoppingItemLike> = {
  /** Empty string represents ungrouped items. */
  section: string;
  items: T[];
};

export type WishlistGroup<T extends ShoppingItemLike = ShoppingItemLike> = {
  category: WishlistCategory | "other";
  label: string;
  items: T[];
};

const SECTION_MAX = 80;
const TITLE_MAX = 200;

/** Clean a free-form store/section name. */
export function normalizeSection(raw: string | null | undefined): string {
  return String(raw ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, SECTION_MAX);
}

function cleanHeading(raw: string): string {
  return normalizeSection(
    raw
      .replace(/^\*\*|\*\*$/g, "")
      .replace(/^__|__$/g, "")
      .replace(/:+$/, ""),
  );
}

const BULLET_RE = /^(?:[-*+•–—]|\d+[.)])\s+/;
const CHECKBOX_RE = /^\[( |x|X)\]\s+/;
const UNICODE_BOX_RE = /^(?:☐|□|▫️|☑|✅|✓|✔)\s+/;

/** One line of a pasted list without its bullet, number and checkbox. */
export function listLine(line: string): { text: string; checked: boolean } {
  const text = line.trim().replace(BULLET_RE, "").trim();
  const box = text.match(CHECKBOX_RE) ?? text.match(UNICODE_BOX_RE);
  return {
    text: (box ? text.slice(box[0].length) : text).replace(/\s+/g, " ").trim(),
    checked: !!box && /^(?:\[[xX]|[☑✅✓✔])/.test(box[0]),
  };
}

/**
 * Parse pasted text (such as a Markdown list from an AI chat) into Buy now items.
 * Recognizes Markdown headings (`#`, `##`, `###`), standalone bold headers (`**Produce**`),
 * and colon-terminated headings (`Dairy:`) as store sections, and strips bullets, numbering,
 * and checkbox markers from item lines.
 */
export function parseMarkdownShoppingList(raw: string): ParsedShoppingLine[] {
  const out: ParsedShoppingLine[] = [];
  let section = "";
  for (const rawLine of raw.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || /^[-*_]{3,}$/.test(line) || line.startsWith("```")) continue;

    // Markdown heading: # Produce, ## Dairy, ### Pharmacy ##
    const heading = line.match(/^#{1,6}\s+(.+?)\s*#*$/);
    if (heading) {
      section = cleanHeading(heading[1]!);
      continue;
    }

    // Standalone bold heading: **Produce** or **Produce:** (no bullet prefix)
    if (!BULLET_RE.test(line)) {
      const bold = line.match(/^(?:\*\*([^*]+)\*\*|__([^_]+)__)\s*:?$/);
      if (bold) {
        section = cleanHeading(bold[1] ?? bold[2] ?? "");
        continue;
      }
      // Plain colon heading: Produce: (short, not a URL)
      if (line.endsWith(":") && line.length <= 60 && !/https?:\/\//i.test(line)) {
        const candidate = cleanHeading(line.slice(0, -1));
        if (candidate) {
          section = candidate;
          continue;
        }
      }
    }

    const { text, checked } = listLine(line);
    const title = text.slice(0, TITLE_MAX);
    if (!title) continue;
    out.push({ title, section, checked });
  }
  return out;
}

function itemOrder(a: ShoppingItemLike, b: ShoppingItemLike): number {
  const ao = a.order ?? Number.POSITIVE_INFINITY;
  const bo = b.order ?? Number.POSITIVE_INFINITY;
  if (ao !== bo) return ao - bo;
  return a.createdAt.getTime() - b.createdAt.getTime();
}

/**
 * Split Buy now items into unchecked section groups and dimmed bought items.
 * Ungrouped items stand first; named sections merge case-insensitively and keep their earliest order.
 */
export function splitBuyNow<T extends ShoppingItemLike>(
  rows: readonly T[],
): { groups: BuySectionGroup<T>[]; bought: T[] } {
  const live = rows.filter((r) => !r.deletedAt && r.list === "buy");
  const open = live.filter((r) => !r.checked);
  const bought = live
    .filter((r) => r.checked)
    .sort((a, b) => {
      const at = (a.checkedAt ?? a.updatedAt).getTime();
      const bt = (b.checkedAt ?? b.updatedAt).getTime();
      return bt - at || a.title.localeCompare(b.title);
    });

  const byKey = new Map<
    string,
    { section: string; items: T[]; firstOrder: number; firstAt: number }
  >();
  for (const item of open) {
    const clean = normalizeSection(item.section);
    const key = clean.toLowerCase();
    const ord = item.order ?? Number.POSITIVE_INFINITY;
    const at = item.createdAt.getTime();
    const existing = byKey.get(key);
    if (existing) {
      existing.items.push(item);
      if (ord < existing.firstOrder) existing.firstOrder = ord;
      if (at < existing.firstAt) existing.firstAt = at;
    } else {
      byKey.set(key, { section: clean, items: [item], firstOrder: ord, firstAt: at });
    }
  }

  const groups = [...byKey.values()]
    .sort((a, b) => {
      if (a.section === "" && b.section !== "") return -1;
      if (b.section === "" && a.section !== "") return 1;
      if (a.firstOrder !== b.firstOrder) return a.firstOrder - b.firstOrder;
      return a.firstAt - b.firstAt;
    })
    .map(({ section, items }) => ({
      section,
      items: items.sort(itemOrder),
    }));

  return { groups, bought };
}

/** Distinct non-empty sections already used in Buy now, for quick chips in the item form. */
export function knownBuySections(rows: readonly ShoppingItemLike[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  const live = rows.filter((r) => !r.deletedAt && r.list === "buy").sort(itemOrder);
  for (const item of live) {
    const clean = normalizeSection(item.section);
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
  }
  return out;
}

/** Next numeric order at the end of Buy now items so new or pasted lines preserve sequence. */
export function nextBuyOrder(rows: readonly ShoppingItemLike[]): number {
  let max = 0;
  for (const r of rows) {
    if (!r.deletedAt && r.list === "buy" && typeof r.order === "number" && r.order > max) {
      max = r.order;
    }
  }
  return max + 1;
}

/** Group Wishlist items by canonical category order (newest first inside each category). */
export function groupWishlist<T extends ShoppingItemLike>(
  rows: readonly T[],
  filter: WishlistCategory | "all" = "all",
): {
  groups: WishlistGroup<T>[];
  counts: Partial<Record<WishlistCategory, number>>;
  total: number;
} {
  const live = rows.filter((r) => !r.deletedAt && r.list === "wishlist");
  const counts: Partial<Record<WishlistCategory, number>> = {};
  for (const item of live) {
    if (item.category) counts[item.category] = (counts[item.category] ?? 0) + 1;
  }

  const filtered = filter === "all" ? live : live.filter((r) => r.category === filter);
  const byCat = new Map<WishlistCategory | "other", T[]>();
  for (const item of filtered) {
    const key: WishlistCategory | "other" = item.category ?? "other";
    const list = byCat.get(key) ?? [];
    list.push(item);
    byCat.set(key, list);
  }

  const sortNewest = (a: T, b: T) =>
    b.createdAt.getTime() - a.createdAt.getTime() || a.title.localeCompare(b.title);

  const groups: WishlistGroup<T>[] = [];
  for (const cat of WISHLIST_CATEGORIES) {
    const items = byCat.get(cat);
    if (items?.length) {
      groups.push({
        category: cat,
        label: WISHLIST_CATEGORY_LABELS[cat],
        items: items.sort(sortNewest),
      });
    }
  }
  const other = byCat.get("other");
  if (other?.length) {
    groups.push({ category: "other", label: "Other", items: other.sort(sortNewest) });
  }

  return { groups, counts, total: live.length };
}
