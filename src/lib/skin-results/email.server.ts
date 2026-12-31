import { SALON } from "../../data/salon.ts";
import { env } from "../env.server.ts";

export const SKIN_RESULTS_EMAIL_SUBJECT = "Your myspa.care code";
export const SKIN_RESULTS_EMAIL_FROM = "CT Nails & Spa <results@myspa.care>";
export const SKIN_RESULTS_EMAIL_REPLY_TO = "info@myspa.care";

export function skinResultsEmailHtml(code: string) {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#f3eee7;color:#241816;font-family:Arial,sans-serif;">
    <p style="margin:0 0 16px;font-size:20px;">Your myspa.care code</p>
    <p style="margin:0 0 16px;font-size:48px;line-height:1.1;font-weight:700;letter-spacing:0.12em;">${code}</p>
    <p style="margin:0 0 16px;font-size:20px;">This code expires in 10 minutes.</p>
    <p style="margin:0;font-size:20px;">${SALON.name}<br>${SALON.phoneDisplay}</p>
  </body>
</html>`;
}

export function skinResultsEmailText(code: string) {
  return `Your myspa.care code\n\n${code}\n\nThis code expires in 10 minutes.\n\n${SALON.name}\n${SALON.phoneDisplay}`;
}

function resendErrorMessage(status: number, body: unknown) {
  if (body && typeof body === "object") {
    const value = body as { message?: unknown; error?: unknown; name?: unknown };
    if (typeof value.message === "string" && value.message.trim()) return value.message.trim();
    if (typeof value.error === "string" && value.error.trim()) return value.error.trim();
  }
  return `Resend returned ${status}.`;
}

export async function sendSkinResultsCode(email: string, code: string) {
  const key = env("RESEND_API_KEY");
  if (!key) {
    return { ok: false as const, error: "RESEND_API_KEY is not set." };
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: SKIN_RESULTS_EMAIL_FROM,
        to: [email],
        reply_to: SKIN_RESULTS_EMAIL_REPLY_TO,
        subject: SKIN_RESULTS_EMAIL_SUBJECT,
        html: skinResultsEmailHtml(code),
        text: skinResultsEmailText(code),
      }),
    });
    const body = await response.json().catch(() => null);
    if (!response.ok) {
      const error = resendErrorMessage(response.status, body);
      console.error("Resend could not send the skin results email", response.status, error);
      return { ok: false as const, error };
    }
    return { ok: true as const };
  } catch {
    console.error("Resend could not send the skin results email");
    return { ok: false as const, error: "Resend could not be reached." };
  }
}
