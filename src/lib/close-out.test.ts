import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { publicCalendarPayload, upcomingAppointmentsFromIcs } from "./calendar-schedule.ts";
import {
  BOOKING_PAGE_URL,
  clientEmailFromEvent,
  isBlockedClientEmail,
  isClosedOut,
  markCloseOutSent,
  ownerAppointmentsFromIcs,
} from "./close-out.ts";
import { closeOutEmailHtml, closeOutEmailText } from "./close-out-email.ts";
import { zonedLocalToUtc } from "./salon-time.ts";

const calendarPage = readFileSync(new URL("../routes/calendar.tsx", import.meta.url), "utf8");
const ownerPage = readFileSync(new URL("../routes/owner/calendar.tsx", import.meta.url), "utf8");
const closeOutApi = readFileSync(new URL("../routes/api/owner/close-out.ts", import.meta.url), "utf8");

const SAMPLE = `BEGIN:VCALENDAR
BEGIN:VEVENT
UID:elana-visit
DTSTART;TZID=America/New_York:20261231T163000
DTEND;TZID=America/New_York:20261231T173000
SUMMARY:Elana Hardin — Gel-X Full Set
DESCRIPTION:Service: Gel-X Full Set\\nEmail: elana@example.com\\nPhone: 470-555-0100
END:VEVENT
BEGIN:VEVENT
UID:closed-visit
DTSTART;TZID=America/New_York:20261231T110000
DTEND;TZID=America/New_York:20261231T120000
SUMMARY:✓ Kendall Bush — Gel-X Fill-In
DESCRIPTION:Service: Gel-X Fill-In\\n\\nClosed out — thank-you sent December 31\\, 2026 12:00 PM Eastern
END:VEVENT
BEGIN:VEVENT
UID:sarah-visit
DTSTART;TZID=America/New_York:20261231T100000
DTEND;TZID=America/New_York:20261231T110000
SUMMARY:Sarah Coffey — Laser Hair Removal
DESCRIPTION:Email: Sac1957@outlook.com
END:VEVENT
BEGIN:VEVENT
UID:no-email
DTSTART;TZID=America/New_York:20261231T140000
DTEND;TZID=America/New_York:20261231T150000
SUMMARY:Brenda Bell — Fill-in
DESCRIPTION:Phone: 470-555-0199
END:VEVENT
END:VCALENDAR
`;

const NOW = zonedLocalToUtc(2026, 12, 31, 9, 0, 0);

describe("close out thank-you", () => {
  it("reads the client email privately and never puts it on the owner list", () => {
    assert.equal(clientEmailFromEvent("Email: elana@example.com"), "elana@example.com");
    assert.equal(isBlockedClientEmail("Sac1957@outlook.com"), true);
    const appointments = ownerAppointmentsFromIcs(SAMPLE, NOW);
    const json = JSON.stringify(appointments);
    assert.equal(json.includes("elana@example.com"), false);
    assert.equal(json.includes("470-555-0100"), false);
    assert.equal(appointments.find((item) => item.firstName === "Elana")?.hasEmail, true);
    assert.equal(appointments.find((item) => item.firstName === "Brenda")?.hasEmail, false);
    assert.equal(appointments.find((item) => item.firstName === "Sarah")?.emailBlocked, true);
    assert.equal(appointments.find((item) => item.firstName === "Kendall")?.closedOut, true);
  });

  it("marks the calendar title and description so a later calendar read can skip the visit", () => {
    const marked = markCloseOutSent(
      "Elana Hardin — Gel-X Full Set",
      "Email: elana@example.com",
      "December 31, 2026 5:30 PM Eastern",
    );
    assert.equal(marked.summary, "✓ Elana Hardin — Gel-X Full Set");
    assert.match(marked.description, /Closed out — thank-you sent December 31, 2026 5:30 PM Eastern/);
    assert.equal(isClosedOut(marked.summary, marked.description), true);
  });

  it("keeps the public calendar free of the close-out mark, emails, and phones", () => {
    const appointments = upcomingAppointmentsFromIcs(SAMPLE, NOW);
    const payload = publicCalendarPayload(appointments);
    const json = JSON.stringify(payload);
    assert.equal(appointments.some((item) => item.clientName === "Kendall Bush"), true);
    assert.equal(json.includes("✓"), false);
    assert.equal(json.includes("elana@example.com"), false);
    assert.equal(json.includes("470-555-0100"), false);
    assert.doesNotMatch(calendarPage, /Close out/);
  });

  it("writes the thank-you email with review links and a booking button", () => {
    const text = closeOutEmailText("Elana", "Gel-X Full Set");
    const html = closeOutEmailHtml("Elana", "Gel-X Full Set");
    assert.match(text, /Hi Elana,/);
    assert.match(text, /Gel-X Full Set/);
    assert.match(text, /Anthony/);
    assert.doesNotMatch(text, /Tony/);
    assert.match(text, /Ready for your next visit\? Book your next appointment anytime here: https:\/\/www\.myspa\.care\/#book/);
    assert.equal(BOOKING_PAGE_URL, "https://www.myspa.care/#book");
    assert.match(html, /Book your next appointment/);
    assert.match(html, /https:\/\/www\.myspa\.care\/#book/);
    assert.match(ownerPage, /Send thank-you to/);
    assert.match(ownerPage, /Close out/);
    assert.match(ownerPage, /No email on file/);
    assert.match(closeOutApi, /ownerAuthorized/);
  });
});
