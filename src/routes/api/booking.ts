import { createFileRoute } from "@tanstack/react-router";
import {
  parseBookingFields,
  relayBookingRequest,
  validateBooking,
  hasBookingErrors,
} from "@/lib/booking-request";
import { sendBookingClientConfirmation } from "@/lib/client-mail.server";

export const Route = createFileRoute("/api/booking")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ ok: false, error: "Send the booking as JSON." }, { status: 400 });
        }

        const fields = parseBookingFields(body);
        if (!fields) {
          return Response.json({ ok: false, error: "Missing booking fields." }, { status: 400 });
        }

        if (!fields.honey?.trim()) {
          const errors = validateBooking(fields);
          if (hasBookingErrors(errors)) {
            return Response.json(
              { ok: false, error: "Please complete the booking form." },
              { status: 400 },
            );
          }
        }

        try {
          const result = await relayBookingRequest(fields);
          if (result.outcome !== "sent") {
            return Response.json({ ok: false, outcome: result.outcome }, { status: 502 });
          }
          const confirmation = await sendBookingClientConfirmation(fields);
          if (!confirmation.ok) {
            console.error("Booking client confirmation was not sent");
          }
          return Response.json({ ok: true, outcome: "sent" });
        } catch (error) {
          const rejected =
            error instanceof Error && error.message === "FormSubmit rejected the booking request.";
          if (rejected) {
            return Response.json({ ok: false, rejected: true }, { status: 502 });
          }
          return Response.json({ ok: false, outcome: "ambiguous" }, { status: 502 });
        }
      },
    },
  },
});
