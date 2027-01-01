import { createFileRoute } from "@tanstack/react-router";
import {
  ownerPinConfigured,
  ownerPinMatches,
  ownerSessionCookie,
} from "@/lib/owner-auth.server";

export const Route = createFileRoute("/api/owner/login")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ ok: false, message: "Enter the owner code." }, { status: 400 });
        }
        const pin =
          body && typeof body === "object" && typeof (body as { pin?: unknown }).pin === "string"
            ? (body as { pin: string }).pin
            : "";
        if (!ownerPinConfigured() || !ownerPinMatches(pin)) {
          return Response.json({ ok: false, message: "That owner code did not match." }, { status: 401 });
        }
        return Response.json(
          { ok: true },
          { headers: { "Cache-Control": "no-store", "Set-Cookie": ownerSessionCookie() } },
        );
      },
    },
  },
});
