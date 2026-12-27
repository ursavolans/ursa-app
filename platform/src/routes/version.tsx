import { createFileRoute } from "@tanstack/react-router";
import { APP_VERSION } from "~/lib/app-version";

// The version this server runs (#744): an open application compares it with its own, and a
// deployment can be verified by it. Unauthenticated, nothing but the name.
export const Route = createFileRoute("/version")({
  server: {
    handlers: {
      GET: () =>
        new Response(APP_VERSION, {
          headers: { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" },
        }),
    },
  },
});
