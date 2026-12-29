// Request-scoped authenticated user context (#526).
// authMiddleware resolves the session cookie and runs downstream handlers inside runWithSession().
import { AsyncLocalStorage } from "node:async_hooks";
import type { UserRole } from "~/lib/invites";

export const OWNER_USER_ID = "owner";

export type AuthSession = {
  userId: string;
  role: UserRole;
  email: string | null;
  name: string;
};

const OWNER_FALLBACK: AuthSession = {
  userId: OWNER_USER_ID,
  role: "owner",
  email: null,
  name: "Owner",
};

const store = new AsyncLocalStorage<AuthSession>();

export function runWithSession<T>(session: AuthSession, fn: () => T): T {
  return store.run(session, fn);
}

/** Current authenticated session, or the owner fallback in CLI/unit-test/MCP contexts. */
export function currentSession(): AuthSession {
  return store.getStore() ?? OWNER_FALLBACK;
}

/** Active user ID for scoping all database reads and writes. */
export function currentUserId(): string {
  return currentSession().userId;
}

/** True when the current request belongs to the owner account. */
export function isOwnerSession(): boolean {
  return currentSession().role === "owner";
}

/** Guard for owner-only server functions (Agents, Friends & invites). */
export function requireOwner(): void {
  if (!isOwnerSession()) {
    throw new Error("forbidden");
  }
}
