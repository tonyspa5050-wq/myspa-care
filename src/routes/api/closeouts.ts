import { createFileRoute } from "@tanstack/react-router";
import { listCloseOutsForDate } from "@/lib/close-out-store.server";
import { adminAuthorized } from "@/lib/skin-results/crypto.server";

export const Route = createFileRoute("/api/closeouts")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        if (!adminAuthorized(request)) {
          return Response.json(
            { ok: false, error: "Admin secret required." },
            { status: 401, headers: { "Cache-Control": "no-store" } },
          );
        }
        const date = new URL(request.url).searchParams.get("date") ?? "";
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
          return Response.json(
            { ok: false, error: "Use date=YYYY-MM-DD." },
            { status: 400, headers: { "Cache-Control": "no-store" } },
          );
        }
        const records = await listCloseOutsForDate(date);
        return Response.json(
          {
            ok: true,
            date,
            closeouts: records
              .filter((record) => record.email)
              .map((record) => ({
                eventId: record.eventId,
                email: record.email,
                firstName: record.firstName,
                service: record.service,
                appointmentDate: record.appointmentDate,
                closedOutAt: record.closedOutAt,
                source: record.source ?? "",
              })),
          },
          { headers: { "Cache-Control": "no-store" } },
        );
      },
    },
  },
});
