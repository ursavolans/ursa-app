// Connected agents — for Settings and the OAuth consent page (#177).
// Strictly owner-only (#526): invited friends cannot view or manage agent connections.
import { createMiddleware, createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { recordId } from "~/data/collections";
import { requireOwner } from "~/server/auth-context";
import { clientName, listConnections, revokeConnection } from "~/server/connections";
import { oauthConfig } from "~/server/oauth";

const shortErrors = createMiddleware({ type: "function" }).server(async ({ next }) => {
  try {
    return await next();
  } catch (e) {
    if (e instanceof z.ZodError) throw new Error("invalid");
    if (e instanceof Error && e.message === "forbidden") throw e;
    console.error("connections:", e);
    throw new Error("server_error");
  }
});

/** `address` is null while no agent OAuth secret is configured on the server. */
export const listConnectionsFn = createServerFn({ method: "GET" })
  .middleware([shortErrors])
  .handler(async () => {
    requireOwner();
    return {
      address: oauthConfig()?.resource ?? null,
      connections: await listConnections(),
    };
  });

export const revokeConnectionFn = createServerFn({ method: "POST" })
  .middleware([shortErrors])
  .validator(z.object({ id: recordId }).strict())
  .handler(({ data }) => {
    requireOwner();
    return revokeConnection(data.id);
  });

export const consentClientFn = createServerFn({ method: "GET" })
  .middleware([shortErrors])
  .validator(z.object({ clientId: z.string().max(2048) }).strict())
  .handler(({ data }) => {
    requireOwner();
    return clientName(data.clientId);
  });
