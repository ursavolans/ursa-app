// Unsaved text of the sheets: a sheet closed by a pull down or a tap outside keeps it until the next
// opening. It lives in memory; an update of the application carries it over its reload (#744) in
// sessionStorage, where it stays only until the code of its form is loaded again.
type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const PREFIX = "ursa.draft.";
const stores = new Map<string, ReadonlyMap<string, unknown>>();

function browserStore(): Store | null {
  try {
    return typeof sessionStorage === "undefined" ? null : sessionStorage;
  } catch {
    return null;
  }
}

/** Takes what the version before left for this form. */
function unpack<T>(name: string, store: Store | null): [string, T][] {
  try {
    const parcel = store?.getItem(PREFIX + name);
    if (!parcel) return [];
    store?.removeItem(PREFIX + name);
    return JSON.parse(parcel) as [string, T][];
  } catch {
    return [];
  }
}

/**
 * The drafts of one form, created once at the top of its file. They must survive JSON. A form that
 * changes the shape of its drafts takes a new name, or it would get those of the version before.
 */
export function draftStore<T>(name: string, store: Store | null = browserStore()): Map<string, T> {
  const drafts = new Map<string, T>(unpack<T>(name, store));
  stores.set(name, drafts);
  return drafts;
}

/** Right before the reload. False when something does not fit: then nothing is left behind. */
export function packDrafts(store: Store | null = browserStore()): boolean {
  const packed: string[] = [];
  try {
    for (const [name, drafts] of stores) {
      if (!drafts.size) continue;
      if (!store) return false;
      packed.push(PREFIX + name);
      store.setItem(PREFIX + name, JSON.stringify([...drafts]));
    }
    return true;
  } catch {
    for (const key of packed) store?.removeItem(key);
    return false;
  }
}
