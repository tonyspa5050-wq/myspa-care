import { createFileRoute } from "@tanstack/react-router";
import { clearOwnerSessionCookie } from "@/lib/owner-auth.server";

export const Route = createFileRoute("/api/owner/logout")({
  server: {
    handlers: {
      POST: async () =>
        Response.json(
          { ok: true },
          { headers: { "Cache-Control": "no-store", "Set-Cookie": clearOwnerSessionCookie() } },
        ),
    },
  },
});
