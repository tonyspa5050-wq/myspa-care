import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { publicCalendarPayload, upcomingAppointmentsFromIcs } from "./calendar-schedule.ts";
import {
  BOOKING_PAGE_URL,
  clientEmailFromEvent,
  isBlockedClientEmail,
  isClosedOut,
  ownerAppointmentsFromIcs,
} from "./close-out.ts";
import { closeOutEmailHtml, closeOutEmailText } from "./close-out-email.ts";
import {
  claimCloseOut,
  listCloseOutsForDate,
  readCloseOut,
  saveCloseOut,
} from "./close-out-store.server.ts";
import { zonedLocalToUtc } from "./salon-time.ts";

const calendarPage = readFileSync(new URL("../routes/calendar.tsx", import.meta.url), "utf8");
const ownerPage = readFileSync(new URL("../routes/owner/calendar.tsx", import.meta.url), "utf8");
const closeOutApi = readFileSync(new URL("../routes/api/owner/close-out.ts", import.meta.url), "utf8");
const closeOutsApi = readFileSync(new URL("../routes/api/closeouts.ts", import.meta.url), "utf8");
const closeOutServer = readFileSync(new URL("./close-out.server.ts", import.meta.url), "utf8");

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
    assert.equal(appointments.find((item) => item.firstName === "Kendall")?.closedOut, false);
  });

  it("keeps a closed-out visit from being treated as a fresh appointment", () => {
    assert.equal(isClosedOut("Kendall Bush — Gel-X Fill-In", "Closed out — thank-you sent"), true);
    assert.match(ownerPage, /Completed ✓/);
    assert.match(ownerPage, /Mark done \(no email\)/);
  });

  it("keeps the public calendar free of the close-out mark, emails, and phones", () => {
    const appointments = upcomingAppointmentsFromIcs(SAMPLE, NOW);
    const payload = publicCalendarPayload(appointments);
    const json = JSON.stringify(payload);
    assert.equal(appointments.some((item) => item.clientName === "Kendall Bush"), true);
    assert.equal(appointments.find((item) => item.clientName === "Kendall Bush")?.completed, true);
    assert.equal(payload.appointments.some((item) => item.clientName === "Kendall"), true);
    assert.equal(json.includes("Kendall Bush"), false);
    assert.match(calendarPage, /first name/);
    assert.equal(json.includes("✓"), false);
    assert.equal(json.includes("elana@example.com"), false);
    assert.equal(json.includes("470-555-0100"), false);
    assert.equal(payload.appointments.every((item) => item.completed === true || item.completed === false), true);
    assert.doesNotMatch(calendarPage, /Close out/);
    assert.match(calendarPage, /Completed ✓/);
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
    assert.match(closeOutsApi, /adminAuthorized/);
    assert.match(closeOutsApi, /date=YYYY-MM-DD/);
    assert.match(closeOutServer, /claimCloseOut/);
    assert.match(closeOutServer, /owner mark done/);
    assert.doesNotMatch(
      readFileSync(new URL("./close-out.server.ts", import.meta.url), "utf8").split("markAppointmentDone")[1] ?? "",
      /sendClientEmail/,
    );
    assert.doesNotMatch(closeOutServer, /patchCalendarEvent|googleapis/);
  });

  it("stores a close-out by calendar event id and lists that day's emails", async () => {
    const previousBlob = process.env.BLOB_READ_WRITE_TOKEN;
    const previousNode = process.env.NODE_ENV;
    delete process.env.BLOB_READ_WRITE_TOKEN;
    process.env.NODE_ENV = "test";
    const record = {
      eventId: "test-event-1",
      email: "demo-closeout@example.com",
      firstName: "Demo",
      service: "Gel Manicure",
      appointmentDate: "2026-12-31",
      closedOutAt: "2026-12-31T22:00:00.000Z",
      status: "sending" as const,
    };
    try {
      assert.equal(await claimCloseOut(record), null);
      assert.equal((await claimCloseOut(record))?.eventId, "test-event-1");
      await saveCloseOut({ ...record, status: "sent" });
      assert.equal((await readCloseOut("test-event-1"))?.status, "sent");
      const listed = await listCloseOutsForDate("2026-12-31");
      assert.equal(listed.some((item) => item.email === "demo-closeout@example.com"), true);
    } finally {
      if (previousBlob === undefined) delete process.env.BLOB_READ_WRITE_TOKEN;
      else process.env.BLOB_READ_WRITE_TOKEN = previousBlob;
      if (previousNode === undefined) delete process.env.NODE_ENV;
      else process.env.NODE_ENV = previousNode;
    }
  });
});
