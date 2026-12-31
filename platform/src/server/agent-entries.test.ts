// Entries an agent adds outside tasks (#825) against a live database. Requires Postgres and
// DATABASE_URL. Fictitious records only; rows created by the test are deleted afterward.
import { afterAll, describe, expect, test } from "bun:test";
import { inArray } from "drizzle-orm";
import { appDb } from "~/db/client";
import { ideas, shoppingItems, subscriptions } from "~/db/schema";
import { splitBuyNow } from "~/lib/shopping";
import { OWNER_USER_ID } from "~/server/auth-context";
import { addIdea, addShoppingItems, addSubscription, addWishlistItems } from "./agent-entries";
import { Refusal } from "./agent-write";
import { listRecords } from "./records";

const hasDb = !!process.env.DATABASE_URL;
const made = { items: [] as string[], subs: [] as string[], ideas: [] as string[] };

const refusal = (p: Promise<unknown>) =>
  p.then(
    () => "",
    (e: unknown) => (e instanceof Refusal ? e.message : `not a refusal: ${String(e)}`),
  );

const items = async (ids: string[]) => {
  const rows = await appDb().select().from(shoppingItems).where(inArray(shoppingItems.id, ids));
  return ids.map((id) => rows.find((r) => r.id === id)!);
};

describe.skipIf(!hasDb)("entries added by agents (#825)", () => {
  afterAll(async () => {
    const db = appDb();
    if (made.items.length)
      await db.delete(shoppingItems).where(inArray(shoppingItems.id, made.items));
    if (made.subs.length)
      await db.delete(subscriptions).where(inArray(subscriptions.id, made.subs));
    if (made.ideas.length) await db.delete(ideas).where(inArray(ideas.id, made.ideas));
  });

  test("a shopping list goes to the end of Buy now in its order, under its sections", async () => {
    const before = (await listRecords("shoppingItems", OWNER_USER_ID)).filter(
      (r) => !r.deletedAt && r.list === "buy",
    );
    const section = `Fictitious shop ${Date.now()}`;
    const { added } = await addShoppingItems([
      { title: "Fictitious pears", section: ` ${section} ` },
      { title: "Fictitious bread", section, url: "example.com/bread", note: " rye " },
    ]);
    const ids = added.map((i) => i.id);
    made.items.push(...ids);

    const rows = await items(ids);
    expect(rows[0]).toMatchObject({ userId: OWNER_USER_ID, list: "buy", section, checked: false });
    expect(rows[1]).toMatchObject({ url: "https://example.com/bread", note: "rye", section });
    for (const r of before) expect(rows[0]!.order!).toBeGreaterThan(r.order ?? 0);
    const group = splitBuyNow(await listRecords("shoppingItems", OWNER_USER_ID)).groups.find(
      (g) => g.section === section,
    );
    expect(group?.items.map((i) => i.title)).toEqual(["Fictitious pears", "Fictitious bread"]);
  });

  test("a wish goes to the wishlist with its category, or without one", async () => {
    const { added } = await addWishlistItems([
      { title: "Fictitious lamp", category: "home" },
      { title: "Fictitious wish" },
    ]);
    const ids = added.map((i) => i.id);
    made.items.push(...ids);
    const rows = await items(ids);
    expect(rows[0]).toMatchObject({ list: "wishlist", category: "home", section: "" });
    expect(rows[1]).toMatchObject({ list: "wishlist", category: null });
  });

  test("a wrong link refuses the whole list and adds nothing", async () => {
    const title = `Fictitious item ${Date.now()}`;
    for (const url of ["javascript:alert(1)", "not a link"]) {
      const list = [{ title }, { title, url }];
      expect(await refusal(addShoppingItems(list))).toContain("Not a link");
      expect(await refusal(addWishlistItems(list))).toContain("Not a link");
    }
    const rows = await listRecords("shoppingItems", OWNER_USER_ID);
    expect(rows.filter((r) => r.title === title)).toEqual([]);
  });

  test("a subscription keeps what was passed and takes the defaults of the form", async () => {
    const sub = await addSubscription({
      name: "Fictitious cloud",
      amount: 9.999,
      currency: "usd",
      cycle: "yearly",
      nextRenewal: "2031-03-14",
    });
    made.subs.push(sub.id);
    const [row] = await appDb()
      .select()
      .from(subscriptions)
      .where(inArray(subscriptions.id, [sub.id]));
    expect(row).toMatchObject({
      userId: OWNER_USER_ID,
      amount: 10,
      currency: "USD",
      cycle: "yearly",
      nextRenewal: "2031-03-14",
      status: "active",
      remindDays: 3,
    });
  });

  test("an idea is caught on the current day, which begins at 04:00", async () => {
    // 03:00 on 15 March in Finland still belongs to 14 March
    const idea = await addIdea("Fictitious idea", new Date("2031-03-15T01:00:00Z"));
    made.ideas.push(idea.id);
    const [row] = await appDb()
      .select()
      .from(ideas)
      .where(inArray(ideas.id, [idea.id]));
    expect(row).toMatchObject({
      userId: OWNER_USER_ID,
      day: "2031-03-14",
      text: "Fictitious idea",
      grownId: null,
    });
  });
});
