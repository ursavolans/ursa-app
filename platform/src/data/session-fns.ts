// Current authenticated account identity for UI role gating (#526).
import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import type { UserRole } from "~/lib/invites";
import { currentSession } from "~/server/auth-context";

export type CurrentAccount = {
  role: UserRole;
  email: string | null;
  name: string;
};

export const currentAccountFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<CurrentAccount> => {
    const s = currentSession();
    return { role: s.role, email: s.email, name: s.name };
  },
);

export const currentAccountQuery = queryOptions({
  queryKey: ["current-account"] as const,
  queryFn: () => currentAccountFn(),
  staleTime: Infinity,
  retry: false,
});
