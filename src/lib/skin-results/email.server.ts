import { SALON } from "../../data/salon.ts";
import { CLIENT_EMAIL_FROM, sendClientEmail } from "../resend.server.ts";

export function skinResultsEmailSubject(code: string) {
  return `Your myspa.care code: ${code}`;
}

export const SKIN_RESULTS_EMAIL_FROM = CLIENT_EMAIL_FROM;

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

export async function sendSkinResultsCode(email: string, code: string) {
  const result = await sendClientEmail({
    to: email,
    subject: skinResultsEmailSubject(code),
    html: skinResultsEmailHtml(code),
    text: skinResultsEmailText(code),
  });
  if (!result.ok) {
    console.error("Resend could not send the skin results email", result.error);
  }
  return result;
}
