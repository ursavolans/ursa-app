// Friend access by invite link + 6-digit email verification code (#526).
// Owner creates/revokes links, suspends/restores or permanently deletes friend accounts;
// friends claim invites or return on /login using short-lived one-time codes.
import { randomInt, timingSafeEqual } from "node:crypto";
import { and, desc, eq, gt, isNull, lt, max, or } from "drizzle-orm";
import { appDb } from "~/db/client";
import { emailCodes, invites, sessions, settings, users } from "~/db/schema";
import { newId } from "~/lib/id";
import {
  CODE_MAX_ATTEMPTS,
  CODE_MINUTES,
  INVITE_DAYS,
  type InviteStatus,
  type UserStatus,
  inviteStatus,
  inviteUrl,
  isValidCode,
  isValidEmail,
  nameFromEmail,
  normalizeCode,
  normalizeEmail,
  normalizeFriendLabel,
} from "~/lib/invites";
import { hashToken, newToken, SESSION_DAYS } from "~/server/auth";
import { OWNER_USER_ID, requireOwner } from "~/server/auth-context";
import { LoginGuard } from "~/server/login-guard";
import { canSendCodes, isMailConfigured, sendCodeEmail } from "~/server/mail";
import { RateLimit } from "~/server/rate-limit";
import { wipeData } from "~/server/snapshot";

const DAY_MS = 86_400_000;
const MINUTE_MS = 60_000;
const SEND_WINDOW_MS = 15 * MINUTE_MS;

const holder = globalThis as typeof globalThis & {
  __ursaCodeVerifyGuard?: LoginGuard;
  __ursaCodeSendIpLimit?: RateLimit;
  __ursaCodeSendEmailLimit?: RateLimit;
};

function verifyGuard(): LoginGuard {
  holder.__ursaCodeVerifyGuard ??= new LoginGuard();
  return holder.__ursaCodeVerifyGuard;
}

function sendIpLimit(): RateLimit {
  holder.__ursaCodeSendIpLimit ??= new RateLimit(10, SEND_WINDOW_MS);
  return holder.__ursaCodeSendIpLimit;
}

function sendEmailLimit(): RateLimit {
  holder.__ursaCodeSendEmailLimit ??= new RateLimit(5, SEND_WINDOW_MS);
  return holder.__ursaCodeSendEmailLimit;
}

function codeHash(email: string, code: string): string {
  return hashToken(`${normalizeEmail(email)}:${normalizeCode(code)}`);
}

function hashEquals(a: string, b: string): boolean {
  const ab = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

function generateSixDigitCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export type FriendSummary = {
  id: string;
  name: string;
  email: string;
  status: UserStatus;
  createdAt: string;
  lastSessionAt: string | null;
};

export type PendingInviteSummary = {
  id: string;
  label: string;
  createdAt: string;
  expiresAt: string | null;
};

export type FriendsOverview = {
  mailConfigured: boolean;
  canSend: boolean;
  friends: FriendSummary[];
  pendingInvites: PendingInviteSummary[];
};

export type CreatedInvite = {
  id: string;
  label: string;
  url: string;
  expiresAt: string;
};

/** Owner: create a single-use invite link valid for INVITE_DAYS. */
export async function createInvite(
  rawLabel: string,
  origin: string,
  now = new Date(),
): Promise<CreatedInvite> {
  requireOwner();
  const label = normalizeFriendLabel(rawLabel);
  const rawToken = newToken();
  const id = newId();
  const expiresAt = new Date(now.getTime() + INVITE_DAYS * DAY_MS);

  await appDb()
    .insert(invites)
    .values({
      id,
      tokenHash: hashToken(rawToken),
      label,
      createdAt: now,
      expiresAt,
    });

  return {
    id,
    label,
    url: inviteUrl(origin, rawToken),
    expiresAt: expiresAt.toISOString(),
  };
}

/** Owner: list all invited friends and active pending invite links. */
export async function listFriendsAndInvites(now = new Date()): Promise<FriendsOverview> {
  requireOwner();
  const db = appDb();
  const [friendRows, sessionMaxRows, inviteRows] = await Promise.all([
    db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        status: users.status,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.role, "friend"))
      .orderBy(desc(users.createdAt)),
    db
      .select({
        userId: sessions.userId,
        lastCreated: max(sessions.createdAt),
      })
      .from(sessions)
      .groupBy(sessions.userId),
    db
      .select({
        id: invites.id,
        label: invites.label,
        createdAt: invites.createdAt,
        expiresAt: invites.expiresAt,
        acceptedAt: invites.acceptedAt,
        revokedAt: invites.revokedAt,
      })
      .from(invites)
      .where(and(isNull(invites.acceptedAt), isNull(invites.revokedAt)))
      .orderBy(desc(invites.createdAt)),
  ]);

  const lastByUser = new Map<string, Date>();
  for (const s of sessionMaxRows) {
    if (s.lastCreated) lastByUser.set(s.userId, s.lastCreated);
  }

  const friends: FriendSummary[] = friendRows.map((f) => ({
    id: f.id,
    name: f.name,
    email: f.email ?? "",
    status: f.status,
    createdAt: f.createdAt.toISOString(),
    lastSessionAt: lastByUser.get(f.id)?.toISOString() ?? null,
  }));

  const pendingInvites: PendingInviteSummary[] = inviteRows
    .filter((inv) => inviteStatus(inv, now) === "pending")
    .map((inv) => ({
      id: inv.id,
      label: inv.label,
      createdAt: inv.createdAt.toISOString(),
      expiresAt: inv.expiresAt ? inv.expiresAt.toISOString() : null,
    }));

  return {
    mailConfigured: isMailConfigured(),
    canSend: canSendCodes(),
    friends,
    pendingInvites,
  };
}

/** Owner: revoke a pending invite link so it can no longer be claimed. */
export async function revokeInvite(id: string, now = new Date()): Promise<{ ok: true }> {
  requireOwner();
  await appDb()
    .update(invites)
    .set({ revokedAt: now })
    .where(and(eq(invites.id, id), isNull(invites.acceptedAt), isNull(invites.revokedAt)));
  return { ok: true };
}

/** Owner: suspend ("revoked") or restore ("active") a friend; suspending clears sessions immediately. */
export async function setFriendStatus(
  userId: string,
  status: UserStatus,
): Promise<{ ok: true } | { ok: false; code: "not_found" }> {
  requireOwner();
  if (userId === OWNER_USER_ID) return { ok: false, code: "not_found" };
  return appDb().transaction(async (tx) => {
    const [updated] = await tx
      .update(users)
      .set({ status })
      .where(and(eq(users.id, userId), eq(users.role, "friend")))
      .returning({ id: users.id });
    if (!updated) return { ok: false, code: "not_found" };
    if (status === "revoked") {
      await tx.delete(sessions).where(eq(sessions.userId, userId));
    }
    return { ok: true };
  });
}

/**
 * Owner: permanently erase all data, settings, sessions, pending login codes, and the account
 * of an invited friend. Irreversible; the friend requires a new invite link to join again.
 */
export async function deleteFriendAccount(
  userId: string,
): Promise<{ ok: true; name: string } | { ok: false; code: "not_found" }> {
  requireOwner();
  if (userId === OWNER_USER_ID) return { ok: false, code: "not_found" };
  return appDb().transaction(async (tx) => {
    const [friend] = await tx
      .select({ id: users.id, name: users.name, email: users.email })
      .from(users)
      .where(and(eq(users.id, userId), eq(users.role, "friend")))
      .for("update");
    if (!friend) return { ok: false, code: "not_found" };

    await wipeData(tx, userId);
    await tx.delete(settings).where(eq(settings.userId, userId));
    await tx.delete(sessions).where(eq(sessions.userId, userId));
    await tx
      .delete(emailCodes)
      .where(
        friend.email
          ? or(eq(emailCodes.userId, userId), eq(emailCodes.email, friend.email))
          : eq(emailCodes.userId, userId),
      );
    await tx
      .update(invites)
      .set({ acceptedUserId: null })
      .where(eq(invites.acceptedUserId, userId));
    await tx.delete(users).where(eq(users.id, userId));
    return { ok: true, name: friend.name };
  });
}

export type InviteLookup =
  | { valid: true; status: "pending"; id: string; label: string; expiresAt: Date | null }
  | { valid: false; status: InviteStatus | "not_found" };

/** Public: look up an invite token without revealing internal hashes or other users. */
export async function lookupInvite(rawToken: string, now = new Date()): Promise<InviteLookup> {
  if (!rawToken || rawToken.length > 200) return { valid: false, status: "not_found" };
  const [row] = await appDb()
    .select({
      id: invites.id,
      label: invites.label,
      acceptedAt: invites.acceptedAt,
      revokedAt: invites.revokedAt,
      expiresAt: invites.expiresAt,
    })
    .from(invites)
    .where(eq(invites.tokenHash, hashToken(rawToken)))
    .limit(1);
  if (!row) return { valid: false, status: "not_found" };
  const status = inviteStatus(row, now);
  if (status !== "pending") return { valid: false, status };
  return { valid: true, status, id: row.id, label: row.label, expiresAt: row.expiresAt };
}

export type CodeSendResult =
  | { ok: true; email: string }
  | {
      ok: false;
      code: "bad_email" | "invalid_invite" | "email_taken" | "many" | "mail_off" | "mail_fail";
    };

/** Public (holding secret invite token): send a 6-digit verification code to claim the invite. */
export async function requestInviteCode(
  rawToken: string,
  rawEmail: string,
  ip: string,
  now = new Date(),
): Promise<CodeSendResult> {
  const email = normalizeEmail(rawEmail);
  if (!isValidEmail(email)) return { ok: false, code: "bad_email" };
  if (
    !sendIpLimit().allow(`inv:${ip}`, now.getTime()) ||
    !sendEmailLimit().allow(`inv:${email}`, now.getTime())
  ) {
    return { ok: false, code: "many" };
  }
  if (!canSendCodes()) return { ok: false, code: "mail_off" };

  const invite = await lookupInvite(rawToken, now);
  if (!invite.valid) return { ok: false, code: "invalid_invite" };

  const db = appDb();
  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  if (existing) return { ok: false, code: "email_taken" };

  const code = generateSixDigitCode();
  const codeId = newId();
  const expiresAt = new Date(now.getTime() + CODE_MINUTES * MINUTE_MS);

  await db.transaction(async (tx) => {
    await tx.delete(emailCodes).where(lt(emailCodes.expiresAt, now));
    await tx
      .update(emailCodes)
      .set({ consumedAt: now })
      .where(
        and(
          eq(emailCodes.email, email),
          eq(emailCodes.purpose, "invite"),
          eq(emailCodes.inviteId, invite.id),
          isNull(emailCodes.consumedAt),
        ),
      );
    await tx.insert(emailCodes).values({
      id: codeId,
      email,
      codeHash: codeHash(email, code),
      purpose: "invite",
      inviteId: invite.id,
      userId: null,
      attempts: 0,
      createdAt: now,
      expiresAt,
    });
  });

  try {
    await sendCodeEmail({ to: email, code, kind: "invite" });
  } catch (error) {
    await db.delete(emailCodes).where(eq(emailCodes.id, codeId));
    console.error("invite mail:", error);
    return { ok: false, code: "mail_fail" };
  }
  return { ok: true, email };
}

export type CodeVerifyResult =
  | { ok: true; token: string }
  | { ok: false; code: "invalid_invite" | "wrong_code" | "expired_code" | "many" | "email_taken" };

/** Public (holding secret invite token): verify 6-digit code, create friend account & session. */
export async function verifyInviteCode(
  rawToken: string,
  rawEmail: string,
  rawCode: string,
  userAgent: string | null,
  ip: string,
  now = new Date(),
): Promise<CodeVerifyResult> {
  if (verifyGuard().blocked(ip, now.getTime())) return { ok: false, code: "many" };
  const email = normalizeEmail(rawEmail);
  const code = normalizeCode(rawCode);
  if (!isValidEmail(email) || !isValidCode(code)) {
    verifyGuard().fail(ip, now.getTime());
    return { ok: false, code: "wrong_code" };
  }

  return appDb().transaction(async (tx) => {
    const [inv] = await tx
      .select()
      .from(invites)
      .where(eq(invites.tokenHash, hashToken(rawToken)))
      .for("update");
    if (!inv || inviteStatus(inv, now) !== "pending") {
      return { ok: false, code: "invalid_invite" };
    }

    const [entry] = await tx
      .select()
      .from(emailCodes)
      .where(
        and(
          eq(emailCodes.email, email),
          eq(emailCodes.purpose, "invite"),
          eq(emailCodes.inviteId, inv.id),
          isNull(emailCodes.consumedAt),
          gt(emailCodes.expiresAt, now),
        ),
      )
      .orderBy(desc(emailCodes.createdAt))
      .limit(1)
      .for("update");

    if (!entry) {
      verifyGuard().fail(ip, now.getTime());
      return { ok: false, code: "expired_code" };
    }
    if (entry.attempts >= CODE_MAX_ATTEMPTS) {
      verifyGuard().fail(ip, now.getTime());
      return { ok: false, code: "many" };
    }

    if (!hashEquals(entry.codeHash, codeHash(email, code))) {
      const nextAttempts = entry.attempts + 1;
      await tx
        .update(emailCodes)
        .set({
          attempts: nextAttempts,
          ...(nextAttempts >= CODE_MAX_ATTEMPTS ? { consumedAt: now } : {}),
        })
        .where(eq(emailCodes.id, entry.id));
      verifyGuard().fail(ip, now.getTime());
      return { ok: false, code: nextAttempts >= CODE_MAX_ATTEMPTS ? "many" : "wrong_code" };
    }

    const [existing] = await tx
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    if (existing) return { ok: false, code: "email_taken" };

    const userId = newId();
    await tx.insert(users).values({
      id: userId,
      email,
      name: inv.label || nameFromEmail(email),
      role: "friend",
      status: "active",
      createdAt: now,
    });
    await tx
      .update(invites)
      .set({ acceptedAt: now, acceptedUserId: userId })
      .where(eq(invites.id, inv.id));
    await tx.update(emailCodes).set({ consumedAt: now }).where(eq(emailCodes.id, entry.id));

    const token = newToken();
    const expiresAt = new Date(now.getTime() + SESSION_DAYS * DAY_MS);
    await tx.insert(sessions).values({
      tokenHash: hashToken(token),
      userId,
      createdAt: now,
      expiresAt,
      userAgent: userAgent ? userAgent.slice(0, 200) : null,
    });

    verifyGuard().success(ip);
    return { ok: true, token };
  });
}

/**
 * Public returning-friend sign-in: sends a 6-digit code ONLY for active invited friends,
 * returning the same neutral success response for unknown or revoked emails (no enumeration).
 */
export async function requestLoginCode(
  rawEmail: string,
  ip: string,
  now = new Date(),
): Promise<
  { ok: true; email: string } | { ok: false; code: "bad_email" | "many" | "mail_off" | "mail_fail" }
> {
  const email = normalizeEmail(rawEmail);
  if (!isValidEmail(email)) return { ok: false, code: "bad_email" };
  if (
    !sendIpLimit().allow(`log:${ip}`, now.getTime()) ||
    !sendEmailLimit().allow(`log:${email}`, now.getTime())
  ) {
    return { ok: false, code: "many" };
  }
  if (!canSendCodes()) return { ok: false, code: "mail_off" };

  const db = appDb();
  const [friend] = await db
    .select({ id: users.id })
    .from(users)
    .where(and(eq(users.email, email), eq(users.role, "friend"), eq(users.status, "active")))
    .limit(1);

  // Unknown or revoked email: do not send mail, but return identical neutral confirmation.
  if (!friend) return { ok: true, email };

  const code = generateSixDigitCode();
  const codeId = newId();
  const expiresAt = new Date(now.getTime() + CODE_MINUTES * MINUTE_MS);

  await db.transaction(async (tx) => {
    await tx.delete(emailCodes).where(lt(emailCodes.expiresAt, now));
    await tx
      .update(emailCodes)
      .set({ consumedAt: now })
      .where(
        and(
          eq(emailCodes.email, email),
          eq(emailCodes.purpose, "login"),
          isNull(emailCodes.consumedAt),
        ),
      );
    await tx.insert(emailCodes).values({
      id: codeId,
      email,
      codeHash: codeHash(email, code),
      purpose: "login",
      inviteId: null,
      userId: friend.id,
      attempts: 0,
      createdAt: now,
      expiresAt,
    });
  });

  try {
    await sendCodeEmail({ to: email, code, kind: "login" });
  } catch (error) {
    await db.delete(emailCodes).where(eq(emailCodes.id, codeId));
    console.error("login mail:", error);
    return { ok: false, code: "mail_fail" };
  }
  return { ok: true, email };
}

/** Public returning-friend sign-in: verify 6-digit code and issue a 1-year session. */
export async function verifyLoginCode(
  rawEmail: string,
  rawCode: string,
  userAgent: string | null,
  ip: string,
  now = new Date(),
): Promise<
  { ok: true; token: string } | { ok: false; code: "wrong_code" | "expired_code" | "many" }
> {
  if (verifyGuard().blocked(ip, now.getTime())) return { ok: false, code: "many" };
  const email = normalizeEmail(rawEmail);
  const code = normalizeCode(rawCode);
  if (!isValidEmail(email) || !isValidCode(code)) {
    verifyGuard().fail(ip, now.getTime());
    return { ok: false, code: "wrong_code" };
  }

  return appDb().transaction(async (tx) => {
    const [friend] = await tx
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.email, email), eq(users.role, "friend"), eq(users.status, "active")))
      .limit(1);

    const [entry] = await tx
      .select()
      .from(emailCodes)
      .where(
        and(
          eq(emailCodes.email, email),
          eq(emailCodes.purpose, "login"),
          isNull(emailCodes.consumedAt),
          gt(emailCodes.expiresAt, now),
        ),
      )
      .orderBy(desc(emailCodes.createdAt))
      .limit(1)
      .for("update");

    if (!friend || !entry) {
      verifyGuard().fail(ip, now.getTime());
      return { ok: false, code: "wrong_code" };
    }
    if (entry.attempts >= CODE_MAX_ATTEMPTS) {
      verifyGuard().fail(ip, now.getTime());
      return { ok: false, code: "many" };
    }

    if (!hashEquals(entry.codeHash, codeHash(email, code))) {
      const nextAttempts = entry.attempts + 1;
      await tx
        .update(emailCodes)
        .set({
          attempts: nextAttempts,
          ...(nextAttempts >= CODE_MAX_ATTEMPTS ? { consumedAt: now } : {}),
        })
        .where(eq(emailCodes.id, entry.id));
      verifyGuard().fail(ip, now.getTime());
      return { ok: false, code: nextAttempts >= CODE_MAX_ATTEMPTS ? "many" : "wrong_code" };
    }

    await tx.update(emailCodes).set({ consumedAt: now }).where(eq(emailCodes.id, entry.id));
    const token = newToken();
    const expiresAt = new Date(now.getTime() + SESSION_DAYS * DAY_MS);
    await tx.insert(sessions).values({
      tokenHash: hashToken(token),
      userId: friend.id,
      createdAt: now,
      expiresAt,
      userAgent: userAgent ? userAgent.slice(0, 200) : null,
    });

    verifyGuard().success(ip);
    return { ok: true, token };
  });
}
