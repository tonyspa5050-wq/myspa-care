import { createFileRoute } from "@tanstack/react-router";
import { ownerAuthorized, ownerPinMatches } from "@/lib/owner-auth.server";
import { OWNER_CODE_MIN_LENGTH, saveCustomOwnerCode } from "@/lib/owner-code.server";

export const Route = createFileRoute("/api/owner/code")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!ownerAuthorized(request)) {
          return Response.json(
            { ok: false, message: "Please sign in again." },
            { status: 401, headers: { "Cache-Control": "no-store" } },
          );
        }
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ ok: false, message: "Enter the owner codes." }, { status: 400 });
        }
        const value = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
        const current = typeof value.current === "string" ? value.current : "";
        const next = typeof value.next === "string" ? value.next.trim() : "";
        const again = typeof value.again === "string" ? value.again.trim() : "";
        if (!(await ownerPinMatches(current))) {
          return Response.json(
            { ok: false, message: "The current owner code did not match." },
            { status: 401, headers: { "Cache-Control": "no-store" } },
          );
        }
        if (next.length < OWNER_CODE_MIN_LENGTH) {
          return Response.json(
            { ok: false, message: "Use at least 4 characters." },
            { status: 400, headers: { "Cache-Control": "no-store" } },
          );
        }
        if (next !== again) {
          return Response.json(
            { ok: false, message: "The new codes did not match." },
            { status: 400, headers: { "Cache-Control": "no-store" } },
          );
        }
        await saveCustomOwnerCode(next);
        return Response.json(
          { ok: true, message: "Owner code saved." },
          { headers: { "Cache-Control": "no-store" } },
        );
      },
    },
  },
});
