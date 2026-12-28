import { createFileRoute } from "@tanstack/react-router";
import {
  hasPartnerBookingErrors,
  parsePartnerBookingFields,
  relayPartnerBooking,
  validatePartnerBooking,
} from "@/lib/partner-booking";

export const Route = createFileRoute("/api/partner-booking")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json(
            { ok: false, error: "Send the partner booking as JSON." },
            { status: 400 },
          );
        }

        const fields = parsePartnerBookingFields(body);
        if (!fields) {
          return Response.json({ ok: false, error: "Missing partner booking fields." }, { status: 400 });
        }

        if (!fields.honey?.trim()) {
          const errors = validatePartnerBooking(fields);
          if (hasPartnerBookingErrors(errors)) {
            return Response.json(
              { ok: false, error: "Please complete the partner booking form." },
              { status: 400 },
            );
          }
        }

        try {
          const result = await relayPartnerBooking(fields);
          if (result.outcome !== "sent") {
            return Response.json({ ok: false, outcome: result.outcome }, { status: 502 });
          }
          return Response.json({ ok: true, outcome: "sent" });
        } catch (error) {
          const rejected =
            error instanceof Error && error.message === "FormSubmit rejected the partner booking.";
          if (rejected) {
            return Response.json({ ok: false, rejected: true }, { status: 502 });
          }
          return Response.json({ ok: false, outcome: "ambiguous" }, { status: 502 });
        }
      },
    },
  },
});
