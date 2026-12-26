import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildFormSubmitPayload,
  buildRequestSummary,
  hasBookingErrors,
  validateBooking,
  type BookingFields,
} from "./booking-request.ts";

const base: BookingFields = {
  name: "  Maya Chen  ",
  phone: "470-555-0100",
  email: "",
  day: "Friday",
  time: "Afternoon",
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
};

describe("validateBooking", () => {
  it("requires a name, a phone or email, and the spa policy", () => {
    const errors = validateBooking({
      ...base,
      name: " ",
      phone: "",
      email: "",
      agreed: false,
    });
    assert.equal(errors.name, "Please enter your name.");
    assert.equal(
      errors.contact,
      "Please add a phone number or email so the salon can reach you.",
    );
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
  it("builds a service-request payload with reply-to when email is present", () => {
    const payload = buildFormSubmitPayload({
      ...base,
      email: "maya@example.com",
    });
    assert.equal(payload._subject, "CT Nails & Spa — New Service Request from Maya Chen");
    assert.equal(payload._template, "table");
    assert.equal(payload._captcha, "false");
    assert.equal(payload._honey, "");
    assert.equal(payload._replyto, "maya@example.com");
    assert.equal(payload.Name, "Maya Chen");
    assert.equal(payload.Email, "maya@example.com");
    assert.match(payload["Selected Services"], /Regular Manicure/);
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
    assert.equal(payload["Selected Services"], "None selected — please help me choose");
  });
});

describe("buildRequestSummary", () => {
  it("includes email in the copyable request text", () => {
    const summary = buildRequestSummary({ ...base, email: "maya@example.com" });
    assert.match(summary, /Email: maya@example.com/);
    assert.match(summary, /Regular Manicure/);
  });
});
