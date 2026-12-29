import { describe, expect, test } from "bun:test";
import {
  type ShoppingItemLike,
  groupWishlist,
  knownBuySections,
  nextBuyOrder,
  normalizeSection,
  parseMarkdownShoppingList,
  splitBuyNow,
} from "./shopping";

const item = (overrides: Partial<ShoppingItemLike> = {}): ShoppingItemLike => ({
  id: "s1",
  list: "buy",
  title: "Oat milk",
  section: "",
  category: null,
  checked: false,
  checkedAt: null,
  photoId: null,
  url: "",
  note: "",
  order: null,
  createdAt: new Date("2026-12-29T10:00:00.000Z"),
  updatedAt: new Date("2026-12-29T10:00:00.000Z"),
  deletedAt: null,
  ...overrides,
});

describe("parseMarkdownShoppingList", () => {
  test("parses Markdown headings, bullets, numbers, and checkboxes", () => {
    const input = `
## Produce
- [ ] Apples
- Spinach
- [x] Lemons

### Dairy
* Oat milk
1. Greek yogurt

---

**Pharmacy**
+ Bandages

Bakery:
Sourdough bread
☐ Rye rolls
✅ Pretzel
`;
    expect(parseMarkdownShoppingList(input)).toEqual([
      { title: "Apples", section: "Produce", checked: false },
      { title: "Spinach", section: "Produce", checked: false },
      { title: "Lemons", section: "Produce", checked: true },
      { title: "Oat milk", section: "Dairy", checked: false },
      { title: "Greek yogurt", section: "Dairy", checked: false },
      { title: "Bandages", section: "Pharmacy", checked: false },
      { title: "Sourdough bread", section: "Bakery", checked: false },
      { title: "Rye rolls", section: "Bakery", checked: false },
      { title: "Pretzel", section: "Bakery", checked: true },
    ]);
  });

  test("handles plain lines without headings and skips empty or fenced lines", () => {
    const input = "```\nCoffee beans\n\nTea bags\n```";
    expect(parseMarkdownShoppingList(input)).toEqual([
      { title: "Coffee beans", section: "", checked: false },
      { title: "Tea bags", section: "", checked: false },
    ]);
  });

  test("does not mistake a URL ending with a colon or containing a colon for a heading", () => {
    expect(parseMarkdownShoppingList("https://example.com/item:")).toEqual([
      { title: "https://example.com/item:", section: "", checked: false },
    ]);
  });
});

describe("splitBuyNow", () => {
  test("puts ungrouped items first, preserves named section order, and moves checked items to bought", () => {
    const rows = [
      item({ id: "1", title: "Oat milk", section: "Dairy", order: 3 }),
      item({ id: "2", title: "Apples", section: "Produce", order: 1 }),
      item({ id: "3", title: "Butter", section: "dairy", order: 4 }),
      item({ id: "4", title: "Soap", section: "", order: 5 }),
      item({
        id: "5",
        title: "Bread",
        section: "Bakery",
        checked: true,
        checkedAt: new Date("2026-12-29T12:00:00.000Z"),
      }),
      item({
        id: "6",
        title: "Coffee",
        section: "Pantry",
        checked: true,
        checkedAt: new Date("2026-12-29T13:00:00.000Z"),
      }),
      item({ id: "7", title: "Deleted", section: "Produce", deletedAt: new Date() }),
      item({ id: "8", list: "wishlist", title: "Lamp", category: "home" }),
    ];

    const { groups, bought } = splitBuyNow(rows);
    expect(groups.map((g) => [g.section, g.items.map((i) => i.title)])).toEqual([
      ["", ["Soap"]],
      ["Produce", ["Apples"]],
      ["Dairy", ["Oat milk", "Butter"]],
    ]);
    expect(bought.map((b) => b.title)).toEqual(["Coffee", "Bread"]);
    expect(knownBuySections(rows)).toEqual(["Produce", "Dairy", "Bakery", "Pantry"]);
    expect(nextBuyOrder(rows)).toBe(6);
  });

  test("normalizes section names", () => {
    expect(normalizeSection("  Home   goods  ")).toBe("Home goods");
    expect(normalizeSection(null)).toBe("");
  });
});

describe("groupWishlist", () => {
  test("groups in canonical category order, newest first, and supports category filter", () => {
    const rows = [
      item({
        id: "w1",
        list: "wishlist",
        title: "Linen apron",
        category: "home",
        createdAt: new Date("2026-12-20T10:00:00.000Z"),
      }),
      item({
        id: "w2",
        list: "wishlist",
        title: "Ceramic mug",
        category: "home",
        createdAt: new Date("2026-12-28T10:00:00.000Z"),
      }),
      item({
        id: "w3",
        list: "wishlist",
        title: "Fountain pen",
        category: "stationery",
        createdAt: new Date("2026-12-25T10:00:00.000Z"),
      }),
      item({
        id: "w4",
        list: "wishlist",
        title: "Mystery gift",
        category: null,
        createdAt: new Date("2026-12-22T10:00:00.000Z"),
      }),
      item({ id: "b1", list: "buy", title: "Apples" }),
    ];

    const all = groupWishlist(rows);
    expect(all.total).toBe(4);
    expect(all.counts).toEqual({ home: 2, stationery: 1 });
    expect(all.groups.map((g) => [g.label, g.items.map((i) => i.title)])).toEqual([
      ["Home", ["Ceramic mug", "Linen apron"]],
      ["Stationery", ["Fountain pen"]],
      ["Other", ["Mystery gift"]],
    ]);

    const onlyStationery = groupWishlist(rows, "stationery");
    expect(onlyStationery.total).toBe(4);
    expect(onlyStationery.groups.map((g) => g.label)).toEqual(["Stationery"]);
  });
});
