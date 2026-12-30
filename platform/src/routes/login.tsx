// Sign-in screen (#661, #526): Bear constellation over the lake (Frosted) or engraved Bear (Atlas).
// Default view is owner password sign-in unchanged; a quiet "Sign in with email" switch lets
// already-invited active friends sign in with a 6-digit email code (no open registration).
import { createFileRoute } from "@tanstack/react-router";
import { createIsomorphicFn } from "@tanstack/react-start";
import { useEffect, useRef } from "react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/field";
import { useKeyboard } from "~/components/ui/use-keyboard";
import { safeNext } from "~/lib/auth-redirect";
import { isValidEmail, normalizeEmail } from "~/lib/invites";
import {
  configuredPassword,
  createSession,
  isHttps,
  passwordMatches,
  sessionCookie,
} from "~/server/auth";
import { requestLoginCode, verifyLoginCode } from "~/server/invites";
import { clientIp, loginGuard } from "~/server/login-guard";

const MESSAGES = {
  wrong: "Incorrect password.",
  many: "Too many attempts. Wait 15 minutes.",
  fail: "Something went wrong. Try again.",
  off: "Sign-in is not configured: no password on the server.",
  bad_email: "Enter a valid email address.",
  wrong_code: "Incorrect or expired code. Try again.",
  expired_code: "Code expired. Request a new code.",
  mail_off: "Email sign-in is not configured on this server yet.",
  mail_fail: "Could not send the code. Try again.",
} as const;
type MessageCode = keyof typeof MESSAGES;

const MAX_BODY = 10_000;
const FAIL_PAUSE_MS = 800;

function loginUrl(params: {
  e?: MessageCode;
  next?: string;
  mode?: "email";
  step?: "code";
  email?: string;
}): string {
  const sp = new URLSearchParams();
  if (params.mode) sp.set("mode", params.mode);
  if (params.step) sp.set("step", params.step);
  if (params.email) sp.set("email", params.email);
  if (params.e) sp.set("e", params.e);
  if (params.next) sp.set("next", params.next);
  const qs = sp.toString();
  return qs ? `/login?${qs}` : "/login";
}

function back(params: Parameters<typeof loginUrl>[0]): Response {
  return new Response(null, {
    status: 303,
    headers: { Location: loginUrl(params), "Cache-Control": "no-store" },
  });
}

// Runs directly during SSR without calling a protected serverFn endpoint.
const isSignInConfigured = createIsomorphicFn()
  .server(async () => Boolean((await import("~/server/auth")).configuredPassword()))
  .client(() => true);

export const Route = createFileRoute("/login")({
  validateSearch: (
    search: Record<string, unknown>,
  ): {
    e?: MessageCode;
    next?: string;
    mode?: "email";
    step?: "code";
    email?: string;
  } => {
    const email = typeof search.email === "string" ? normalizeEmail(search.email) : undefined;
    const validEmail = email && isValidEmail(email) ? email : undefined;
    const mode = search.mode === "email" ? "email" : undefined;
    return {
      e:
        typeof search.e === "string" && search.e in MESSAGES
          ? (search.e as MessageCode)
          : undefined,
      next: safeNext(search.next),
      mode,
      step: mode === "email" && search.step === "code" && validEmail ? "code" : undefined,
      email: validEmail,
    };
  },
  loader: async () => ({ configured: await isSignInConfigured() }),
  head: () => ({
    meta: [{ title: "Ursa Life" }],
  }),
  server: {
    handlers: {
      POST: async ({ request }) => {
        const ip = clientIp(request);
        const next = safeNext(new URL(request.url).searchParams.get("next"));

        if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY) {
          return back({ e: "fail", next });
        }
        let form: FormData;
        try {
          form = await request.formData();
        } catch {
          return back({ e: "fail", next });
        }

        const intent = String(form.get("intent") ?? "password");

        // Returning friend: request 6-digit login code
        if (intent === "request_code") {
          const email = normalizeEmail(String(form.get("email") ?? ""));
          const sent = await requestLoginCode(email, ip);
          if (!sent.ok) {
            return back({
              mode: "email",
              email: isValidEmail(email) ? email : undefined,
              e: sent.code,
              next,
            });
          }
          return back({ mode: "email", step: "code", email: sent.email, next });
        }

        // Returning friend: verify 6-digit login code
        if (intent === "verify_code") {
          const email = normalizeEmail(String(form.get("email") ?? ""));
          const code = String(form.get("code") ?? "");
          const res = await verifyLoginCode(email, code, request.headers.get("user-agent"), ip);
          if (!res.ok) {
            await new Promise((r) => setTimeout(r, FAIL_PAUSE_MS));
            return back({
              mode: "email",
              step: isValidEmail(email) ? "code" : undefined,
              email: isValidEmail(email) ? email : undefined,
              e: res.code,
              next,
            });
          }
          return new Response(null, {
            status: 303,
            headers: {
              Location: next ?? "/",
              "Set-Cookie": sessionCookie(res.token, isHttps(request)),
              "Cache-Control": "no-store",
            },
          });
        }

        // Default: owner password sign-in (unchanged)
        if (loginGuard().blocked(ip)) return back({ e: "many", next });

        const expected = configuredPassword();
        if (!expected) {
          console.error(
            "URSA_PASSWORD is not set or shorter than 10 characters — sign-in is disabled.",
          );
          return back({ e: "off", next });
        }

        const rawPassword = form.get("password");
        const password = typeof rawPassword === "string" ? rawPassword : "";

        if (!passwordMatches(password, expected)) {
          loginGuard().fail(ip);
          await new Promise((r) => setTimeout(r, FAIL_PAUSE_MS));
          return back({ e: "wrong", next });
        }

        loginGuard().success(ip);
        const token = await createSession(request.headers.get("user-agent"));
        return new Response(null, {
          status: 303,
          headers: {
            Location: next ?? "/",
            "Set-Cookie": sessionCookie(token, isHttps(request)),
            "Cache-Control": "no-store",
          },
        });
      },
    },
  },
  component: LoginPage,
});

function LoginPage() {
  const { e, next, mode, step, email } = Route.useSearch();
  const { configured } = Route.useLoaderData();
  const inputRef = useRef<HTMLInputElement>(null);
  const isEmail = mode === "email";
  const disabled = !isEmail && (!configured || e === "off");
  const code: MessageCode | undefined = !isEmail && !configured ? "off" : e;

  useKeyboard(true);

  // Open keyboard automatically only on desktop pointers; on phones wait for a tap.
  useEffect(() => {
    if (disabled) return;
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      inputRef.current?.focus();
    }
  }, [disabled, mode, step]);

  const formAction = next ? `/login?next=${encodeURIComponent(next)}` : "/login";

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

        {isEmail && step === "code" && email ? (
          <div data-slot="auth-card">
            <p data-slot="auth-sub">Enter your 6-digit code</p>
            <p data-slot="auth-info">
              If {email} has an active invite, we sent a sign-in code there.
            </p>
            <form method="post" action={formAction}>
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
                aria-invalid={code ? true : undefined}
                data-code=""
                required
              />
              {code ? (
                <p data-slot="auth-error" role="alert">
                  {MESSAGES[code]}
                </p>
              ) : null}
              <Button type="submit">Sign in</Button>
            </form>
            <div data-slot="auth-links">
              <a href={loginUrl({ mode: "email", next })} data-slot="auth-switch">
                Use another email
              </a>
              <a href={loginUrl({ next })} data-slot="auth-switch">
                Sign in with password
              </a>
            </div>
          </div>
        ) : isEmail ? (
          <form method="post" action={formAction} data-slot="auth-card">
            <input type="hidden" name="intent" value="request_code" />
            <p data-slot="auth-sub">Sign in with email</p>
            <p data-slot="auth-info">For invited friends. We’ll send a 6-digit sign-in code.</p>
            <Input
              ref={inputRef}
              type="email"
              name="email"
              defaultValue={email ?? ""}
              placeholder="Email"
              aria-label="Email"
              autoComplete="email"
              aria-invalid={code ? true : undefined}
              required
            />
            {code ? (
              <p data-slot="auth-error" role="alert">
                {MESSAGES[code]}
              </p>
            ) : null}
            <Button type="submit">Send code</Button>
            <div data-slot="auth-links">
              <a href={loginUrl({ next })} data-slot="auth-switch">
                Sign in with password
              </a>
            </div>
          </form>
        ) : (
          <form method="post" action={formAction} data-slot="auth-card">
            <Input
              ref={inputRef}
              type="password"
              name="password"
              placeholder="Password"
              aria-label="Password"
              autoComplete="current-password"
              aria-invalid={code ? true : undefined}
              disabled={disabled}
              required
            />
            {code ? (
              <p data-slot="auth-error" role="alert">
                {MESSAGES[code]}
              </p>
            ) : null}
            <Button type="submit" disabled={disabled}>
              Sign in
            </Button>
            <div data-slot="auth-links">
              <a href={loginUrl({ mode: "email", next })} data-slot="auth-switch">
                Sign in with email
              </a>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
