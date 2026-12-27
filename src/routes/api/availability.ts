import { createFileRoute } from "@tanstack/react-router";
import { getAvailability } from "@/lib/availability.server";
import { isIsoDate } from "@/lib/salon-time";

export const Route = createFileRoute("/api/availability")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const date = url.searchParams.get("date") ?? "";
        if (!isIsoDate(date)) {
          return Response.json(
            { date, busy: [], calendarConnected: false, error: "Use date=YYYY-MM-DD." },
            { status: 400 },
          );
        }

        const availability = await getAvailability(date);
        return Response.json(availability, {
          headers: { "Cache-Control": "private, max-age=30" },
        });
      },
    },
  },
});
