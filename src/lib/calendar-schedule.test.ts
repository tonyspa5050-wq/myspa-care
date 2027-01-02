import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DEFAULT_SCHEDULED_SERVICE,
  publicCalendarPayload,
  publicFirstName,
  sanitizePublicText,
  splitAppointmentSummary,
  upcomingAppointmentsFromIcs,
} from "./calendar-schedule.ts";
import { zonedLocalToUtc } from "./salon-time.ts";

const PRIVATE_EMAIL = "hidden.client@example.com";
const PRIVATE_PHONE = "470-555-0199";
const PRIVATE_NOTE = "Allergic to acetone, call mom";

const SAMPLE = `BEGIN:VCALENDAR
BEGIN:VEVENT
UID:later
DTSTART;TZID=America/New_York:20261229T140000
DTEND;TZID=America/New_York:20261229T150000
SUMMARY:Kendall Bush — Gel-X Fill-In
DESCRIPTION:${PRIVATE_NOTE} ${PRIVATE_EMAIL} ${PRIVATE_PHONE}
LOCATION:123 Secret Street
ORGANIZER;CN=Owner:mailto:${PRIVATE_EMAIL}
ATTENDEE;CN=Kendall:mailto:${PRIVATE_EMAIL}
END:VEVENT
BEGIN:VEVENT
UID:sooner
DTSTART;TZID=America/New_York:20261228T100000
DTEND;TZID=America/New_York:20261228T110000
SUMMARY:Brenda Bell — Fill-in w/Builder Gel
DESCRIPTION:Phone ${PRIVATE_PHONE}
END:VEVENT
BEGIN:VEVENT
UID:en-dash
DTSTART;TZID=America/New_York:20261228T130000
DTEND;TZID=America/New_York:20261228T140000
SUMMARY:Maya Chen – Classic Manicure
END:VEVENT
BEGIN:VEVENT
UID:hyphen
DTSTART;TZID=America/New_York:20261228T150000
DTEND;TZID=America/New_York:20261228T160000
SUMMARY:Ava Brooks - Gel Manicure
END:VEVENT
BEGIN:VEVENT
UID:no-separator
DTSTART;TZID=America/New_York:20261230T110000
DTEND;TZID=America/New_York:20261230T120000
SUMMARY:Walk-in guest
END:VEVENT
BEGIN:VEVENT
UID:dirty-summary
DTSTART;TZID=America/New_York:20261230T160000
DTEND;TZID=America/New_York:20261230T170000
SUMMARY:Jordan Lee ${PRIVATE_PHONE} ${PRIVATE_EMAIL} — Spa Pedicure
DESCRIPTION:Do not leak ${PRIVATE_NOTE}
END:VEVENT
BEGIN:VEVENT
UID:utc-visit
DTSTART:20261231T180000Z
DTEND:20261231T183000Z
SUMMARY:Riley Fox — Lash Fill
END:VEVENT
BEGIN:VEVENT
UID:past
DTSTART;TZID=America/New_York:20261226T100000
DTEND;TZID=America/New_York:20261226T110000
SUMMARY:Past Client — Old Visit
END:VEVENT
BEGIN:VEVENT
UID:too-far
DTSTART;TZID=America/New_York:20270210T100000
DTEND;TZID=America/New_York:20270210T110000
SUMMARY:Future Client — Later Visit
END:VEVENT
BEGIN:VEVENT
UID:canceled
DTSTART;TZID=America/New_York:20261228T090000
DTEND;TZID=America/New_York:20261228T093000
STATUS:CANCELLED
SUMMARY:Canceled Client — Should Hide
DESCRIPTION:${PRIVATE_EMAIL}
END:VEVENT
BEGIN:VEVENT
UID:all-day
DTSTART;VALUE=DATE:20261229
DTEND;VALUE=DATE:20261230
SUMMARY:Closed block
END:VEVENT
BEGIN:VEVENT
UID:folded
DTSTART;TZID=America/New_York:20261228T113000
DTEND;TZID=America/New_York:20261228T123000
SUMMARY:Priya Shah — Builder Gel
  Overlay
END:VEVENT
END:VCALENDAR
`;

const NOW = zonedLocalToUtc(2026, 12, 27, 8, 0, 0);

describe("splitAppointmentSummary", () => {
  it("splits em dash, en dash, and spaced hyphen titles", () => {
    assert.deepEqual(splitAppointmentSummary("Brenda Bell — Fill-in w/Builder Gel"), {
      clientName: "Brenda Bell",
      service: "Fill-in w/Builder Gel",
    });
    assert.deepEqual(splitAppointmentSummary("Kendall Bush – Gel-X Fill-In"), {
      clientName: "Kendall Bush",
      service: "Gel-X Fill-In",
    });
    assert.deepEqual(splitAppointmentSummary("Ava Brooks - Gel Manicure"), {
      clientName: "Ava Brooks",
      service: "Gel Manicure",
    });
  });

  it("keeps hyphenated service names intact and falls back when there is no separator", () => {
    assert.deepEqual(splitAppointmentSummary("Gel-X Fill-In"), {
      clientName: "Gel-X Fill-In",
      service: DEFAULT_SCHEDULED_SERVICE,
    });
    assert.deepEqual(splitAppointmentSummary("Walk-in guest"), {
      clientName: "Walk-in guest",
      service: DEFAULT_SCHEDULED_SERVICE,
    });
  });
});

describe("sanitizePublicText", () => {
  it("strips phone numbers and email addresses", () => {
    assert.equal(sanitizePublicText(`Jordan Lee ${PRIVATE_PHONE}`), "Jordan Lee");
    assert.equal(sanitizePublicText(`Jordan Lee ${PRIVATE_EMAIL}`), "Jordan Lee");
    assert.equal(sanitizePublicText(`Call (470) 555-0199 or ${PRIVATE_EMAIL}`), "Call or");
  });
});

describe("upcomingAppointmentsFromIcs", () => {
  it("returns upcoming timed visits from today forward, sorted chronologically", () => {
    const appointments = upcomingAppointmentsFromIcs(SAMPLE, NOW);
    assert.deepEqual(
      appointments.map((item) => `${item.date} ${item.time} ${item.clientName}`),
      [
        "Monday, December 28, 2026 10:00 AM Brenda Bell",
        "Monday, December 28, 2026 11:30 AM Priya Shah",
        "Monday, December 28, 2026 1:00 PM Maya Chen",
        "Monday, December 28, 2026 3:00 PM Ava Brooks",
        "Tuesday, December 29, 2026 2:00 PM Kendall Bush",
        "Wednesday, December 30, 2026 11:00 AM Walk-in guest",
        "Wednesday, December 30, 2026 4:00 PM Jordan Lee",
        "Thursday, December 31, 2026 1:00 PM Riley Fox",
      ],
    );
    assert.equal(appointments[0]?.service, "Fill-in w/Builder Gel");
    assert.equal(appointments[1]?.service, "Builder Gel Overlay");
    assert.equal(appointments[5]?.service, DEFAULT_SCHEDULED_SERVICE);
    assert.equal(appointments[6]?.service, "Spa Pedicure");
  });

  it("never returns DESCRIPTION, contacts, phone numbers, or email addresses", () => {
    const appointments = upcomingAppointmentsFromIcs(SAMPLE, NOW);
    const payload = publicCalendarPayload(appointments);
    const json = JSON.stringify(payload);

    for (const appointment of payload.appointments) {
      assert.deepEqual(Object.keys(appointment).sort(), [
        "clientName",
        "completed",
        "date",
        "service",
        "time",
      ]);
    }

    assert.equal(json.includes("DESCRIPTION"), false);
    assert.equal(json.includes("ATTENDEE"), false);
    assert.equal(json.includes("ORGANIZER"), false);
    assert.equal(json.includes("LOCATION"), false);
    assert.equal(json.includes(PRIVATE_EMAIL), false);
    assert.equal(json.includes(PRIVATE_PHONE), false);
    assert.equal(json.includes("4705550199"), false);
    assert.equal(json.includes(PRIVATE_NOTE), false);
    assert.equal(json.includes("Secret Street"), false);
    assert.equal(json.includes("Past Client"), false);
    assert.equal(payload.appointments.some((item) => item.clientName === "Brenda"), true);
    assert.equal(json.includes("Brenda Bell"), false);
    assert.equal(json.includes("Kendall Bush"), false);
    assert.equal(publicFirstName("  "), "Client");
    assert.equal(publicFirstName("Olivia Robinson"), "Olivia");
    assert.equal(json.includes("Canceled Client"), false);
    assert.equal(json.includes("Closed block"), false);
    assert.equal(
      appointments.some((item) => item.clientName === "Jordan Lee" && item.service === "Spa Pedicure"),
      true,
    );
  });
});
