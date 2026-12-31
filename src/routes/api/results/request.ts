import { createFileRoute } from "@tanstack/react-router";
import { requestSkinResultsCode } from "@/lib/skin-results/service.server";

export const Route = createFileRoute("/api/results/request")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ ok: false, error: "Send the email as JSON." }, { status: 400 });
        }
        const email = body && typeof body === "object" && typeof (body as { email?: unknown }).email === "string"
          ? (body as { email: string }).email
          : "";
        const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
        const result = await requestSkinResultsCode(email, ip);
        const status = result.ok ? 200 : result.message.startsWith("Please wait") ? 429 : 502;
        return Response.json(result, { status });
      },
    },
  },
});
