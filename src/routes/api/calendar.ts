import { createFileRoute } from "@tanstack/react-router";
import { getPublicCalendar } from "@/lib/calendar.server";

export const Route = createFileRoute("/api/calendar")({
  server: {
    handlers: {
      GET: async () => {
        const calendar = await getPublicCalendar();
        return Response.json(calendar, {
          headers: { "Cache-Control": "private, max-age=30" },
        });
      },
    },
  },
});
