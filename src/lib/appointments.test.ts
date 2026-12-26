import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  appointmentFromSearch,
  appointmentPath,
  googleCalendarUrl,
  publicAppointmentUrl,
} from "./appointments.ts";

const appointment = {
  ref: "ab12cd34",
  name: "Maya Chen",
  date: "2026-12-28",
  time: "10:00",
  services: ["Regular Manicure", "Signature Glow"],
  note: "Gel polish please",
  createdAt: "2026-12-26T12:00:00.000Z",
};

describe("appointment links", () => {
  it("round-trips booking details through query parameters", () => {
    const path = appointmentPath(appointment);
    const url = new URL(path, "https://myspa.care");
    const restored = appointmentFromSearch({
      ref: url.searchParams.get("ref") ?? undefined,
      name: url.searchParams.get("name") ?? undefined,
      date: url.searchParams.get("date") ?? undefined,
      time: url.searchParams.get("time") ?? undefined,
      services: url.searchParams.get("services") ?? undefined,
      note: url.searchParams.get("note") ?? undefined,
    });
    assert.equal(restored?.name, "Maya Chen");
    assert.equal(restored?.date, "2026-12-28");
    assert.equal(restored?.time, "10:00");
    assert.deepEqual(restored?.services, ["Regular Manicure", "Signature Glow"]);
    assert.equal(restored?.note, "Gel polish please");
    assert.match(publicAppointmentUrl(appointment), /^https:\/\/myspa\.care\/appointment\?/);
  });

  it("builds a Google Calendar template URL with salon details", () => {
    const href = googleCalendarUrl(appointment);
    assert.match(href, /^https:\/\/calendar\.google\.com\/calendar\/render\?/);
    assert.match(href, /CT(\+|%20)Nails/);
    assert.match(href, /Veterans/);
  });
});
