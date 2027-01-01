import { createFileRoute } from "@tanstack/react-router";
import { loadOwnerAppointments } from "@/lib/close-out.server";
import { ownerAuthorized } from "@/lib/owner-auth.server";

export const Route = createFileRoute("/api/owner/calendar")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        if (!ownerAuthorized(request)) {
          return Response.json({ ok: false }, { status: 401, headers: { "Cache-Control": "no-store" } });
        }
        try {
          const calendar = await loadOwnerAppointments();
          return Response.json(
            { ok: true, ...calendar },
            { headers: { "Cache-Control": "no-store" } },
          );
        } catch {
          return Response.json(
            { ok: false, message: "The calendar could not be loaded." },
            { status: 502, headers: { "Cache-Control": "no-store" } },
          );
        }
      },
    },
  },
});
