// Owner-only server functions for friend invites and access control (#526).
import { createMiddleware, createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { recordId } from "~/data/collections";
import { requireOwner } from "~/server/auth-context";
import {
  createInvite,
  deleteFriendAccount,
  listFriendsAndInvites,
  revokeInvite,
  setFriendStatus,
} from "~/server/invites";

const shortErrors = createMiddleware({ type: "function" }).server(async ({ next }) => {
  try {
    return await next();
  } catch (e) {
    if (e instanceof z.ZodError) throw new Error("invalid");
    if (e instanceof Error && e.message === "forbidden") throw e;
    console.error("friends:", e);
    throw new Error("server_error");
  }
});

function resolveOrigin(clientOrigin: string): string {
  const configured = process.env.URSA_URL?.trim();
  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {}
  }
  try {
    const parsed = new URL(clientOrigin);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") return parsed.origin;
  } catch {}
  return "http://localhost:3000";
}

export const listFriendsFn = createServerFn({ method: "GET" })
  .middleware([shortErrors])
  .handler(async () => {
    requireOwner();
    return listFriendsAndInvites();
  });

export const createInviteFn = createServerFn({ method: "POST" })
  .middleware([shortErrors])
  .validator(
    z
      .object({
        label: z.string().max(80).default(""),
        origin: z.string().max(300).default(""),
      })
      .strict(),
  )
  .handler(async ({ data }) => {
    requireOwner();
    return createInvite(data.label, resolveOrigin(data.origin));
  });

export const revokeInviteFn = createServerFn({ method: "POST" })
  .middleware([shortErrors])
  .validator(z.object({ id: recordId }).strict())
  .handler(async ({ data }) => {
    requireOwner();
    return revokeInvite(data.id);
  });

export const setFriendStatusFn = createServerFn({ method: "POST" })
  .middleware([shortErrors])
  .validator(
    z
      .object({
        userId: recordId,
        status: z.enum(["active", "revoked"]),
      })
      .strict(),
  )
  .handler(async ({ data }) => {
    requireOwner();
    return setFriendStatus(data.userId, data.status);
  });

export const deleteFriendFn = createServerFn({ method: "POST" })
  .middleware([shortErrors])
  .validator(z.object({ userId: recordId }).strict())
  .handler(async ({ data }) => {
    requireOwner();
    return deleteFriendAccount(data.userId);
  });
