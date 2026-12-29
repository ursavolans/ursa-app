// Global rules for every server request: cross-site origins cannot mutate state (CSRF),
// only login and invite onboarding routes are accessible while signed out, and every
// authenticated request runs inside its resolved user session context (#526).
import {
  type CustomFetch,
  createCsrfMiddleware,
  createMiddleware,
  createStart,
} from "@tanstack/react-start";
import { heldWhileLeaving } from "~/lib/app-version";
import { loginLocation } from "~/lib/auth-redirect";
import { countWrite } from "~/lib/writes";
import { requestToken, sessionOf } from "~/server/auth";
import { runWithSession } from "~/server/auth-context";
import { handleConsentRequest, handleOAuth, handleOAuthLogin } from "~/server/oauth";
import { securityHeaders } from "~/server/security-headers";

// Public routes when signed out: login, logout, invite claim pages, health check, version,
// icons, and manifest — mobile OS fetches icons without cookies (matches prototype).
const PUBLIC = new Set([
  "/login",
  "/logout",
  "/healthz",
  "/version",
  "/manifest.webmanifest",
  "/icon-180.png",
  "/icon-192.png",
  "/icon-512.png",
  "/apple-touch-icon.png",
  "/favicon.png",
]);

const isPublicPath = (pathname: string) => PUBLIC.has(pathname) || pathname.startsWith("/invite/");

const isOwnerOnlyPath = (pathname: string) =>
  pathname === "/agents" || pathname === "/friends" || pathname.startsWith("/oauth/");

function withSecurityHeaders(request: Request, response: Response): Response {
  // Redirect responses can have immutable headers — clone before mutating.
  const res = new Response(response.body, response);
  for (const [k, v] of Object.entries(securityHeaders(request))) res.headers.set(k, v);
  return res;
}

// Agent access endpoint (#177). Agent servers authenticate via bearer token rather than cookies,
// so session login and CSRF protection do not apply to these routes.
const AGENT_PATH = "/mcp";
const AGENT_POSTS = new Set([
  AGENT_PATH,
  "/auth/oauth2/token",
  "/auth/oauth2/revoke",
  "/auth/oauth2/register",
]);

// Server functions and state mutations (POST, etc.) are allowed only from same-origin pages.
const csrfMiddleware = createCsrfMiddleware({
  filter: ({ handlerType, request }) =>
    handlerType === "serverFn" ||
    (request.method !== "GET" &&
      request.method !== "HEAD" &&
      !AGENT_POSTS.has(new URL(request.url).pathname)),
});

const authMiddleware = createMiddleware().server(
  async ({ request, pathname, handlerType, next }) => {
    const isPage = handlerType === "router";
    const isRead = request.method === "GET" || request.method === "HEAD";

    if (isPage) {
      if (pathname === AGENT_PATH) return withSecurityHeaders(request, (await next()).response);
      // Agent OAuth flow: discovery, authorization, token issue and refresh (owner-only).
      if (pathname.startsWith("/auth/") || pathname.startsWith("/.well-known/")) {
        return withSecurityHeaders(request, await handleOAuth(request));
      }
      if (pathname === "/oauth/login") {
        return withSecurityHeaders(request, await handleOAuthLogin(request));
      }
      if (pathname === "/oauth/consent-request") {
        return withSecurityHeaders(request, handleConsentRequest(request));
      }
    }

    const session = await sessionOf(requestToken(request));

    if (session) {
      // Already signed in — skip login screen.
      if (isPage && isRead && pathname === "/login") return redirect(request, "/");

      // Owner-only administrative routes stay closed to invited friends.
      if (session.role !== "owner" && isPage && isOwnerOnlyPath(pathname)) {
        return isRead
          ? redirect(request, "/")
          : withSecurityHeaders(request, Response.json({ code: "forbidden" }, { status: 403 }));
      }

      const res = await runWithSession(session, () => next());
      return withSecurityHeaders(request, res.response);
    }

    if (isPage && isPublicPath(pathname)) {
      return withSecurityHeaders(request, (await next()).response);
    }

    if (!isPage) return Response.json({ code: "unauthenticated" }, { status: 401 });
    if (isRead)
      return redirect(request, loginLocation(`${pathname}${new URL(request.url).search}`));
    return new Response("Sign in required", { status: 401 });
  },
);

function redirect(request: Request, location: string): Response {
  return new Response(null, {
    status: 303,
    headers: {
      Location: location,
      "Cache-Control": "no-store",
      ...securityHeaders(request),
    },
  });
}

// Browser client: if server returns 401 (session expired or signed out elsewhere), redirect to login
// and return to the same screen after signing in.
const serverFnFetch: CustomFetch = async (input, init) => {
  const method = init?.method ?? (input instanceof Request ? input.method : "GET");
  const send = () => fetch(input, init).catch(heldWhileLeaving);
  // An update of the application waits for the writes (#744)
  const res = await (method === "GET" ? send() : countWrite(send));
  if (res.status === 401 && typeof window !== "undefined") {
    window.location.assign(loginLocation(`${window.location.pathname}${window.location.search}`));
  }
  return res;
};

export const startInstance = createStart(() => ({
  requestMiddleware: [csrfMiddleware, authMiddleware],
  serverFns: { fetch: serverFnFetch },
}));
