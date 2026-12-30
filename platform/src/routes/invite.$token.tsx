// Public invite onboarding screen (#526): friend enters email, receives 6-digit code,
// verifies it, and enters their own isolated Ursa space. Plain HTML POST (CSRF-protected).
import { createFileRoute } from "@tanstack/react-router";
import { createIsomorphicFn } from "@tanstack/react-start";
import { useEffect, useRef } from "react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/field";
import { useKeyboard } from "~/components/ui/use-keyboard";
import { isValidEmail, normalizeEmail } from "~/lib/invites";
import { isHttps, sessionCookie } from "~/server/auth";
import { type InviteLookup, requestInviteCode, verifyInviteCode } from "~/server/invites";
import { clientIp } from "~/server/login-guard";

const MESSAGES = {
  bad_email: "Enter a valid email address.",
  email_taken: "This email already has an account. Use Sign in with email instead.",
  wrong_code: "Incorrect code. Check the 6 digits and try again.",
  expired_code: "Code expired. Request a new code.",
  many: "Too many attempts. Wait 15 minutes.",
  mail_off: "Email sign-in is not configured on this server yet.",
  mail_fail: "Could not send the code. Try again.",
  invalid_invite: "This invite link is no longer valid.",
  fail: "Something went wrong. Try again.",
} as const;
type MessageCode = keyof typeof MESSAGES;

const MAX_BODY = 10_000;
const FAIL_PAUSE_MS = 600;

function backTo(
  token: string,
  params: { step?: "code"; email?: string; e?: MessageCode },
): Response {
  const sp = new URLSearchParams();
  if (params.step) sp.set("step", params.step);
  if (params.email) sp.set("email", params.email);
  if (params.e) sp.set("e", params.e);
  const qs = sp.toString();
  const base = `/invite/${encodeURIComponent(token)}`;
  return new Response(null, {
    status: 303,
    headers: { Location: qs ? `${base}?${qs}` : base, "Cache-Control": "no-store" },
  });
}

const loadInviteState = createIsomorphicFn()
  .server(async (token: string): Promise<InviteLookup> => {
    const { lookupInvite: lookup } = await import("~/server/invites");
    return lookup(token);
  })
  .client(async (): Promise<InviteLookup> => ({ valid: false, status: "not_found" }));

function invalidCopy(status: string): string {
  if (status === "accepted") return "This invite link has already been used.";
  if (status === "expired") return "This invite link has expired.";
  if (status === "revoked") return "This invite link has been revoked.";
  return "This invite link is no longer valid.";
}

export const Route = createFileRoute("/invite/$token")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { step?: "code"; email?: string; e?: MessageCode } => {
    const email = typeof search.email === "string" ? normalizeEmail(search.email) : undefined;
    return {
      step: search.step === "code" && email && isValidEmail(email) ? "code" : undefined,
      email: email && isValidEmail(email) ? email : undefined,
      e:
        typeof search.e === "string" && search.e in MESSAGES
          ? (search.e as MessageCode)
          : undefined,
    };
  },
  loader: async ({ params }) => ({
    invite: await loadInviteState(params.token),
  }),
  head: () => ({
    meta: [{ title: "Join Ursa Life" }],
  }),
  server: {
    handlers: {
      POST: async ({ request, params }) => {
        const token = params.token;
        if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY) {
          return backTo(token, { e: "fail" });
        }
        let form: FormData;
        try {
          form = await request.formData();
        } catch {
          return backTo(token, { e: "fail" });
        }

        const intent = String(form.get("intent") ?? "request_code");
        const email = normalizeEmail(String(form.get("email") ?? ""));
        const ip = clientIp(request);

        if (intent === "verify_code") {
          const code = String(form.get("code") ?? "");
          const res = await verifyInviteCode(
            token,
            email,
            code,
            request.headers.get("user-agent"),
            ip,
          );
          if (!res.ok) {
            await new Promise((r) => setTimeout(r, FAIL_PAUSE_MS));
            if (res.code === "invalid_invite") return backTo(token, { e: "invalid_invite" });
            if (res.code === "email_taken") return backTo(token, { e: "email_taken" });
            return backTo(token, {
              step: isValidEmail(email) ? "code" : undefined,
              email: isValidEmail(email) ? email : undefined,
              e: res.code,
            });
          }
          return new Response(null, {
            status: 303,
            headers: {
              Location: "/",
              "Set-Cookie": sessionCookie(res.token, isHttps(request)),
              "Cache-Control": "no-store",
            },
          });
        }

        const sent = await requestInviteCode(token, email, ip);
        if (!sent.ok) {
          return backTo(token, {
            email: isValidEmail(email) ? email : undefined,
            e: sent.code,
          });
        }
        return backTo(token, { step: "code", email: sent.email });
      },
    },
  },
  component: InvitePage,
});

function InvitePage() {
  const { token } = Route.useParams();
  const { step, email, e } = Route.useSearch();
  const { invite } = Route.useLoaderData();
  const inputRef = useRef<HTMLInputElement>(null);

  useKeyboard(true);

  useEffect(() => {
    if (!invite.valid) return;
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      inputRef.current?.focus();
    }
  }, [invite.valid, step]);

  const actionUrl = `/invite/${encodeURIComponent(token)}`;

  return (
    <main data-slot="auth-screen">
      <div data-slot="auth-bg" aria-hidden="true">
        <i data-slot="auth-shore" />
      </div>
      <div data-slot="auth-col">
        <div data-slot="auth-mark" aria-hidden="true">
          <i data-slot="auth-mark-bear" />
          <i data-slot="auth-mark-stars" />
        </div>
        <h1 data-slot="auth-title">Ursa Life</h1>

        {!invite.valid ? (
          <div data-slot="auth-card">
            <p data-slot="auth-sub">{invalidCopy(invite.status)}</p>
            <p data-slot="auth-info">
              Ask the owner for a new invite link, or sign in if you already joined.
            </p>
            <Button asChild variant="ghost">
              <a href="/login?mode=email">Go to Sign in</a>
            </Button>
          </div>
        ) : step === "code" && email ? (
          <div data-slot="auth-card">
            <p data-slot="auth-sub">Enter your 6-digit code</p>
            <p data-slot="auth-info">We sent a code to {email}.</p>
            <form method="post" action={actionUrl}>
              <input type="hidden" name="intent" value="verify_code" />
              <input type="hidden" name="email" value={email} />
              <Input
                ref={inputRef}
                type="text"
                name="code"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={10}
                placeholder="000000"
                aria-label="6-digit code"
                aria-invalid={e ? true : undefined}
                data-code=""
                required
              />
              {e ? (
                <p data-slot="auth-error" role="alert">
                  {MESSAGES[e]}
                </p>
              ) : null}
              <Button type="submit">Verify &amp; enter</Button>
            </form>
            <div data-slot="auth-links">
              <form method="post" action={actionUrl}>
                <input type="hidden" name="intent" value="request_code" />
                <input type="hidden" name="email" value={email} />
                <button type="submit" data-slot="auth-switch">
                  Resend code
                </button>
              </form>
              <a href={actionUrl} data-slot="auth-switch">
                Use another email
              </a>
            </div>
          </div>
        ) : (
          <form method="post" action={actionUrl} data-slot="auth-card">
            <input type="hidden" name="intent" value="request_code" />
            <p data-slot="auth-sub">
              {invite.label ? `Welcome, ${invite.label}` : "You’ve been invited to Ursa Life"}
            </p>
            <p data-slot="auth-info">
              Enter your email to receive a 6-digit code and open your private space.
            </p>
            <Input
              ref={inputRef}
              type="email"
              name="email"
              defaultValue={email ?? ""}
              placeholder="Email"
              aria-label="Email"
              autoComplete="email"
              aria-invalid={e ? true : undefined}
              required
            />
            {e ? (
              <p data-slot="auth-error" role="alert">
                {MESSAGES[e]}
              </p>
            ) : null}
            <Button type="submit">Send code</Button>
            {e === "email_taken" ? (
              <div data-slot="auth-links">
                <a href="/login?mode=email" data-slot="auth-switch">
                  Sign in with email
                </a>
              </div>
            ) : null}
          </form>
        )}
      </div>
    </main>
  );
}
