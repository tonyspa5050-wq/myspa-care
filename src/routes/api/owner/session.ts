import { createFileRoute } from "@tanstack/react-router";
import { ownerAuthorized } from "@/lib/owner-auth.server";

export const Route = createFileRoute("/api/owner/session")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const signedIn = ownerAuthorized(request);
        return Response.json(
          { ok: signedIn },
          { status: signedIn ? 200 : 401, headers: { "Cache-Control": "no-store" } },
        );
      },
    },
  },
});
