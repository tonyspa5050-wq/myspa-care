import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildFormSubmitPayload,
  buildRequestSummary,
  hasBookingErrors,
  validateBooking,
  type BookingFields,
} from "./booking-request.ts";

const appointment = {
  ref: "ab12cd34",
  name: "Maya Chen",
  date: "2026-12-28",
  time: "10:00",
  services: ["Regular Manicure", "Signature Glow"],
  note: "Gel polish please",
  createdAt: "2026-12-26T12:00:00.000Z",
};

const base: BookingFields = {
  name: "  Maya Chen  ",
  phone: "470-555-0100",
  email: "",
  date: "2026-12-28",
  time: "10:00",
  note: "Gel polish please",
  agreed: true,
  selected: [
    { id: "manicures-regular", name: "Regular Manicure", price: "$30" },
    {
      id: "signature-facials-glow",
      name: "Signature Glow",
      price: "$90",
      deposit: "25% deposit · $23",
    },
  ],
  appointment,
};

describe("validateBooking", () => {
  it("requires a name, a phone or email, a date, a time, and the spa policy", () => {
    const errors = validateBooking({
      ...base,
      name: " ",
      phone: "",
      email: "",
      date: "",
      time: "",
      agreed: false,
    });
    assert.equal(errors.name, "Please enter your name.");
    assert.equal(
      errors.contact,
      "Please add a phone number or email so the salon can reach you.",
    );
    assert.equal(errors.date, "Please pick a date on the calendar.");
    assert.equal(errors.time, "Please pick an open time.");
    assert.equal(errors.agreed, "Please agree to the Spa Policy before sending your request.");
    assert.equal(hasBookingErrors(errors), true);
  });

  it("accepts email without a phone number", () => {
    const errors = validateBooking({
      ...base,
      phone: "",
      email: "maya@example.com",
    });
    assert.deepEqual(errors, {});
  });

  it("rejects an invalid email even when a phone number is present", () => {
    const errors = validateBooking({
      ...base,
      email: "not-an-email",
    });
    assert.equal(errors.email, "Please enter a valid email address.");
  });
});

describe("buildFormSubmitPayload", () => {
  it("builds a service-request payload with reply-to and autoresponse when email is present", () => {
    const payload = buildFormSubmitPayload({
      ...base,
      email: "maya@example.com",
    });
    assert.equal(payload._subject, "CT Nails & Spa — New Service Request from Maya Chen");
    assert.equal(payload._template, "table");
    assert.equal(payload._captcha, "false");
    assert.equal(payload._honey, "");
    assert.equal(payload._replyto, "maya@example.com");
    assert.equal(payload.email, "maya@example.com");
    assert.equal(payload.Name, "Maya Chen");
    assert.equal(payload.Email, "maya@example.com");
    assert.match(payload["Selected Services"], /Regular Manicure/);
    assert.equal(payload.Date, "Monday, December 28, 2026");
    assert.equal(payload.Time, "10:00 AM Eastern");
    assert.match(payload["Appointment Link"], /^https:\/\/myspa\.care\/appointment\?/);
    assert.match(payload["Appointment Link"], /date=2026-12-28/);
    assert.match(payload["Appointment Link"], /time=10%3A00/);
    assert.match(payload._autoresponse, /10:00 AM/);
    assert.match(payload._autoresponse, /myspa\.care\/appointment/);
    assert.equal(payload["Spa Policy Agreed"], "Yes");
    assert.match(payload["Request Summary"], /Email: maya@example.com/);
  });

  it("uses the inquiry subject when no services are selected", () => {
    const payload = buildFormSubmitPayload({
      ...base,
      selected: [],
      email: "",
    });
    assert.equal(payload._subject, "CT Nails & Spa — New Inquiry from Maya Chen");
    assert.equal(payload._replyto, undefined);
    assert.equal(payload._autoresponse, undefined);
    assert.equal(payload["Selected Services"], "None selected — please help me choose");
  });
});

describe("buildRequestSummary", () => {
  it("includes email, date, time, and the appointment link in the copyable request text", () => {
    const summary = buildRequestSummary({ ...base, email: "maya@example.com" });
    assert.match(summary, /Email: maya@example.com/);
    assert.match(summary, /Regular Manicure/);
    assert.match(summary, /Date: Monday, December 28, 2026/);
    assert.match(summary, /Time: 10:00 AM/);
    assert.match(summary, /https:\/\/myspa\.care\/appointment\?/);
  });
});
