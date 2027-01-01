import { SALON } from "../data/salon.ts";
import { BOOKING_PAGE_URL, CLOSE_OUT_SUBJECT } from "./close-out.ts";

const GOOGLE_REVIEW_URL =
  "https://www.google.com/maps/search/?api=1&query=CT+Nails+%26+Beauty+Spa+775+Veterans+Pkwy+Barnesville+GA";
const FACEBOOK_REVIEW_URL = "https://www.facebook.com/profile.php?id=61564225803369&sk=reviews";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function closeOutEmailText(firstName: string, service: string) {
  const visit = service.trim() || "visit";
  return [
    `Hi ${firstName},`,
    "",
    `Thank you for choosing CT Nails & Spa today! I hope you enjoyed your ${visit} and left feeling relaxed and refreshed.`,
    "",
    "I'd love to hear how we did. Did you enjoy the atmosphere, the environment, and your service? Just reply to this email and let me know. Every comment helps me make your next visit even better.",
    "",
    "If you had a great experience, it would mean the world to me if you'd share a quick review:",
    `⭐ Google: ${GOOGLE_REVIEW_URL}`,
    `👍 Facebook: ${FACEBOOK_REVIEW_URL}`,
    "",
    `Ready for your next visit? Book your next appointment anytime here: ${BOOKING_PAGE_URL}`,
    "",
    "Thank you again for supporting a small local business. I look forward to seeing you next time!",
    "",
    "Anthony",
    SALON.name,
    SALON.address,
    "(470) 592-2011 · www.myspa.care",
  ].join("\n");
}

export function closeOutEmailHtml(firstName: string, service: string) {
  const visit = escapeHtml(service.trim() || "visit");
  const name = escapeHtml(firstName);
  return `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#f3eee7;color:#241816;font-family:Arial,sans-serif;font-size:18px;line-height:1.5;">
    <p>Hi ${name},</p>
    <p>Thank you for choosing CT Nails &amp; Spa today! I hope you enjoyed your ${visit} and left feeling relaxed and refreshed.</p>
    <p>I'd love to hear how we did. Did you enjoy the atmosphere, the environment, and your service? Just reply to this email and let me know. Every comment helps me make your next visit even better.</p>
    <p>If you had a great experience, it would mean the world to me if you'd share a quick review:</p>
    <p>⭐ Google: <a href="${GOOGLE_REVIEW_URL}">${GOOGLE_REVIEW_URL}</a><br>
    👍 Facebook: <a href="${FACEBOOK_REVIEW_URL}">${FACEBOOK_REVIEW_URL}</a></p>
    <p>Ready for your next visit? Book your next appointment anytime here:</p>
    <p>
      <a href="${BOOKING_PAGE_URL}" style="display:inline-block;background:#9b1c2e;color:#fffaf6;text-decoration:none;padding:14px 22px;border-radius:999px;font-weight:700;">Book your next appointment</a>
    </p>
    <p>Thank you again for supporting a small local business. I look forward to seeing you next time!</p>
    <p>Anthony<br>${escapeHtml(SALON.name)}<br>${escapeHtml(SALON.address)}<br>(470) 592-2011 · www.myspa.care</p>
  </body>
</html>`;
}

export { CLOSE_OUT_SUBJECT };
