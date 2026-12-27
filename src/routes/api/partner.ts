import { createFileRoute } from "@tanstack/react-router";
import {
  hasPartnerErrors,
  parsePartnerFields,
  relayPartnerRequest,
  validatePartner,
} from "@/lib/partner-request";

export const Route = createFileRoute("/api/partner")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json(
            { ok: false, error: "Send the partner application as JSON." },
            { status: 400 },
          );
        }

        const fields = parsePartnerFields(body);
        if (!fields) {
          return Response.json({ ok: false, error: "Missing partner fields." }, { status: 400 });
        }

        if (!fields.honey?.trim()) {
          const errors = validatePartner(fields);
          if (hasPartnerErrors(errors)) {
            return Response.json(
              { ok: false, error: "Please complete the partner form." },
              { status: 400 },
            );
          }
        }

        try {
          const result = await relayPartnerRequest(fields);
          return Response.json({ ok: true, outcome: result.outcome });
        } catch (error) {
          const rejected =
            error instanceof Error && error.message === "FormSubmit rejected the partner request.";
          if (rejected) {
            return Response.json({ ok: false, rejected: true }, { status: 502 });
          }
          return Response.json({ ok: true, outcome: "ambiguous" });
        }
      },
    },
  },
});
