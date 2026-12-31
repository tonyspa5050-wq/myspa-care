import { createFileRoute } from "@tanstack/react-router";
import { adminAuthorized } from "@/lib/skin-results/crypto.server";
import { parseSkinResultRecord } from "@/lib/skin-results/record";
import { saveRecord } from "@/lib/skin-results/store.server";

export const Route = createFileRoute("/api/results/admin")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!adminAuthorized(request)) {
          return Response.json({ ok: false, error: "Admin secret required." }, { status: 401 });
        }
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ ok: false, error: "Send the client record as JSON." }, { status: 400 });
        }
        const record = parseSkinResultRecord(body);
        if (!record) {
          return Response.json({ ok: false, error: "The client record is missing required fields." }, { status: 400 });
        }
        await saveRecord(record);
        return Response.json({ ok: true, approved: record.approved });
      },
    },
  },
});
