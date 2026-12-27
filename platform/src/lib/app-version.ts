// Which version of the application is running, and what to do when the server has another one (#744).
// docs/design-spec.md, 2.5. The hook that asks and reloads: components/shell/use-app-version.ts.

/** Set once per build in vite.config.ts; missing in unit tests. */
declare const __APP_VERSION__: string | undefined;

export const APP_VERSION = typeof __APP_VERSION__ === "string" ? __APP_VERSION__ : "dev";

/** The name in an answer of the server; null for an error page or anything else. */
export function versionOf(text: string): string | null {
  const name = text.trim();
  return /^(dev|[0-9a-z]{8,12})$/.test(name) ? name : null;
}

/** "wait": the version is loaded at the next chance. */
export type VersionStep = "stay" | "wait" | "load";

/** Any difference counts, not only a newer version: a rollback is loaded in the same way. */
export function versionStep({
  running,
  answer,
  tried,
  quiet,
}: {
  running: string;
  answer: string | null;
  /** The version the last reload was for; undefined when that cannot be remembered */
  tried: string | null | undefined;
  quiet: boolean;
}): VersionStep {
  if (answer === null || answer === running) return "stay";
  // One reload per version: a missed update is better than a loop
  if (tried === undefined || tried === answer) return "stay";
  return quiet ? "load" : "wait";
}

const LEAVING_MS = 10_000;
let leftAt = Number.NEGATIVE_INFINITY;

export function leaveForUpdate(): void {
  leftAt = Date.now();
}

/**
 * For a request that failed. The reload of an update cuts off the reads that are running: their
 * failure is held back, or the screen that goes away would say "No connection" (WebKit). If the
 * screen is still there after that time, the error is a real one.
 */
export async function heldWhileLeaving(error: unknown, holdMs = LEAVING_MS): Promise<never> {
  if (Date.now() - leftAt < LEAVING_MS) await new Promise((done) => setTimeout(done, holdMs));
  throw error;
}

const TRIED_KEY = "ursa.version-tried";

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function browserStore(): Store | null {
  try {
    return typeof sessionStorage === "undefined" ? null : sessionStorage;
  } catch {
    return null;
  }
}

export function triedVersion(store: Store | null = browserStore()): string | null | undefined {
  try {
    return store ? store.getItem(TRIED_KEY) : undefined;
  } catch {
    return undefined;
  }
}

/** False when it cannot be remembered: then there must be no reload. */
export function keepTriedVersion(name: string, store: Store | null = browserStore()): boolean {
  try {
    store?.setItem(TRIED_KEY, name);
    return store?.getItem(TRIED_KEY) === name;
  } catch {
    return false;
  }
}

export function forgetTriedVersion(store: Store | null = browserStore()): void {
  try {
    store?.removeItem(TRIED_KEY);
  } catch {
    // Nothing was remembered
  }
}
