import { createFileRoute } from "@tanstack/react-router";
import { clearSessionCookie } from "@/lib/skin-results/crypto.server";

export const Route = createFileRoute("/api/results/logout")({
  server: {
    handlers: {
      POST: async () =>
        Response.json(
          { ok: true },
          { headers: { "Cache-Control": "no-store", "Set-Cookie": clearSessionCookie() } },
        ),
    },
  },
});
