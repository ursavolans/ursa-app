// Authentication: owner password from env (URSA_PASSWORD) and invited friend email codes (#526).
// Cookie holds random token only; DB stores SHA-256 hash. Passwords and tokens are never logged.
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { and, eq, gt, lt } from "drizzle-orm";
import { appDb } from "~/db/client";
import { sessions, users } from "~/db/schema";
import { type AuthSession, OWNER_USER_ID } from "~/server/auth-context";

export const SESSION_COOKIE = "ursa_session";
export const SESSION_DAYS = 365;
export const MIN_PASSWORD = 10;
const MAX_TOKEN = 200;

const sha256 = (s: string) => createHash("sha256").update(s).digest();
export const hashToken = (token: string) => sha256(token).toString("hex");
export const newToken = () => randomBytes(32).toString("base64url");

// Env password is accepted only if at least 10 characters (matches prototype).
export function configuredPassword(): string | null {
  const p = process.env.URSA_PASSWORD ?? "";
  return p.length >= MIN_PASSWORD ? p : null;
}

// Constant-time comparison: compare equal-length hashes.
export function passwordMatches(input: string, expected: string): boolean {
  return timingSafeEqual(sha256(input), sha256(expected));
}

export function readCookie(header: string | null, name: string): string | undefined {
  for (const part of (header ?? "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === name) {
      try {
        return decodeURIComponent(part.slice(i + 1).trim());
      } catch {
        return undefined;
      }
    }
  }
  return undefined;
}

// Secure flag only behind HTTPS: local dev and LAN Wi-Fi mobile testing use http,
// where browsers would drop a Secure cookie.
export function sessionCookie(token: string, secure: boolean): string {
  return cookie(token, SESSION_DAYS * 86400, secure);
}
export function clearedCookie(secure: boolean): string {
  return cookie("", 0, secure);
}
function cookie(value: string, maxAge: number, secure: boolean): string {
  const flags = [`Path=/`, `Max-Age=${maxAge}`, "HttpOnly", "SameSite=Lax"];
  if (secure) flags.push("Secure");
  return `${SESSION_COOKIE}=${value}; ${flags.join("; ")}`;
}

export function isHttps(request: Request): boolean {
  return (
    new URL(request.url).protocol === "https:" ||
    request.headers.get("x-forwarded-proto") === "https"
  );
}

/** Ensure the default owner account row exists (idempotent; safe after test DB resets). */
export async function ensureOwnerUser(
  db: Pick<ReturnType<typeof appDb>, "insert"> = appDb(),
  now = new Date(),
) {
  await db
    .insert(users)
    .values({
      id: OWNER_USER_ID,
      role: "owner",
      name: "Owner",
      status: "active",
      createdAt: now,
    })
    .onConflictDoNothing({ target: users.id });
}

export async function createSession(
  userAgent: string | null,
  userId = OWNER_USER_ID,
  now = new Date(),
) {
  const token = newToken();
  const expiresAt = new Date(now.getTime() + SESSION_DAYS * 86_400_000);
  const db = appDb();
  if (userId === OWNER_USER_ID) await ensureOwnerUser(db, now);
  await db.delete(sessions).where(lt(sessions.expiresAt, now)); // prune expired sessions too
  await db.insert(sessions).values({
    tokenHash: hashToken(token),
    userId,
    createdAt: now,
    expiresAt,
    userAgent: userAgent ? userAgent.slice(0, 200) : null,
  });
  return token;
}

/** Resolve an active session cookie to its user identity (returns null if expired or revoked). */
export async function sessionOf(
  token: string | undefined,
  now = new Date(),
): Promise<AuthSession | null> {
  if (!token || token.length > MAX_TOKEN) return null;
  const [row] = await appDb()
    .select({
      userId: users.id,
      role: users.role,
      email: users.email,
      name: users.name,
    })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(
      and(
        eq(sessions.tokenHash, hashToken(token)),
        gt(sessions.expiresAt, now),
        eq(users.status, "active"),
      ),
    )
    .limit(1);
  if (!row) return null;
  return {
    userId: row.userId,
    role: row.role,
    email: row.email,
    name: row.name,
  };
}

export async function sessionIsValid(token: string | undefined, now = new Date()) {
  return Boolean(await sessionOf(token, now));
}

export async function ownerSessionIsValid(token: string | undefined, now = new Date()) {
  return (await sessionOf(token, now))?.role === "owner";
}

export async function deleteSession(token: string | undefined) {
  if (!token || token.length > MAX_TOKEN) return;
  await appDb()
    .delete(sessions)
    .where(eq(sessions.tokenHash, hashToken(token)));
}

export function requestToken(request: Request): string | undefined {
  return readCookie(request.headers.get("cookie"), SESSION_COOKIE);
}
