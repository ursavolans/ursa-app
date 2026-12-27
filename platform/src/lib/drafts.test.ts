import { expect, test } from "bun:test";
import { draftStore, packDrafts } from "./drafts";

/** sessionStorage with room for `limit` characters. */
const storage = (limit = Number.POSITIVE_INFINITY) => {
  const kept = new Map<string, string>();
  return {
    kept,
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (value.length > limit) throw new DOMException("full", "QuotaExceededError");
      kept.set(key, value);
    },
    removeItem: (key: string) => void kept.delete(key),
  };
};

type Draft = { title?: string; date?: string | null };

test("drafts come back once, in the form they belong to", () => {
  const store = storage();
  draftStore<Draft>("a", store).set("edit:1", { title: "Fictitious", date: null });
  draftStore<string>("b", store).set("text", "two\nlines");
  expect(store.kept.size).toBe(0);
  expect(packDrafts(store)).toBe(true);

  // The version after the reload: the code of "b" is loaded later
  const a = draftStore<Draft>("a", store);
  expect([...a]).toEqual([["edit:1", { title: "Fictitious", date: null }]]);
  expect([...store.kept.keys()]).toEqual(["ursa.draft.b"]);
  expect(draftStore<string>("b", store).get("text")).toBe("two\nlines");
  expect(store.kept.size).toBe(0);
  expect(draftStore<string>("b", store).size).toBe(0);
  a.clear();
});

test("a parcel of a form that was not opened waits through the next update", () => {
  const store = storage();
  store.setItem("ursa.draft.c", '[["k","kept"]]');
  expect(packDrafts(store)).toBe(true);
  const c = draftStore<string>("c", store);
  expect(c.get("k")).toBe("kept");
  c.clear();
});

test("what does not fit stops the update and leaves nothing behind", () => {
  const store = storage(200);
  const small = draftStore<string>("small", store).set("k", "text");
  const big = draftStore<string>("big", store).set("k", "x".repeat(500));
  expect(packDrafts(store)).toBe(false);
  expect(store.kept.size).toBe(0);
  expect(small.get("k")).toBe("text");
  big.clear();
  expect(packDrafts(store)).toBe(true);
  small.clear();
});

test("without a storage only an empty store can be left", () => {
  const drafts = draftStore<string>("d", null);
  expect(packDrafts(null)).toBe(true);
  drafts.set("k", "text");
  expect(packDrafts(null)).toBe(false);
  drafts.clear();
});

test("a damaged parcel is dropped", () => {
  const store = storage();
  store.setItem("ursa.draft.e", "{broken");
  expect(draftStore("e", store).size).toBe(0);
  expect(store.kept.size).toBe(0);
});
