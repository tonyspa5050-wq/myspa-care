import { createFileRoute } from "@tanstack/react-router";
import { markAppointmentDone } from "@/lib/close-out.server";
import { ownerAuthorized } from "@/lib/owner-auth.server";

export const Route = createFileRoute("/api/owner/mark-done")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!ownerAuthorized(request)) {
          return Response.json({ ok: false }, { status: 401, headers: { "Cache-Control": "no-store" } });
        }
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ ok: false, message: "Choose an appointment." }, { status: 400 });
        }
        const id =
          body && typeof body === "object" && typeof (body as { id?: unknown }).id === "string"
            ? (body as { id: string }).id.trim()
            : "";
        if (!id) {
          return Response.json({ ok: false, message: "Choose an appointment." }, { status: 400 });
        }
        try {
          const result = await markAppointmentDone(id);
          return Response.json(result, {
            status: result.ok ? 200 : 400,
            headers: { "Cache-Control": "no-store" },
          });
        } catch {
          return Response.json(
            { ok: false, message: "That visit could not be marked completed." },
            { status: 502, headers: { "Cache-Control": "no-store" } },
          );
        }
      },
    },
  },
});
