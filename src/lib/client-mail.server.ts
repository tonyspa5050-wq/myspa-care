import { buildAutoresponse, type BookingFields } from "./booking-request.ts";
import { buildPartnerAutoresponse, type PartnerFields } from "./partner-request.ts";
import { sendClientEmail, type ClientEmailResult } from "./resend.server.ts";

export const BOOKING_CLIENT_EMAIL_SUBJECT = "Your CT Nails & Spa request";
export const PARTNER_CLIENT_EMAIL_SUBJECT = "We received your mySpa.care partner application";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function clientEmailHtml(text: string) {
  const paragraphs = text
    .split("\n")
    .map((line) => `<p style="margin:0 0 12px;font-size:18px;line-height:1.45;">${escapeHtml(line)}</p>`)
    .join("");
  return `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#f3eee7;color:#241816;font-family:Arial,sans-serif;">
    ${paragraphs}
  </body>
</html>`;
}

export async function sendBookingClientConfirmation(
  fields: BookingFields,
  options: { fetch?: typeof fetch } = {},
): Promise<ClientEmailResult | { ok: true; skipped: true }> {
  const email = fields.email.trim();
  if (!email || fields.honey?.trim()) return { ok: true, skipped: true };
  const text = buildAutoresponse(fields);
  return sendClientEmail(
    {
      to: email,
      subject: BOOKING_CLIENT_EMAIL_SUBJECT,
      text,
      html: clientEmailHtml(text),
    },
    options,
  );
}

export async function sendPartnerApplicationConfirmation(
  fields: PartnerFields,
  options: { fetch?: typeof fetch } = {},
): Promise<ClientEmailResult | { ok: true; skipped: true }> {
  const email = fields.email.trim();
  if (!email || fields.honey?.trim()) return { ok: true, skipped: true };
  const text = buildPartnerAutoresponse();
  return sendClientEmail(
    {
      to: email,
      subject: PARTNER_CLIENT_EMAIL_SUBJECT,
      text,
      html: clientEmailHtml(text),
    },
    options,
  );
}
