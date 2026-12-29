// Per-user data isolation, invite lifecycle, soft revocation, and account deletion (#526).
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { eq, like } from "drizzle-orm";
import { appDb } from "~/db/client";
import {
  diary,
  emailCodes,
  invites,
  photos,
  sessions,
  settings,
  shoppingItems,
  tasks,
  users,
} from "~/db/schema";
import { createSession, sessionOf } from "./auth";
import { type AuthSession, OWNER_USER_ID, runWithSession } from "./auth-context";
import { getDayPhoto, saveDayPhoto } from "./day-photos";
import {
  createInvite,
  deleteFriendAccount,
  listFriendsAndInvites,
  lookupInvite,
  requestInviteCode,
  requestLoginCode,
  revokeInvite,
  setFriendStatus,
  verifyInviteCode,
  verifyLoginCode,
} from "./invites";
import { listRecords, removeRecord, saveRecord } from "./records";
import { getShoppingPhoto, saveShoppingPhoto } from "./shopping-photos";
import { readSkin } from "./skin";
import { importDump, loadSnapshot, summarize, wipeAll } from "./snapshot";

const OWNER: AuthSession = { userId: OWNER_USER_ID, role: "owner", email: null, name: "Owner" };
const PREFIX = "iso-test-526-";
const TEST_DAY = "2026-12-18";

let captureDir = "";
let captureFile = "";
let prevCapture: string | undefined;
const friendEmails = ["friend-iso-a@example.com", "friend-iso-b@example.com"];
const createdInviteIds: string[] = [];

function lastCapturedCode(to: string): string {
  const lines = readFileSync(captureFile, "utf8")
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((l) => JSON.parse(l) as { to: string; code: string });
  const hit = lines.filter((m) => m.to === to).at(-1);
  if (!hit) throw new Error(`No captured email for ${to}`);
  return hit.code;
}

async function cleanup() {
  const db = appDb();
  for (const email of friendEmails) {
    const [u] = await db.select({ id: users.id }).from(users).where(eq(users.email, email));
    if (u) {
      await runWithSession(OWNER, () => deleteFriendAccount(u.id));
    }
    await db.delete(emailCodes).where(eq(emailCodes.email, email));
  }
  for (const id of createdInviteIds) {
    await db.delete(emailCodes).where(eq(emailCodes.inviteId, id));
    await db.delete(invites).where(eq(invites.id, id));
  }
  // Hard-delete owner's test records created by this suite so repeated runs stay idempotent
  await db.delete(tasks).where(like(tasks.id, `${PREFIX}%`));
  await db.delete(shoppingItems).where(like(shoppingItems.id, `${PREFIX}%`));
  await db.delete(diary).where(eq(diary.id, TEST_DAY));
  await db.delete(photos).where(like(photos.id, `${PREFIX}%`));
}

beforeAll(async () => {
  captureDir = mkdtempSync(join(tmpdir(), "ursa-mail-"));
  captureFile = join(captureDir, "mail.jsonl");
  prevCapture = process.env.URSA_MAIL_CAPTURE_FILE;
  process.env.URSA_MAIL_CAPTURE_FILE = captureFile;
  await cleanup();
});

afterAll(async () => {
  await cleanup();
  if (prevCapture === undefined) delete process.env.URSA_MAIL_CAPTURE_FILE;
  else process.env.URSA_MAIL_CAPTURE_FILE = prevCapture;
  if (captureDir) rmSync(captureDir, { recursive: true, force: true });
});

describe("friend access and strict per-user isolation (#526)", () => {
  test("invite onboarding, strict isolation, composite keys, backups, revoke, and permanent delete", async () => {
    // 1. Owner creates an invite link
    const inv = await runWithSession(OWNER, () => createInvite("Anna", "https://ursa.example"));
    createdInviteIds.push(inv.id);
    const rawToken = inv.url.split("/invite/")[1]!;
    expect((await lookupInvite(rawToken)).valid).toBe(true);

    // 2. Friend claims invite with 6-digit email code
    const sendRes = await requestInviteCode(rawToken, friendEmails[0]!, "127.0.0.10");
    expect(sendRes).toEqual({ ok: true, email: friendEmails[0]! });
    const code = lastCapturedCode(friendEmails[0]!);

    const wrong = await verifyInviteCode(
      rawToken,
      friendEmails[0]!,
      "000000",
      "test",
      "127.0.0.10",
    );
    expect(wrong.ok).toBe(false);

    const verified = await verifyInviteCode(rawToken, friendEmails[0]!, code, "test", "127.0.0.10");
    expect(verified.ok).toBe(true);
    if (!verified.ok) throw new Error("expected verified");

    const friendSession = await sessionOf(verified.token);
    expect(friendSession?.role).toBe("friend");
    expect(friendSession?.email).toBe(friendEmails[0]!);
    if (!friendSession) throw new Error("expected friend session");

    // Invite link cannot be reused
    const reused = await lookupInvite(rawToken);
    expect(reused).toEqual({ valid: false, status: "accepted" });

    // Non-owner cannot manage friends or invites
    await expect(runWithSession(friendSession, () => listFriendsAndInvites())).rejects.toThrow(
      "forbidden",
    );
    await expect(
      runWithSession(friendSession, () => createInvite("Hacker", "https://ursa.example")),
    ).rejects.toThrow("forbidden");

    // 3. Owner and Friend write isolated data including shared deterministic keys (diary, settings)
    const ownerTaskId = `${PREFIX}owner-task`;
    const friendTaskId = `${PREFIX}friend-task`;
    const ownerPhotoId = `${PREFIX}owner-photo`;
    const friendPhotoId = `${PREFIX}friend-photo`;

    await runWithSession(OWNER, async () => {
      const t = await saveRecord("tasks", { id: ownerTaskId, title: "Owner secret task" }, null);
      expect(t.ok).toBe(true);
      await saveRecord("settings", { id: "main", theme: "frosted" }, null);
      await saveDayPhoto(TEST_DAY, { id: ownerPhotoId, data: "data:image/jpeg;base64,OWNER==" });
      await saveShoppingPhoto(`${PREFIX}owner-sp`, "data:image/jpeg;base64,OWNERSP==");
    });

    await runWithSession(friendSession, async () => {
      const t = await saveRecord("tasks", { id: friendTaskId, title: "Friend own task" }, null);
      expect(t.ok).toBe(true);
      await saveRecord("settings", { id: "main", theme: "atlas" }, null);
      await saveDayPhoto(TEST_DAY, { id: friendPhotoId, data: "data:image/jpeg;base64,FRIEND==" });
      await saveShoppingPhoto(`${PREFIX}friend-sp`, "data:image/jpeg;base64,FRIENDSP==");
    });

    // Verify zero cross-visibility
    await runWithSession(friendSession, async () => {
      const friendTasks = await listRecords("tasks");
      expect(friendTasks.map((t) => t.id)).toEqual([friendTaskId]);
      expect("userId" in friendTasks[0]!).toBe(false);
      expect(await readSkin()).toBe("atlas");
      expect(await getDayPhoto(ownerPhotoId)).toBeNull();
      expect(await getDayPhoto(friendPhotoId)).toBe("data:image/jpeg;base64,FRIEND==");
      expect(await getShoppingPhoto(`${PREFIX}owner-sp`)).toBeNull();
      expect(await getShoppingPhoto(`${PREFIX}friend-sp`)).toBe(
        "data:image/jpeg;base64,FRIENDSP==",
      );

      // Cannot overwrite or delete owner's record by ID
      const tamperSave = await saveRecord(
        "tasks",
        { id: ownerTaskId, title: "Hijacked" },
        new Date(Date.now() + 60_000),
      );
      expect(tamperSave).toEqual({ ok: false, code: "not_found" });
      const tamperDel = await removeRecord("tasks", ownerTaskId, new Date(Date.now() + 60_000));
      expect(tamperDel).toEqual({ ok: false, code: "not_found" });
    });

    await runWithSession(OWNER, async () => {
      const ownerTasks = await listRecords("tasks");
      expect(ownerTasks.some((t) => t.id === ownerTaskId)).toBe(true);
      expect(ownerTasks.some((t) => t.id === friendTaskId)).toBe(false);
      expect(await readSkin()).toBe("frosted");
      expect(await getDayPhoto(ownerPhotoId)).toBe("data:image/jpeg;base64,OWNER==");
      expect(await getDayPhoto(friendPhotoId)).toBeNull();
    });

    // 4. Friend backup export/import/wipe are strictly isolated and cannot overwrite owner IDs
    const friendSnap = await runWithSession(friendSession, () => loadSnapshot(appDb()));
    expect(friendSnap.data.tasks?.map((t) => t.id)).toEqual([friendTaskId]);

    const maliciousDump = {
      schemaVersion: 2,
      exportedAt: new Date().toISOString(),
      data: {
        tasks: [
          {
            id: ownerTaskId,
            title: "Overwritten via backup",
            createdAt: new Date().toISOString(),
            updatedAt: new Date(Date.now() + 60_000).toISOString(),
            deletedAt: null,
          },
        ],
      },
    };
    await runWithSession(friendSession, () => importDump(maliciousDump));
    await runWithSession(OWNER, async () => {
      const ownerTasks = await listRecords("tasks");
      expect(ownerTasks.find((t) => t.id === ownerTaskId)?.title).toBe("Owner secret task");
    });

    // Friend wipe leaves owner untouched
    const ownerCountBefore = await runWithSession(OWNER, () => summarize(appDb()));
    await runWithSession(friendSession, () => wipeAll());
    expect((await runWithSession(friendSession, () => summarize(appDb()))).records).toBe(0);
    const ownerCountAfter = await runWithSession(OWNER, () => summarize(appDb()));
    expect(ownerCountAfter.records).toBe(ownerCountBefore.records);

    // 5. Soft revoke immediately terminates sessions; restore allows returning login by email code
    await runWithSession(OWNER, () => setFriendStatus(friendSession.userId, "revoked"));
    expect(await sessionOf(verified.token)).toBeNull();

    // Unknown email returns neutral ok:true without sending an email
    const beforeMailLen = readFileSync(captureFile, "utf8").length;
    const unknownLogin = await requestLoginCode("nobody@example.com", "127.0.0.11");
    expect(unknownLogin).toEqual({ ok: true, email: "nobody@example.com" });
    expect(readFileSync(captureFile, "utf8").length).toBe(beforeMailLen);

    // Revoked friend also gets neutral ok:true with no mail sent
    const revokedLogin = await requestLoginCode(friendEmails[0]!, "127.0.0.12");
    expect(revokedLogin).toEqual({ ok: true, email: friendEmails[0]! });
    expect(readFileSync(captureFile, "utf8").length).toBe(beforeMailLen);

    // Restore friend -> returning login succeeds
    await runWithSession(OWNER, () => setFriendStatus(friendSession.userId, "active"));
    const restoredReq = await requestLoginCode(friendEmails[0]!, "127.0.0.13");
    expect(restoredReq).toEqual({ ok: true, email: friendEmails[0]! });
    const loginCode = lastCapturedCode(friendEmails[0]!);
    const loginRes = await verifyLoginCode(friendEmails[0]!, loginCode, "safari", "127.0.0.13");
    expect(loginRes.ok).toBe(true);
    if (!loginRes.ok) throw new Error("expected login ok");
    expect((await sessionOf(loginRes.token))?.userId).toBe(friendSession.userId);

    // Re-add a friend task, then permanently delete friend account
    await runWithSession(friendSession, () =>
      saveRecord("tasks", { id: `${PREFIX}friend-final`, title: "To be deleted" }, null),
    );
    const deleted = await runWithSession(OWNER, () => deleteFriendAccount(friendSession.userId));
    expect(deleted).toEqual({ ok: true, name: "Anna" });

    // Session is gone, settings & records are gone, user row is gone, owner data stays intact
    expect(await sessionOf(loginRes.token)).toBeNull();
    const [remainingUser] = await appDb()
      .select()
      .from(users)
      .where(eq(users.id, friendSession.userId));
    expect(remainingUser).toBeUndefined();
    const [remainingSettings] = await appDb()
      .select()
      .from(settings)
      .where(eq(settings.userId, friendSession.userId));
    expect(remainingSettings).toBeUndefined();
    const remainingSessions = await appDb()
      .select()
      .from(sessions)
      .where(eq(sessions.userId, friendSession.userId));
    expect(remainingSessions).toHaveLength(0);

    // Owner's task and settings are still intact
    await runWithSession(OWNER, async () => {
      const ownerTasks = await listRecords("tasks");
      expect(ownerTasks.find((t) => t.id === ownerTaskId)?.title).toBe("Owner secret task");
      expect(await readSkin()).toBe("frosted");
    });

    // Pending invite revocation works
    const inv2 = await runWithSession(OWNER, () => createInvite("Boris", "https://ursa.example"));
    createdInviteIds.push(inv2.id);
    const tok2 = inv2.url.split("/invite/")[1]!;
    await runWithSession(OWNER, () => revokeInvite(inv2.id));
    expect(await lookupInvite(tok2)).toEqual({ valid: false, status: "revoked" });

    // Owner session still creates cleanly
    const ownerToken = await createSession("test-owner");
    expect((await sessionOf(ownerToken))?.role).toBe("owner");
  });
});
