import { createFileRoute } from "@tanstack/react-router";
import { readSkinResultsSession } from "@/lib/skin-results/service.server";

export const Route = createFileRoute("/api/results/session")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const result = await readSkinResultsSession(request);
        if (!result) return Response.json({ ok: false });
        return Response.json({ ok: true, result });
      },
    },
  },
});
