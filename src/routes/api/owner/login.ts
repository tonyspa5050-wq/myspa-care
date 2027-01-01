import { createFileRoute } from "@tanstack/react-router";
import {
  ownerPinConfigured,
  ownerPinMatches,
  ownerSessionCookie,
} from "@/lib/owner-auth.server";
import {
  clearOwnerLoginFailures,
  ownerLoginLocked,
  recordOwnerLoginFailure,
  requestIp,
} from "@/lib/owner-code.server";

export const Route = createFileRoute("/api/owner/login")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const ip = requestIp(request);
        if (await ownerLoginLocked(ip)) {
          return Response.json(
            { ok: false, message: "Too many tries. Please wait 15 minutes." },
            { status: 429, headers: { "Cache-Control": "no-store" } },
          );
        }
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
        if (!(await ownerPinConfigured()) || !(await ownerPinMatches(pin))) {
          const attempt = await recordOwnerLoginFailure(ip);
          const locked = attempt.lockedUntil > Date.now();
          return Response.json(
            {
              ok: false,
              message: locked
                ? "Too many tries. Please wait 15 minutes."
                : "That owner code did not match.",
            },
            { status: locked ? 429 : 401, headers: { "Cache-Control": "no-store" } },
          );
        }
        await clearOwnerLoginFailures(ip);
        return Response.json(
          { ok: true },
          { headers: { "Cache-Control": "no-store", "Set-Cookie": ownerSessionCookie() } },
        );
      },
    },
  },
});
