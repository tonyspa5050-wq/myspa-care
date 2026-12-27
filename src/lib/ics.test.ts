import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildAppointmentIcs, busyIntervalsFromIcs } from "./ics.ts";
import { slotOverlapsBusy, zonedLocalToUtc } from "./salon-time.ts";

const SAMPLE = `BEGIN:VCALENDAR
BEGIN:VEVENT
UID:timed-1
DTSTART;TZID=America/New_York:20261228T100000
DTEND;TZID=America/New_York:20261228T110000
SUMMARY:Manicure
END:VEVENT
BEGIN:VEVENT
UID:utc-1
DTSTART:20261228T180000Z
DTEND:20261228T183000Z
SUMMARY:UTC visit
END:VEVENT
BEGIN:VEVENT
UID:all-day
DTSTART;VALUE=DATE:20261229
DTEND;VALUE=DATE:20261230
SUMMARY:Closed block
END:VEVENT
BEGIN:VEVENT
UID:canceled
DTSTART;TZID=America/New_York:20261228T140000
DTEND;TZID=America/New_York:20261228T150000
STATUS:CANCELLED
END:VEVENT
BEGIN:VEVENT
UID:weekly
DTSTART;TZID=America/New_York:20261207T150000
DTEND;TZID=America/New_York:20261207T160000
RRULE:FREQ=WEEKLY;BYDAY=MO
END:VEVENT
END:VCALENDAR
`;

describe("busyIntervalsFromIcs", () => {
  it("parses TZID, UTC, all-day, canceled, and weekly events", () => {
    const monday = busyIntervalsFromIcs(SAMPLE, "2026-12-28");
    assert.equal(slotOverlapsBusy("2026-12-28", "10:00", monday), true);
    assert.equal(slotOverlapsBusy("2026-12-28", "10:30", monday), true);
    assert.equal(slotOverlapsBusy("2026-12-28", "13:00", monday), true);
    assert.equal(slotOverlapsBusy("2026-12-28", "14:00", monday), false);
    assert.equal(slotOverlapsBusy("2026-12-28", "15:00", monday), true);

    const allDay = busyIntervalsFromIcs(SAMPLE, "2026-12-29");
    assert.equal(slotOverlapsBusy("2026-12-29", "09:00", allDay), true);
    assert.equal(slotOverlapsBusy("2026-12-29", "17:30", allDay), true);
  });
});

describe("buildAppointmentIcs", () => {
  it("includes 24-hour and 2-hour VALARM reminders", () => {
    const ics = buildAppointmentIcs({
      uid: "ab12cd34@myspa.care",
      title: "CT Nails & Spa appointment",
      description: "Maya Chen",
      location: "775 Veterans Pkwy #B, Barnesville, GA 30204",
      start: zonedLocalToUtc(2026, 12, 28, 10, 0, 0),
      end: zonedLocalToUtc(2026, 12, 28, 10, 30, 0),
    });
    assert.match(ics, /BEGIN:VCALENDAR/);
    assert.match(ics, /TRIGGER:-P1D/);
    assert.match(ics, /TRIGGER:-PT2H/);
    assert.match(ics, /LOCATION:775 Veterans Pkwy #B\\, Barnesville\\, GA 30204/);
  });
});
