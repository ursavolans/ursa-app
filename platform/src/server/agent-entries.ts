// New entries that an agent may add outside tasks (#825): shopping items, wishes, subscriptions and
// ideas. Adding only: nothing here reads, changes or removes what the owner already has.
// The answer holds the entries just added and nothing else.
import { type CollName, collections, type Draft } from "~/data/collections";
import { appDb } from "~/db/client";
import { ideas, shoppingItems, subscriptions } from "~/db/schema";
import { type Day, today } from "~/lib/dates";
import { newId } from "~/lib/id";
import { linkParse } from "~/lib/links";
import { nextBuyOrder, normalizeSection, type WishlistCategory } from "~/lib/shopping";
import {
  DEFAULT_REMIND_DAYS,
  type SubscriptionCycle,
  type SubscriptionStatus,
} from "~/lib/subscriptions";
import { Refusal } from "~/server/agent-write";
import { OWNER_USER_ID } from "~/server/auth-context";
import { listRecords } from "~/server/records";

const URL_MAX = 2048;

/** The link as the forms keep it; what they would not accept is refused. */
function cleanUrl(raw: string | undefined): string {
  if (!raw?.trim()) return "";
  const href = linkParse(raw)?.href;
  if (!href || href.length > URL_MAX) {
    throw new Refusal(`Not a link Ursa can keep: ${raw.slice(0, 200)}. Pass an http(s) address.`);
  }
  return href;
}

/** Drafts checked by the schema of their screen, with the fields that only the server sets. */
function stamped<C extends CollName>(coll: C, drafts: Draft<C>[]) {
  const now = new Date();
  return drafts.map((draft) => ({
    ...(collections[coll].record.parse(draft) as Draft<C>),
    userId: OWNER_USER_ID,
    createdAt: now,
    updatedAt: now,
  }));
}

export type NewShoppingItem = { title: string; section?: string; url?: string; note?: string };

/** One statement for the whole list: either every item is added or none. */
async function insertItems(drafts: Draft<"shoppingItems">[]) {
  await appDb().insert(shoppingItems).values(stamped("shoppingItems", drafts));
}

/** To the end of "Buy now", in the order of the list. */
export async function addShoppingItems(items: NewShoppingItem[]) {
  const first = nextBuyOrder(await listRecords("shoppingItems", OWNER_USER_ID));
  const drafts = items.map((item, i) => ({
    id: newId(),
    list: "buy" as const,
    title: item.title,
    section: normalizeSection(item.section),
    url: cleanUrl(item.url),
    note: item.note?.trim() ?? "",
    order: first + i,
  }));
  await insertItems(drafts);
  return {
    added: drafts.map(({ id, title, section, url, note }) => ({
      id,
      title,
      section: section || undefined,
      url: url || undefined,
      note: note || undefined,
    })),
  };
}

export type NewWish = { title: string; category?: WishlistCategory; url?: string; note?: string };

export async function addWishlistItems(items: NewWish[]) {
  const drafts = items.map((item) => ({
    id: newId(),
    list: "wishlist" as const,
    title: item.title,
    category: item.category ?? null,
    url: cleanUrl(item.url),
    note: item.note?.trim() ?? "",
  }));
  await insertItems(drafts);
  return {
    added: drafts.map(({ id, title, category, url, note }) => ({
      id,
      title,
      category: category ?? undefined,
      url: url || undefined,
      note: note || undefined,
    })),
  };
}

export type NewSubscription = {
  name: string;
  amount: number;
  currency: string;
  cycle: SubscriptionCycle;
  nextRenewal: Day;
  status?: SubscriptionStatus;
  remindDays?: number;
  paymentMethod?: string;
  url?: string;
  note?: string;
};

export async function addSubscription(input: NewSubscription) {
  const [row] = stamped("subscriptions", [
    {
      id: newId(),
      name: input.name,
      amount: Math.round(input.amount * 100) / 100,
      currency: input.currency,
      cycle: input.cycle,
      nextRenewal: input.nextRenewal,
      status: input.status ?? "active",
      remindDays: input.remindDays ?? DEFAULT_REMIND_DAYS,
      paymentMethod: input.paymentMethod?.trim() ?? "",
      url: cleanUrl(input.url),
      note: input.note?.trim() ?? "",
    },
  ]);
  await appDb().insert(subscriptions).values(row!);
  return {
    id: row!.id,
    name: row!.name,
    amount: row!.amount,
    currency: row!.currency,
    cycle: row!.cycle,
    nextRenewal: row!.nextRenewal,
    status: row!.status,
    remindDays: row!.remindDays,
    paymentMethod: row!.paymentMethod || undefined,
    url: row!.url || undefined,
    note: row!.note || undefined,
  };
}

/** An idea is caught today, as in the application. */
export async function addIdea(text: string, now = new Date()) {
  const [row] = stamped("ideas", [{ id: newId(), day: today(now), text }]);
  await appDb().insert(ideas).values(row!);
  return { id: row!.id, day: row!.day, text: row!.text };
}
