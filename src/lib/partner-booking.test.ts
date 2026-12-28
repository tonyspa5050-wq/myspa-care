import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  partnerBookingPageUrl,
  partnerBookingProfile,
  partnerBookingSubject,
} from "../data/partner-booking.ts";
import { FORMSUBMIT_ENDPOINT } from "./booking-request.ts";
import {
  buildPartnerBookingPayload,
  parsePartnerBookingFields,
  relayPartnerBooking,
  submitPartnerBooking,
  validatePartnerBooking,
  type PartnerBookingFields,
} from "./partner-booking.ts";

const bookingApi = readFileSync(new URL("../routes/api/booking.ts", import.meta.url), "utf8");
const partnerBookingApi = readFileSync(new URL("../routes/api/partner-booking.ts", import.meta.url), "utf8");
const chloeBook = readFileSync(new URL("../routes/preview/chloe-nails-spa/book.tsx", import.meta.url), "utf8");
const homepage = readFileSync(new URL("../routes/index.tsx", import.meta.url), "utf8");

const base: PartnerBookingFields = {
  partnerSlug: "chloe-nails-spa",
  service: "Basic Manicure · $25+",
  date: "2026-12-29",
  time: "10:00",
  name: "Delivery check",
  phone: "774-555-0100",
  email: "guest@example.com",
  notes: "Automated delivery check, please ignore.",
  pageUrl: "https://www.myspa.care/preview/chloe-nails-spa/book?service=basic-manicure",
};

describe("partner booking notifications", () => {
  it("uses the exact preview subject and required body fields", () => {
    const profile = partnerBookingProfile("chloe-nails-spa");
    assert.ok(profile);
    assert.equal(partnerBookingSubject(profile), "[PREVIEW] mySpa.care Partner Booking — Chloe Nails & Spa");
    assert.equal(
      partnerBookingSubject({ ...profile, preview: false }),
      "mySpa.care Partner Booking — Chloe Nails & Spa",
    );

    const payload = buildPartnerBookingPayload(base, "2026-12-28T23:00:00.000Z");
    assert.equal(payload._subject, "[PREVIEW] mySpa.care Partner Booking — Chloe Nails & Spa");
    assert.equal(payload["Partner Name"], "Chloe Nails & Spa");
    assert.equal(payload["Partner Slug"], "chloe-nails-spa");
    assert.equal(payload.Service, "Basic Manicure · $25+");
    assert.equal(payload["Client Name"], "Delivery check");
    assert.equal(payload["Client Phone"], "774-555-0100");
    assert.equal(payload["Client Email"], "guest@example.com");
    assert.equal(payload.Notes, "Automated delivery check, please ignore.");
    assert.equal(payload["Submitted At"], "2026-12-28T23:00:00.000Z");
    assert.equal(
      payload["Page URL"],
      "https://www.myspa.care/preview/chloe-nails-spa/book?service=basic-manicure",
    );
    assert.equal(payload._replyto, "guest@example.com");
    assert.equal(payload._cc, undefined);
  });

  it("rejects unknown partners and incomplete client details", () => {
    const errors = validatePartnerBooking({
      ...base,
      partnerSlug: "unknown-salon",
      name: " ",
      phone: "",
      email: "not-an-email",
      date: "nope",
      time: "25:00",
      service: "",
    });
    assert.equal(errors.partner, "This partner booking page is not available.");
    assert.equal(errors.name, "Please add the client name.");
    assert.equal(errors.email, "Please enter a valid email address.");
    assert.ok(parsePartnerBookingFields(base));
    assert.equal(
      partnerBookingPageUrl(partnerBookingProfile("chloe-nails-spa")!, "https://evil.example/steal"),
      "https://www.myspa.care/preview/chloe-nails-spa/book",
    );
  });

  it("relays through sendm8 and does not change CT Nails booking", async () => {
    const calls: { url: string; body: Record<string, string> }[] = [];
    const result = await relayPartnerBooking(base, {
      fetch: async (url, init) => {
        calls.push({
          url: String(url),
          body: JSON.parse(String(init?.body ?? "{}")) as Record<string, string>,
        });
        return new Response(JSON.stringify({ success: true }), { status: 200 });
      },
    });
    assert.deepEqual(result, { outcome: "sent" });
    assert.equal(calls[0]?.url, FORMSUBMIT_ENDPOINT);
    assert.equal(calls[0]?.body._subject, "[PREVIEW] mySpa.care Partner Booking — Chloe Nails & Spa");
    assert.equal(calls[0]?.body._replyto, "guest@example.com");

    const submitted = await submitPartnerBooking(base, {
      fetch: async (url) => {
        assert.equal(String(url), "/api/partner-booking");
        return new Response(JSON.stringify({ ok: true, outcome: "sent" }), { status: 200 });
      },
    });
    assert.deepEqual(submitted, { outcome: "sent" });

    await assert.rejects(
      () =>
        submitPartnerBooking(base, {
          fetch: async () => new Response(JSON.stringify({ ok: false, outcome: "ambiguous" }), { status: 502 }),
        }),
      /Could not send the partner booking/,
    );

    assert.match(partnerBookingApi, /relayPartnerBooking/);
    assert.match(chloeBook, /submitPartnerBooking/);
    assert.match(chloeBook, /\/api\/partner-booking|submitPartnerBooking/);
    assert.doesNotMatch(chloeBook, /\/api\/booking/);
    assert.match(bookingApi, /relayBookingRequest/);
    assert.doesNotMatch(bookingApi, /partner-booking/);
    assert.doesNotMatch(homepage, /partner-booking/);
  });
});
