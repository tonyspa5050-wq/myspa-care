import { env } from "./env.server.ts";

export const CLIENT_EMAIL_FROM = "CT Nails & Spa <info@myspa.care>";

export type ClientEmailResult = { ok: true } | { ok: false; error: string };

function resendErrorMessage(status: number, body: unknown) {
  if (body && typeof body === "object") {
    const value = body as { message?: unknown; error?: unknown };
    if (typeof value.message === "string" && value.message.trim()) return value.message.trim();
    if (typeof value.error === "string" && value.error.trim()) return value.error.trim();
  }
  return `Resend returned ${status}.`;
}

export async function sendClientEmail(
  message: { to: string; subject: string; text: string; html: string; replyTo?: string },
  options: { fetch?: typeof fetch } = {},
): Promise<ClientEmailResult> {
  const key = env("RESEND_API_KEY");
  if (!key) {
    return { ok: false, error: "RESEND_API_KEY is not set." };
  }

  const fetchImpl = options.fetch ?? fetch;
  try {
    const response = await fetchImpl("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: CLIENT_EMAIL_FROM,
        to: [message.to],
        subject: message.subject,
        html: message.html,
        text: message.text,
        ...(message.replyTo ? { reply_to: message.replyTo } : {}),
      }),
    });
    const body = await response.json().catch(() => null);
    if (!response.ok) {
      const error = resendErrorMessage(response.status, body);
      console.error("Resend could not send a client email", response.status, error);
      return { ok: false, error };
    }
    return { ok: true };
  } catch {
    console.error("Resend could not send a client email");
    return { ok: false, error: "Resend could not be reached." };
  }
}
