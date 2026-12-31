import { createFileRoute } from "@tanstack/react-router";
import { sessionCookie } from "@/lib/skin-results/crypto.server";
import { verifySkinResultsCode } from "@/lib/skin-results/service.server";

export const Route = createFileRoute("/api/results/verify")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ ok: false, error: "Send the code as JSON." }, { status: 400 });
        }
        const value = body && typeof body === "object" ? (body as { email?: unknown; code?: unknown }) : {};
        const email = typeof value.email === "string" ? value.email : "";
        const code = typeof value.code === "string" ? value.code : "";
        const result = await verifySkinResultsCode(email, code);
        if (!result.ok) {
          return Response.json({ ok: false, message: result.message }, { status: 401 });
        }
        return Response.json(
          { ok: true, result: result.result },
          { headers: { "Set-Cookie": sessionCookie(result.token, 60 * 60 * 24) } },
        );
      },
    },
  },
});
